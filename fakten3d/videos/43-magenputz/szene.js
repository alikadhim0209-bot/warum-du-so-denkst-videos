// 43 Magenputz: ein knurrender Bauch in der stillen Prüfung
import {T,V,kf,lerp,clamp,stufe,raus,zufall,malTex} from 'fakten3d';
import {Mensch} from 'mensch';
import * as W from 'welt';
import * as K from './klasse.js';
import * as G from './magen.js';
import {hook} from './hook.js';
import {tonliste} from './klang.js';
import {mitGlut,glut,kopfAugen,augenMass,anhalten,ertappt,ertapptM,zungeTief,schultern} from './gesicht.js';
const TH=K.TH,sin=Math.sin,cos=Math.cos,PI=Math.PI,exp=Math.exp;
// Beginn der Szenen im Film (für alles, was über Schnitte weiterläuft)
const VON=[0,1.98,4.46,7.004,9.5,11.3,14.70,17.78,21.26,24.46,27.74,30.46,34.094];
const GLAS=[.215,TH,.42],MAPPE=[-.232,TH,.42],KEKS=[-.182,TH+.0475,.458];
// Freie Fahrt: lage(t) = [Ort, Ziel, fov, Rolle]; schnelle Wege bekommen Bewegungsunschärfe
function fahre(b,t,lage,{wackeln=.004,schuettel=0,wisch=true}={}){const a=lage(t);b.kamera(a[0],a[1],a[2],{t,wackeln,roll:a[3]||0,schuettel});if(!wisch)return;const c=b.cam;c.updateMatrixWorld();const jetzt=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).invert(),v=lage(Math.max(0,t-1/50)),c2=b._cam2??=new T.PerspectiveCamera();c2.aspect=c.aspect;c2.near=c.near;c2.far=c.far;c2.fov=v[2];c2.position.set(...v[0]);c2.lookAt(...v[1]);c2.rotateZ(v[3]||0);c2.updateProjectionMatrix();c2.updateMatrixWorld();
  const A=V(...a[0]),B=V(...v[0]),da=V(...a[1]).sub(A),db=V(...v[1]).sub(B),x=A.distanceTo(B)/Math.max(.1,da.length())+Math.abs(v[2]-a[2])/a[2]+da.angleTo(db);if(x>.006)b._wisch=new T.Matrix4().multiplyMatrices(c2.projectionMatrix,c2.matrixWorldInverse).multiply(jetzt)}
const mix=(a,c,u)=>a.map((x,i)=>lerp(x,c[i],u));

// ================= Klassenraum mit allen Figuren
function klassenraum(b,{leute=[0,1,2,3,4,5,6],lehrerin=true,licht={}}={}){
  K.raum(b);b.umgebung('wohnung');b.hintergrund('#e6dcc3');b.cam.near=.05;b.cam.updateProjectionMatrix();
  b.licht({sonne:[-3.6,3.6,2.4],farbe:'#ffe2b4',staerke:3.6,umgebung:.62,weite:2.6,ziel:[0,.8,-.4],weich:4,kante:.7,kantenfarbe:'#dfeeff',...licht});b.aufheller(.45);
  const o={};o.m=zungeTief(mitGlut(new Mensch(K.MAEDCHEN),{zart:true}));b.add(o.m);K.bank(b,{pos:[0,0,.52],platte:'#c99d66',saat:1});o.stuhl=K.schulstuhl(b,{saat:2});
  K.bogen(b,{pos:[.0,TH,.50],nr:1});K.maeppchen(b,{pos:MAPPE,rot:.10});
  o.keks=K.keks(b);o.keks.position.set(...KEKS);o.keks.rotation.set(.34,.4,-.06);o.glas=K.wasserglas(b);o.glas.position.set(...GLAS);
  o.stift=new T.Group();b.add(o.stift);b.zylinder(.0038,.128,b.mat('#27408f',{rau:.35}),[0,0,0],[0,0,PI/2],{eltern:o.stift});o.stift.position.set(.07,TH+.0078,.60);o.stift.rotation.y=.5;
  if(lehrerin){o.l=mitGlut(new Mensch(K.LEHRERIN));b.add(o.l);o.l.teile.rolli.material=[].concat(o.l.teile.rolli.material).map(x=>{const y=x.clone();y.onBeforeCompile=x.onBeforeCompile;y.customProgramCacheKey=x.customProgramCacheKey;y.side=T.DoubleSide;return y})[0];ohneArmknoepfe(o.l)}
  o.k=leute.map(i=>K.mitschueler(b,i));o.alle=(T0,f=()=>null)=>o.k.forEach((k,j)=>k.setze(T0,f(leute[j],j)||{}));
  o.wasser=(T0,st,x=0,z=0)=>{o.glas.position.set(GLAS[0]+x,TH,GLAS[2]+z);o.glas.setze(T0,st)};return o}
// Ärmelknöpfe am Sakko schweben bei gebeugtem Arm neben dem Stoff: weglassen (nur der Knopf vorn bleibt)
function ohneArmknoepfe(l){const g=l.teile.sakko?.geometry;if(!g?.index)return;const ix=g.index,u=ix.array.slice(),na=g.attributes.naht.array,P=g.attributes.position.array;for(let i=0;i<u.length;i+=3){const v=u[i];if(na[v*4+2]===3&&Math.abs(P[v*3])>.16)u[i+1]=u[i+2]=v}const n=new T.BufferAttribute(u,1);if(ix.teil)n.teil=ix.teil;g.setIndex(n)}
// Hände auf dem Bauch, übereinandergelegt und an den Stoff gedrückt
function bauchhalten(m,T0,g,{x=0,y=0,z=0,n='rl',w=1}={}){const k=m.k.bauch2,u=m._r('bauch2'),q=K.ruettel(T0,.55),P=(a,c,d)=>k.localToWorld(V(a+x,c+y,d+z).sub(u)).add(V(q[0]*.0022*g,q[1]*.0022*g,0));
  if(n.includes('r')){m.hand('r',P(-.098,1.135,.135),{finger:m._r_(.97,-.10,.06),flaeche:m._r_(.05,0,-1),ellbogen:m._r_(-1,-.5,-.35)});m.finger('r',.17+.02*g*sin(T0*21),{dau:.1,spreiz:.16})}
  if(n.includes('l')){m.hand('l',P(.102,1.205,.140),{finger:m._r_(-.96,-.14,.06),flaeche:m._r_(-.05,0,-1),ellbogen:m._r_(1,-.45,-.35)});m.finger('l',.20-.015*g*sin(T0*19),{dau:.1,spreiz:.12})}}
// Handgelenk an Weltpunkt ablesen
const gelenk=(m,n)=>m.k['ha_'+n].getWorldPosition(V());
// Hand löst sich vom Bauch (u=0) und geht weich ins Ziel z={p,f,h,e,fi} (u=1); bogen = Umweg in der Mitte
function vomBauch(m,T0,g,n,u,z,bogen=[0,0,0]){bauchhalten(m,T0,g,{n});if(u<=0)return;const s=n==='l'?1:-1,A=gelenk(m,n),f0=n==='r'?m._r_(.97,-.10,.06):m._r_(-.96,-.14,.06),h0=m._r_(-.05*s,0,-1),e0=m._r_(s,-.48,-.35),q=sin(PI*u);m.hand(n,A.lerp(z.p,u).add(V(...bogen).multiplyScalar(q)),{finger:f0.lerp(z.f.clone().normalize(),u),flaeche:h0.lerp(z.h.clone().normalize(),u),ellbogen:e0.lerp(z.e,u)});m.finger(n,lerp(.18,z.fi,u),{dau:lerp(.1,.2,u),spreiz:.14*(1-u)})}
// Hustarm: Ellenbeuge vor dem Mund, Hand an der linken Schulter. u 0..1 vom Bauch hoch (läuft über den Schnitt 4,46 s), c = Hustenstoß
function hustarm(m,T0,g,u,c=0){const MY=m.form.auge.l.c[1]-.060-m._r('kopf').y,S=m.k.oa_r.getWorldPosition(V()),a=m._r('oa_r').distanceTo(m._r('ua_r'))*m.scale.x,f=m._r('ua_r').distanceTo(m._r('ha_r'))*m.scale.x,vo=V(0,0,1).applyQuaternion(m.k.kopf.getWorldQuaternion(new T.Quaternion())),mu=m.k.kopf.localToWorld(V(0,MY,.10)).addScaledVector(vo,.072).add(V(-.015,-.044+.034*c,0)),d=mu.sub(S).normalize(),E=S.clone().addScaledVector(d,a),W2=E.clone().addScaledVector(V(.90,.10,.16).normalize(),f*.985),mi=S.clone().lerp(W2,.5);
  vomBauch(m,T0,g,'r',u,{p:W2,f:m._r_(1,.12,.10),h:m._r_(.1,-.35,-1),e:E.sub(mi),fi:.35},[-.03,-.02,.10])}
const HUB=T0=>stufe(4.18,4.68,T0);
const sitz=(m,t,o={})=>m.sitzen(t,.47,{beugen:.46,...o});
// Lehrerin geht: Weg s (m) entlang Richtung, Füße rutschen nicht
function gehe(l,s,x,z,rot){const L=.56,ph=s/l.gehWeg(1,{laenge:L});l.rotation.y=rot;l.position.set(x,0,z);l.gehen(ph,{laenge:L})}
// Rückraum-Gang (Szene 1/2): geht hinter den Reihen nach rechts und bleibt beim Knurren stehen
const LX=T0=>-1.02+.60*Math.min(T0,2.98)-(T0>2.7?.60*.5*Math.max(0,Math.min(T0,2.98)-2.7)**2/.28:0);
function lehrerinHinten(l,T0){const s=LX(T0)+1.02,st=stufe(2.62,2.98,T0);if(st<1)gehe(l,s,LX(T0),-3.72,PI/2);else{l.rotation.y=PI/2-.55*stufe(3.0,3.5,T0);l.position.set(LX(T0),0,-3.72);l.stehen(T0)}}

// ================= Maschen vor der Linse: Loch öffnet sich
const strickTex=()=>malTex('maschen43',512,512,(g,w,h)=>{g.fillStyle='#b9811c';g.fillRect(0,0,w,h);const n=6,W0=w/n,H0=h/8;for(let j=-1;j<9;j++)for(let i=0;i<n;i++)for(const s of [-1,1]){g.save();g.translate((i+.5)*W0+s*W0*.235,(j+.5)*H0);g.rotate(s*.50);const q=g.createLinearGradient(-W0*.24,0,W0*.24,0);q.addColorStop(0,'#c98c20');q.addColorStop(.35,'#ffd567');q.addColorStop(.7,'#eeb33a');q.addColorStop(1,'#96640f');g.fillStyle=q;g.beginPath();g.ellipse(0,0,W0*.225,H0*.80,0,0,7);g.fill();g.strokeStyle='rgba(120,74,8,.35)';g.lineWidth=2;for(let k=-2;k<3;k++){g.beginPath();g.moveTo(k*W0*.08-5,-H0*.6);g.quadraticCurveTo(k*W0*.08+9,0,k*W0*.08-5,H0*.6);g.stroke()}g.restore()}},{wdh:[3,5.33]});
function maschen(b){const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{t:{value:strickTex()},r:{value:0},z:{value:1},a:{value:1}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D t;uniform float r,z,a;varying vec2 u;void main(){vec2 p=(u-.5)*vec2(.5625,1.);float w=atan(p.y,p.x),d=length(p)+.012*sin(w*9.)+.008*sin(w*23.+1.);if(d<r)discard;vec2 q=(u-.5)/z;q*=1.-.35*r/max(length(p),.05);vec3 c=texture2D(t,q*vec2(3.,5.33)+.5).rgb;c*=mix(.35,1.,smoothstep(r,r+.09,d))*(1.12-.5*dot(p,p));gl_FragColor=vec4(c,a);
#include <colorspace_fragment>
}`}));m.renderOrder=900;m.frustumCulled=false;b.s.add(m);
  return(r,z=1,a=1)=>{const c=b.cam,d=c.near*3,H=2*d*Math.tan(c.fov*PI/360);c.updateMatrixWorld();m.visible=r<1.2&&a>0;m.scale.set(H*c.aspect*1.04,H*1.04,1);m.position.set(0,0,-d).applyMatrix4(c.matrixWorld);m.quaternion.copy(c.quaternion);const u=m.material.uniforms;u.r.value=r;u.z.value=z;u.a.value=a}}

// ================= Besen in der Halle aufstellen
const YO=V(0,1,0);
function stelle(be,z,x,s,{hoch=0,dreh=0,neig=[0,0],auf=.55}={}){const p=G.boden(x,s,z),c=G.mitte(s),n=c.clone().sub(p).normalize().lerp(YO,auf).normalize();be.position.copy(p).add(V(0,hoch,0));be.quaternion.setFromUnitVectors(YO,n).multiply(new T.Quaternion().setFromEuler(new T.Euler(neig[0],dreh,neig[1],'YXZ')));return p}
const staubpuff=(b,fn)=>b.viele(26,new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial({color:'#ffd9c6',transparent:true,opacity:.35,depthWrite:false,roughness:1}),fn,{schatten:false});

export default{stimmung:'neugier',musik:'musik-verspielt_1',szenen:[
{name:'Hook',ab:{satz:0},bau(b){const o=klassenraum(b),{m,l}=o,h=hook(b,'Wer knurrt da?',{bis:1.9,akzent:'knurrt',oben:.115});
  return t=>{const g=K.knurr(t);hookPose(m,t,g);lehrerinHinten(l,t);l.schau([1.5,1.2,-1],.5);l.mimik('neutral',1,{t});o.alle(t,i=>i===0?{heb:.75*stufe(1.25,1.6,t),blick:[0,1.2,0],mimik:'misstrauisch'}:{});o.wasser(t,g);b.fokus([0,1.17,.18],{blende:.9});fahre(b,t,t=>hookKam(t),{schuettel:.0009*g});h(t)}}},

{name:'Raum',ab:{satz:0,wort:'nur'},bau(b){const o=klassenraum(b),{m,l}=o,R=[0,5,6,1,3,2,4];return t=>{const T0=t+VON[1],g=K.knurr(T0),e=stufe(.1,2.3,t),kl=stufe(1.2,1.9,t);
    sitz(m,T0,{beugen:.46+.08*kl});schultern(m,1-stufe(2.6,4.1,T0));if(HUB(T0)>0)bauchhalten(m,T0,g,{n:'l'});else bauchhalten(m,T0,g);kopfAugen(m,[.10*kl,lerp(1.30,1.42,kl),1.6],.80,[lerp(hookAuge(1.98),1.3,stufe(1.3,1.45,t)-1.9*stufe(1.95,2.1,t)),lerp(1.34,1.5,kl),1.6]);ertapptM(m,1+.1*stufe(.9,1.1,t),{t:T0,saat:SAAT});augenMass(m);glut(m,GL);if(HUB(T0)>0)hustarm(m,T0,g,HUB(T0));
    lehrerinHinten(l,T0);l.schau([lerp(1.5,.1,stufe(1.1,1.45,t)),1.2,-.6],.95);l.mimik('misstrauisch',.9*stufe(1.0,1.4,t),{t});
    o.alle(T0,i=>{const r=R.indexOf(i),s=1.0+.13*r+.05*zufall(i,3);return{heb:raus((t-s)/.32)*(t>s?1:0)*(i===4?.7:1),lehn:[.16,-.10,.08,-.12,.05,-.12,.14][i]*stufe(s+.15,s+.6,t),blick:[0,1.42,.9],mimik:t>s+.05?['misstrauisch','neugierig','schmunzeln','ueberrascht','skeptisch','neugierig','verwirrt'][i]:null}});
    o.wasser(T0,g);b.fokus([lerp(0,.05,e),lerp(1.17,1.1,e),lerp(.18,-.10,stufe(.9,1.8,t))],{blende:lerp(.9,.30,stufe(.3,1.3,t))});
    fahre(b,t,t=>{const e=stufe(.0,2.5,t);return[[lerp(.02,.30,e),lerp(1.34,2.05,e),lerp(1.02,1.98,e)],[lerp(0,.20,e),lerp(1.08,.62,e),lerp(.1,-.75,e)],lerp(42,54,e),.02*sin(e*3)]})}}},

{name:'Husten',ab:{satz:1},bau(b){const o=klassenraum(b,{leute:[0,1,3,4,6]}),{m,l}=o,hu=[.24,.62,.92];return t=>{const T0=t+VON[2],g=K.knurr(T0);let c=0,ein=0;for(const h of hu){const u=t-h;c=Math.max(c,u>-.05?stufe(-.05,.075,u)*exp(-Math.max(0,u-.075)*7):0);ein=Math.max(ein,stufe(-.17,-.07,u)*(1-stufe(-.05,.04,u)))}/* vor jedem Huster kurz Luft holen */const arm=HUB(T0),an0=1-stufe(0,.26,t),lau=stufe(1.24,1.42,t),sen=stufe(1.5,1.9,t);
    sitz(m,T0,{beugen:.46+.08*an0+.24*c-.05*ein-.04*lau,neigen:.02,drehen:-.16*arm*(1-sen*.4)+.02*c,kopf:[.06+.24*c-.06*ein,-.42*arm*(1-sen),.06]});
    bauchhalten(m,T0,g,{n:'l'});
    hustarm(m,T0,g,arm*(1-sen),c);glut(m,GL);
    m.schauFolge(lau,[[-9,[-.2,.95,.8],.35],[0,[lerp(-.3,1.3,stufe(1.75,2.0,t)),lerp(.72,1.05,stufe(1.7,1.95,t)),.8],.75,1]]);m.mimikFolge(t,[[0,'anstrengung',1.1],[1.2,'schock',1.15,.08],[1.9,'verlegen',1.2,.2]]);
    l.rotation.y=PI*.1;l.position.set(.62,0,-3.7);l.stehen(T0);l.schau([0,1.1,0],.9);l.mimik('skeptisch',.9,{t});
    const w=kf(t,[[1.80,0],[1.92,.14],[1.98,.14],[2.10,.27],[2.17,.27],[2.32,.40]]);
    o.alle(T0,i=>i===6?{heb:stufe(1.35,1.55,t),blick:[.05,.95,.15],mimik:'schock',mst:.8,weg:[Math.max(0,w-.10)*.9,-Math.min(1,w/.27)*.27],lehn:-.10*stufe(1.4,1.7,t)+.012*sin(t*6)*stufe(1.8,2,t),arm:stufe(1.60,1.88,t)+(t>1.80?.10*exp(-(t-1.80)*6)*sin((t-1.80)*15):0)}:{heb:.0});
    const hop=Math.max(0,lau)*(1-stufe(2.2,2.5,t));o.wasser(T0,Math.min(1.25,g*1.25+c*.5),.012*lau*sin(T0*9),-.02*stufe(1.3,2.2,t));b.fokus(t<.12?[GLAS[0],TH+.08,GLAS[2]]:t<1.6?[0,1.12,.15]:[lerp(0,1.55,stufe(1.55,1.75,t)),1.1,.05],{blende:.8});
    fahre(b,t,t=>{const e=stufe(1.56,1.76,t),d=t*.05;return[mix([.30,1.06-d,1.20-d],[.30,1.28,1.62],e),mix([.02,1.035,.12],[1.60,.92,-.05],e),lerp(43,43,e),lerp(-.02,.02,e)]},{schuettel:.0016*c+.0008*g})}}},

{name:'Hunger',ab:{satz:2},bau(b){const o=klassenraum(b,{leute:[0,1,3,4,6]}),{m,l}=o,ma=maschen(b);return t=>{const T0=t+VON[3],g=K.knurr(T0),z=stufe(.52,.90,t)*(1-stufe(1.64,2.02,t)),zh=stufe(0,.62,z),zx=stufe(.30,1,z),zd=PI*stufe(.18,.95,z),ta=stufe(1.95,2.45,t);
    sitz(m,T0,{beugen:lerp(.40,.16,ta),neigen:-.07*z,kopf:[-.05,.0,.14*z]});m.k.sb_r.rotation.z-=.34*z;m.k.sb_r.updateMatrixWorld(true);
    // rechte Hand: Handfläche nach oben, „vielleicht“; danach zurück auf den Tisch
    const hz=m._p(-.235,.955,.42),pr=V(lerp(-.10,hz.x,zx),lerp(TH+.028,hz.y,zh),lerp(.36,hz.z,zx)-.06*sin(PI*z));const hf=m._r_(.45,-.05,.85).normalize(),hh=m._r_(sin(zd)+.05,-cos(zd),lerp(-.05,.10,z)),he0=m._r_(lerp(-.9,-.75,z),lerp(-.6,-1,z),-.35);m.hand('r',pr,{finger:hf,flaeche:hh,ellbogen:he0});
    // Hand in Verlängerung des Unterarms, nur wenig nach oben offen
    if(zx>0){const un=gelenk(m,'r').sub(m.k.ua_r.getWorldPosition(V())).normalize().add(V(0,-.06,0));m.hand('r',pr,{finger:hf.lerp(un,zx),flaeche:hh,ellbogen:he0})}m.finger('r',lerp(.16,.20,z),{dau:lerp(.15,-.05,z),spreiz:.2*z});glut(m,GL*(1-stufe(.1,1.2,t)));
    if(ta<.02)bauchhalten(m,T0,g*.6,{n:'l'});else{const a=V(.135,TH+.030,.33),k=m.k.bauch2,u=m._r('bauch2'),p=k.localToWorld(V(.102,1.205,.140).sub(u));m.hand('l',p.lerp(a.clone().add(V(.03,.03*sin(ta*PI),0)),ta),{finger:m._r_(lerp(-.96,-.2,ta),-.05,lerp(.06,.95,ta)),flaeche:m._r_(-.05,-ta,ta-1),ellbogen:m._r_(1,-.4,-.35)});m.finger('l',.18)}
    m.schauFolge(t,[[0,[KEKS[0],KEKS[1],KEKS[2]],.2],[1.68,[0,.8,.4],.6,.32]]);m.mimikFolge(t,[[0,'ueberrascht',.7],[.55,'schmunzelM',1,.25],[1.75,'neugierig',1,.2]],{saat:2});
    l.rotation.y=.2;l.position.set(.62,0,-3.7);l.stehen(T0);l.mimik('skeptisch',.7,{t});o.alle(T0,i=>({heb:i===6?1-stufe(.2,.8,t):0,blick:[0,1.1,.1],weg:i===6?[.27,-.27]:[0,0]}));o.wasser(T0,g);
    const k2=m.k.bauch2,u2=m._r('bauch2'),bz=k2.localToWorld(V(0,1.17,.13).sub(u2));b.fokus(t<1.95?[-.02,1.14,.18]:null,{blende:.8});
    fahre(b,t,t=>{const e=Math.pow(clamp((t-1.92)/.58),2.2),s=stufe(0,1.9,t);return[mix([lerp(-.30,-.18,s),lerp(1.24,1.22,s),lerp(1.40,1.30,s)],[bz.x,bz.y+.01,bz.z+.03],e),mix([-.08,1.04,.18],[bz.x,bz.y,bz.z-.4],stufe(1.9,2.2,t)),lerp(43,46,e),0]});ma(0,1.25-.25*clamp((t-2.3)/.2),stufe(2.34,2.46,t))}}},

{name:'Halle',ab:{satz:4,wort:'läuft'},bau(b){const h=G.halle(b),be=G.besen(b),ma=maschen(b),kl=[1.22,1.50];const pf=staubpuff(b,(i,t)=>{const k=i%2,q=t-kl[k];if(q<0||q>.6)return null;const a=zufall(i,1)*6.28,r=.08+.34*zufall(i,2)*raus(q/.5),p=G.boden(.10+cos(a)*r*.7,3.35-sin(a)*r,{...G.Z0,t},.03+.12*q*zufall(i,3));return{p:p.toArray(),s:(.018+.03*zufall(i,4))*(1-q/.6)}});
  return t=>{const T0=t+VON[4],z={...G.Z0,t:T0};h.setze(z);const e=clamp((t-.62)/.50),x=lerp(1.75,.10,1-Math.pow(1-e,2.4)),v=e>0&&e<1?(1-e):0;let ho=0,st=0;for(const k of kl){const q=t-k;if(q>-.16&&q<0)ho=Math.max(ho,.16*sin(PI*clamp((q+.32)/.32))*(q<0?1:0));if(q>=0)st=Math.max(st,exp(-q*13))}
    stelle(be,z,x,3.35,{hoch:ho,dreh:-.25+.5*(1-e)+.25*stufe(1.55,1.75,t),neig:[.05*st,.42*v+.04*sin(t*7)*e*exp(-(t-1.1)*3)*(t>1.1?1:0)]});be.setze(.16*v,.0,st*.9,.25*v+.5*st*sin(t*40));pf.setze(t);
    const c=t=>{const s=lerp(-.0,1.25,raus(t/1.8)),q=G.mitte(s+.55);return[[q.x,q.y-.02,q.z],G.boden(.12,3.6,G.Z0).add(V(0,lerp(.9,.05,stufe(.3,1.2,t)),0)).toArray(),lerp(66,48,raus(t/1.7)),.03*sin(t*2)]};b.fokus(null,{blende:.45});fahre(b,t,c,{schuettel:.004*st});ma(1.25*Math.pow(clamp(t/.52),1.5),1+t*.8)}}},

{name:'Welle',ab:{satz:5},bau(b){const h=G.halle(b),be=G.besen(b);
  const sw=t=>-1.2+Math.max(0,t-2.22)*5.0,SB=4.35,AB=2.98,VY=3.4;const kr=G.kruemel(b,15,(i,t)=>{const g=.6+.5*zufall(i,1);const s0=SB+.35+1.0*zufall(i,2)*.5,x0=(zufall(i,3)-.5)*.9;let s=s0,x=x0,y=0;for(const q of [.45,.98,1.51]){const f=.17+.13*zufall(i,5),w=t-q-.02-.10*zufall(i,8+Math.floor(q*2)),u=clamp(w/f);s+=.16*g*raus(clamp(w/.40));y+=4.905*f*f*u*(1-u)*.9}const z={...G.Z0,sw:sw(t),k:.44,b:.62,t:t+VON[5]};const p=G.boden(x,s,z,.018+y);return{p:p.toArray(),r:[t*3*zufall(i,6)*y+i,i*2,i],s:.020+.016*zufall(i,7)}});
  return t=>{const T0=t+VON[5],z={...G.Z0,t:T0,sw:sw(t),k:.44*stufe(2.2,2.5,t),b:.62};h.setze(z);kr.setze(t);
    // drei Fegezüge, dann lauscht er, dann springt er über die Welle
    let sx=0,vx=0;for(const q of [.18,.71,1.24]){const u=(t-q)/.53;if(u>0&&u<1){sx=.30*sin(u*2*PI-PI/2)*.5+.15;vx=cos(u*2*PI-PI/2)}}const fe=stufe(.08,.2,t)*(1-stufe(1.72,1.85,t)),la=stufe(1.85,2.1,t),q=t-AB,flug=q>0?Math.max(0,VY*q-4.905*q*q):0;
    const bo=G.boden(.10,SB,z),b0=G.boden(.10,SB,G.Z0),hub=Math.max(0,b0.y+flug-bo.y);const ang=q>-.18&&q<0?sin(PI*(q+.18)/.36):0;
    stelle(be,z,.10,SB-.10*fe+sx*fe,{hoch:hub,dreh:.35*fe+lerp(0,2.6,la)*(1-stufe(2.7,2.9,t)*.2),neig:[-.38*vx*fe*.6,.10*sin(t*12)*la*(1-la)+(q>0?.35*sin(q*9)*exp(-q*2):0)]});be.setze(0,-.10*vx*fe-(q>0?.06:0),ang*.8,.3*vx*fe+(q>0?.9*exp(-q*3):0));
    b.fokus(null,{blende:.4});fahre(b,t,t=>{const e=stufe(1.7,2.5,t),s=lerp(6.15,6.45,t/3.4),c=G.mitte(s),q=G.mitte(SB);return[[c.x-.18+.25*e,c.y+lerp(-.42,-.18,e),c.z],[q.x,q.y-lerp(1.20,1.12,e),q.z+lerp(0,.9,e)],lerp(57,65,e),.02*sin(t)]},{schuettel:.006*exp(-Math.abs(sw(t)-6)*1.2)})}}},

{name:'Kruemel',ab:{satz:5,wort:'und'},bau(b){const h=G.halle(b),be=G.besen(b);const sc=t=>kf(t,[[-.1,3.5],[1.9,7.3],[2.5,8.9],[3.1,11.6]],u=>u),auf=t=>stufe(1.6,2.15,t);
  const Z=t=>({...G.Z0,t:t+VON[6],sw:Math.min(7.3,sc(t)-.95),k:.40*(1-stufe(2.0,2.4,t)),b:.55,auf:auf(t)});
  const kr=G.kruemel(b,39,(i,t)=>{const v=(zufall(i,1)-.35)*1.5,s=sc(t)+v*(1-.35*stufe(1.6,2.4,t)),eng=lerp(1,.45,stufe(6,8,s)),x=(zufall(i,2)-.5)*1.9*eng,w=3+4*zufall(i,3),y=Math.abs(sin(t*w+i*1.7))*.20*zufall(i,4)*(s>6.6?.6:1),r=(.024+.030*zufall(i,5));const p=G.boden(x,s,Z(t),r*.8+y);return{p:p.toArray(),r:[-t*(5+4*zufall(i,6))+i,i*2.1,sin(t*3+i)],s:r}});
  const bl=G.blasen(b,17,(i,t)=>{const s=sc(t)+(((i*.618)%1)-.34)*4.4+.15*sin(t*2+i),c=G.mitte(s),eng=lerp(1,.30,stufe(6,8,s))*lerp(1,1.8,stufe(8.6,10,s)),a=i*2.4+t*.5,R=(.22+.68*Math.sqrt(zufall(i,12)))*eng,r=(.045+.12*zufall(i,13))*lerp(1,.62,stufe(6.8,8,s)*(1-stufe(8.6,9.4,s)));const w=.10*sin(t*9+i);return{p:[c.x+cos(a)*R,c.y+.10+sin(a)*R*.75,c.z],s:[r*(1+w),r*(1-w),r*(1+w*.5)]}});
  return t=>{const T0=t+VON[6],z=Z(t);h.setze(z);kr.setze(t);bl.setze(t);const sb=Math.min(6.1,sc(t)-1.45),fe=sin(t*11.5);const weg=Math.pow(clamp((t-1.22)/.55),1.8);be.visible=t<1.78;stelle(be,z,.20+.05*sin(t*3)+1.35*weg,sb-.25*weg,{dreh:.2+.35*fe*(1-weg),neig:[-.30-.16*fe,.10*fe-.35*sin(PI*weg)],hoch:.02*Math.max(0,cos(t*11.5))});be.setze(.05*fe,.10*cos(t*11.5),.1,.35*fe);b.fokus(null,{blende:.35});
    fahre(b,t,t=>{const s=kf(t,[[0,.9],[1.9,4.4],[2.35,6.7],[3.1,9.7]],u=>u),c=G.mitte(s),q=G.mitte(s+2.6),e=stufe(2.0,2.5,t);return[[c.x-.25*(1-e),c.y+lerp(.12,.02,e),c.z],[q.x,q.y-lerp(1.06,.16,e),q.z],lerp(56,70,e),.06*sin(t*1.7)]})}}},

{name:'Leere Halle',ab:{satz:6},bau(b){const h=G.halle(b,{licht:.86}),be=G.besen(b),PO=.86,SB=2.45;const EC=[[.90,1],[1.36,.55],[2.70,.9],[3.05,.5]];
  const bl=G.blasen(b,1,(i,t)=>{if(t>PO)return null;const c=G.mitte(SB+.75),w=.07*sin(t*7);const r=.17*(1+.06*sin(t*3))+.05*stufe(PO-.12,PO,t);return{p:[c.x-.32,c.y-.55+.75*t,c.z],s:[r*(1+w),r*(1-w),r]}});
  const tr=G.blasen(b,22,(i,t)=>{const q=t-PO;if(q<0||q>.6)return null;const c=G.mitte(SB+.75),a=i*2.4,e=Math.acos(1-2*(i+.5)/22),v=1.4+zufall(i,2);return{p:[c.x-.32+sin(e)*cos(a)*(.17+v*q*.5),c.y+.095+cos(e)*(.17+v*q*.5)-4.905*q*q,c.z+sin(e)*sin(a)*(.17+v*q*.5)],s:.017*(1-q/.6)}});
  return t=>{const T0=t+VON[7];const echo=EC.map(([a,s])=>{const q=t-a;return q>0?[SB+.7+q*3.9,s*exp(-q*.75)*stufe(0,.20,q)]:null}).filter(Boolean),rk=EC.map(([a,s])=>{const q=t-a;return q>0&&q<.9?[SB+.7-q*3.9,s*.7*exp(-q)*stufe(0,.20,q)]:null}).filter(Boolean);const z={...G.Z0,t:T0,echo:[...echo,...rk]};h.setze(z);bl.setze(t);tr.setze(t);
    let sch=0;for(const [a] of EC)if(t>a-.03)sch=Math.max(sch,exp(-(t-a+.03)*5));const um=kf(t,[[0,.2],[.8,.2],[.95,-.6],[1.55,-.6],[2.1,2.4],[2.68,2.4],[3.08,.1]]);stelle(be,z,.08,SB,{dreh:um,hoch:Math.max(0,...[PO,2.70].map(a=>t>a?1.5*(t-a)-4.905*(t-a)**2:0)),neig:[-.12*sch,.10*sin(t*2.2)+.10*sch*sin(t*34)]});be.setze(.02*sin(t*5),0,sch*.5,.5*sch*sin(t*30)+.08*sin(t*3));
    b.fokus(null,{blende:.3});const na=Math.max(0,...echo.map(e=>e[1]*exp(-Math.abs(e[0]-7)*1.5)));fahre(b,t,t=>{const e=t<1?.62*raus(t/1.0):.62+.38*stufe(1,3.5,t),s=lerp(3.75,6.75,e),c=G.mitte(s),q=G.mitte(SB+.2);const n=.10*stufe(.9,3.3,t);return[[c.x-.05+.10*n,c.y-.06+n,c.z],[q.x,q.y-lerp(1.15,1.05,e),q.z],lerp(48,72,e),.05*sin(t*1.1)]},{schuettel:.016*na})}}},

{name:'Schuhe',ab:{satz:7},bau(b){const o=klassenraum(b,{leute:[0,1,3,4,6]}),{m,l}=o;const X=.66,Z1=.30,HALT=1.16,v=.98,SE=l.gehWeg(3.32,{laenge:.56});return t=>{const T0=t+VON[8],g=K.knurr(T0),u=Math.max(0,HALT-t),s=-(u>.3?v*(u-.15):v*u*u/.6)+SE,z=Z1+SE-s,dr=stufe(1.45,2.0,t),dk=stufe(1.2,1.7,t);
    // der linke Fuß steht, der rechte wird bei „bleibt“ daneben gesetzt; erst dann dreht sie sich um
    anhalten(l,()=>gehe(l,s,X,z,PI),()=>{l.rotation.y=PI+(PI*.60)*dr;l.position.set(X+.05*dr,0,z);l.stehen(T0,{beugen:.15*dr})},stufe(HALT-.18,HALT+.12,t),'l',dr);
    l.schau([0,1.24,.12],.62*dr);l.mimikFolge(t,[[0,'neutral',1],[1.9,'skeptisch',1.25,.2]]);
    sitz(m,T0,{beugen:.36,drehen:.34});bauchhalten(m,T0,g);m.schauFolge(t,[[0,[.70,1.50,.40],.92],[2.30,[.12,1.05,1.6],.8,.30],[2.74,[.70,1.50,.40],.92,.32]]);ertapptM(m,1,{t,saat:SAAT});augenMass(m,.24);glut(m,GL);
    o.alle(T0,i=>({}));o.wasser(T0,g*.9);{const f1=stufe(1.45,1.62,t),f2=stufe(1.78,2.0,t),F=mix(mix([X,.08,z],[GLAS[0],TH+.08,GLAS[2]],f1),[.34,1.35,.24],f2);b.fokus(F,{blende:lerp(.7,.42,f2),tiefe:.3})}
    fahre(b,t,t=>{const e=stufe(1.36,2.20,t),d=stufe(2.0,3.6,t),a=Math.min(1,t/1.3);return[[lerp(.50,.31,e),lerp(.15,1.38,Math.pow(e,.9)),lerp(2.28-.22*a,2.10-.16*d,e)],[lerp(.62,.33,e),lerp(.03,1.19+.03*d,e),lerp(.05,.1,e)],lerp(36,49,e),lerp(.02,0,e)]},{schuettel:0})}}},

{name:'Keks',ab:{satz:8},bau(b){const o=klassenraum(b,{leute:[0,1,2,3,6]}),{m,l}=o,he=K.heft(b);const GRE=1.55,WEG=2.12;const kh=K.keks(b);
  return t=>{const T0=t+VON[9];const s=Math.max(0,t-.45)*.78+.0;const dr=stufe(-.1,.5,t);if(t<.5){l.rotation.y=PI*1.60-PI*.60*dr;l.position.set(.75-.03*dr,0,.30);l.stehen(T0)}else gehe(l,s,.72,.30-s,PI);l.schau([.72,1.35,-6],.6);l.mimik('neutral',1,{t});
    const kau=stufe(2.15,2.3,t),kq=Math.abs(sin((t-2.2)*13))*kau;sitz(m,T0,{beugen:lerp(.36,.74,stufe(1.0,1.75,t)),drehen:.34*(1-stufe(0,.55,t)),kopf:[-.56*stufe(.15,1.2,t)+.03*kq,0,.03*stufe(0,.5,t)]});glut(m,GL*(1-.85*stufe(.2,1.5,t)));const g=K.knurr(T0),an0=stufe(.04,.46,t);
    // linke Hand zieht das Heft aus dem Fach unter der Platte, stellt es auf und klappt es auf; dann liegt sie wieder auf dem Tisch
    const hoc=stufe(.50,.82,t),vo=stufe(.78,1.10,t),zuk=1-stufe(.84,1.14,t),ab9=stufe(1.14,1.42,t),hx=lerp(.13,.052,vo),hy=lerp(.40,TH+.045,hoc)-(.044)*stufe(.6,1,vo),hz9=lerp(.262,.560,vo);
    he.visible=t>.48;he.auf(lerp(-.22,-1.50,zuk));
    {const L9=V(.165,TH,.345),gr=V(hx-.02*zuk,hy+.300,hz9),un=V(.12,.70,.20);if(t<.50){kneif(m,'l',un,.6);vomBauch(m,T0,g,'l',an0,{p:gelenk(m,'l'),f:m._r_(-.30,-.62,.62),h:m._r_(-.45,-.62,-.50),e:m._r_(.8,-.45,-.3),fi:.3},[.03,0,.02])}else if(ab9>=1)auf(m,'l',L9);else{auf(m,'l',L9);const A9=kontakt(m,'l'),Q9=gr.clone().lerp(A9,ab9).add(V(.02*sin(PI*ab9),.10*sin(PI*Math.pow(ab9,.6)),-.05*sin(PI*Math.pow(ab9,.6))));kneif(m,'l',Q9,.05+.8*stufe(0,.35,ab9))}}
    // rechte Hand holt den Keks vom Mäppchen hinter das Heft
    const kp=V(...KEKS),ru=V(-.24,TH+.03,.30),hin=stufe(.95,GRE,t),zur=stufe(GRE+.10,WEG,t),mu=V(-.02,.93,.285);const gz=kp.clone().add(V(0,.0,0)),ziel=t<GRE+.10?ru.clone().lerp(gz,hin).add(V(0,.07*sin(PI*hin),0)):gz.clone().lerp(mu,zur).add(V(-.03*sin(PI*zur),.10*sin(PI*zur),0));
    kneif(m,'r',ziel,lerp(.42,.0,stufe(GRE-.1,GRE+.06,t)),false,{tief:stufe(0,.45,zur),lang:.95*stufe(0,.45,zur)});{const ur=stufe(.10,.70,t);if(ur<1)vomBauch(m,T0,g,'r',ur,{p:gelenk(m,'r'),f:m._r_(.30,-.62,.62),h:m._r_(.45,-.62,-.50),e:m._r_(-.8,-.45,-.3),fi:.35},[-.05,.05,.05])}const an=t>=GRE;o.keks.visible=!an;kh.visible=an;if(an){const c=kontakt(m,'r'),hq=m.k.ha_r.getWorldQuaternion(new T.Quaternion());kh.quaternion.copy(o.keks.quaternion).slerp(new T.Quaternion().setFromEuler(new T.Euler(1.2,0,.3)),zur);kh.position.copy(c)}
    m.schauFolge(t,[[0,[.72,1.5,-.2],.85],[.70,[0,1.0,1.4],.25,.24],[1.0,[KEKS[0],KEKS[1],KEKS[2]],.25,.24],[2.08,[lerp(-.7,.7,stufe(2.46,2.68,t)-stufe(2.90,3.10,t)),1.15,1.5],.25,.28]]);m.mimikFolge(t,[[0,'ertapptM',1],[.35,'erleichtert',.7,.3],[1.0,'schmunzelM',1,.25],[2.2,'geniessen',.55,.2],[2.5,'schmunzelM',1.1,.15]]);augenMass(m,.20,.45);
    he.rotation.set((-.06+.006*sin(t*70)*kq)*vo,.02+1.48*zuk+.012*sin(t*41)*kq,0);he.position.set(hx,hy+.002*kq,hz9);o.alle(T0,()=>({}));o.wasser(T0,.12*kq,.080,-.015);b.fokus(t<.7?[.4,1.2,-.1]:[0,1.08,.25],{blende:.75});
    fahre(b,t,t=>{const e=stufe(.7,1.9,t);return[[lerp(-.12,-.10,e),lerp(1.36,1.12,e),lerp(1.78,1.30,e)],[lerp(.22,-.03,e),lerp(1.08,.94,e),lerp(0,.25,e)],lerp(46,42,e),0]})}}},

{name:'Feierabend',ab:{satz:9},bau(b){const h=G.halle(b,{licht:.95}),be=G.besen(b);const Z=t=>({...G.Z0,t:t+VON[10],sw:lerp(.4,2.75,raus(t/1.5)),k:.40*(1-stufe(.95,1.9,t)),b:.75,glatt:stufe(1.0,2.0,t)});
  const st=[[.02,-.34,3.05,.125]].map(([t0,x,s,r],i)=>{const g=new T.Group();b.add(g);const k=K.keks(b,{halb:true,eltern:g});k.scale.setScalar(r/.024);k.rotation.y=i*1.7;return{g,t0,x,s,r,i}});
  const kr=G.kruemel(b,24,(i,t)=>{const p=st[0],q=t-p.t0-.62-(i>15?.265:0);if(q<0)return null;const a=-.25+zufall(i,1)*3.64,v=.36+.46*zufall(i,2),f=clamp(q/.35),y=Math.max(0,1.5*q*zufall(i,3)-4.905*q*q);const o=G.boden(p.x+cos(a)*v*.45*raus(f),p.s+sin(a)*v*.35*raus(f),Z(t),.012+y);return{p:o.toArray(),r:[i,i*2,i],s:.012+.014*zufall(i,4)}});
  return t=>{const z=Z(t);h.setze(z);kr.setze(t);for(const p of st){const q=t-p.t0,bo=G.boden(p.x,p.s,z,p.r*.20),fz=.62,H=4.905*fz*fz;let y=0;if(q<fz)y=H-4.905*Math.max(0,q)**2;else{const u=q-fz;y=Math.max(0,1.3*u-4.905*u*u);const w=u-.265;if(w>0)y=Math.max(0,.55*w-4.905*w*w)}p.g.visible=q>-.02;p.g.position.copy(bo).add(V(0,y,0));const ro=Math.max(0,1-Math.max(0,q-fz)/.45);p.g.rotation.set((1-raus(clamp(q/(fz+.45))))*5*(p.i%2?1:-1),p.i,.16*(p.i-1.5)+ro*sin(q*14)*.5*(q>0?1:0))}
    // stellt sich an die Wand und rutscht müde herunter: der Stiel liegt dabei immer an der Falte an
    const le=stufe(1.10,1.42,t),ru=Math.pow(clamp((t-1.66)/.62),1.7),x=lerp(.30,.86,le)-.62*ru,wa=G.lehne(x,2.95,z),wi=le*wa;stelle(be,z,x,2.95,{auf:1,dreh:.1,hoch:.05*Math.abs(sin(t*9))*stufe(.95,1.1,t)*(1-stufe(1.35,1.45,t)),neig:[.02*sin(t*3)*(1-le),-wi]});const fall=t>2.28?exp(-(t-2.28)*9):0;be.setze(.10*ru+.05*fall*sin(t*50),0,.12+.35*ru+.07*sin((t-2.28)*7)*stufe(2.3,2.45,t),.25*sin(t*4)*(1-.55*ru)+.6*fall);
    b.fokus(null,{blende:.4});fahre(b,t,t=>{const e=stufe(.9,1.45,t),c=G.mitte(lerp(5.5,5.55,e)-.05*t),q=G.boden(lerp(.02,.60,e),3.0,G.Z0);return[[c.x-.05-.25*e,c.y-.22+.15*e,c.z],[q.x,q.y+lerp(.12,.02,e),q.z],lerp(54,55,e),-.02+.03*ru]},{schuettel:.004*Math.max(0,...st.map(p=>t>p.t0+.62?exp(-(t-p.t0-.62)*16):0))})}}},

{name:'Stille',ab:{satz:10},bau(b){const o=klassenraum(b),{m,l}=o,KN=1.06,he=K.heft(b);he.position.set(.0,TH+.001,.66);he.rotation.set(-PI/2,0,0);he.visible=false;const kh=K.keks(b,{halb:true});o.keks.visible=false;kh.position.set(KEKS[0],KEKS[1],KEKS[2]);kh.rotation.set(.34,1.4,-.06);const kru=G.kruemel(b,3,(i,t)=>null);
  // Krümel am Mundwinkel: kleben an Hautpunkten, die sich mit der Lippe bewegen
  const KM=(()=>{const F=m.form.P,A=m.form.auge.l.c,o0=m._w;m.regler({mouthSmileLeft:1});m._gesichtNeu();let w=0,q=0;for(let i=0;i<13380*3;i+=3){if(F[i]<.012||F[i+1]>A[1]-.045||F[i+1]<A[1]-.085||F[i+2]<A[2]-.03)continue;const d=Math.hypot(m.P[i]-F[i],m.P[i+1]-F[i+1],m.P[i+2]-F[i+2]);if(d>w){w=d;q=i}}const E=[F[q],F[q+1],F[q+2]];m.regler(o0);
    return[[-.003,-.0075],[.0020,-.0045],[-.0080,-.0105]].map(([x,y])=>{let k=q,bz=-9;for(let i=0;i<13380*3;i+=3)if(Math.hypot(F[i]-E[0]-x,F[i+1]-E[1]-y)<.0028&&F[i+2]>bz){bz=F[i+2];k=i}return k})})();
  const kk=KM.map((v,i)=>{const g=b.netz(new T.DodecahedronGeometry([.0034,.0022,.0024][i],0),b.mat(i===1?'#a86c34':'#c08a48',{rau:.9}),[0,0,0]);g.scale.set(1.25,.8,.9);g.rotation.set(i*2.1,i*1.3,.6);return g});
  return t=>{const T0=t+VON[11],g=K.knurr(T0),fr=t>KN?1:0,ho=stufe(2.05,2.42,t),r=stufe(KN,KN+.10,t);
    sitz(m,T0,{beugen:lerp(.40+.05*sin(PI*clamp(t/1.0)),.22,stufe(KN,KN+.12,t))+0,kopf:[lerp(.02,-.02,r),0,.03*(1-r)]});
    // erst ruhig auf dem Tisch, dann beide Hände auf Schulterhöhe: „Ich war das nicht“
    for(const n of ['l','r']){const s=n==='l'?1:-1,a=V(.15*s,TH+.030,.345),e=m._p(.285*s,1.12,.24),q=n==='l'?ho:stufe(2.12,2.50,t),p=a.lerp(e,q).add(V(.05*s*sin(PI*q),0,.03*sin(PI*q)));m.hand(n,p,{finger:m._r_(lerp(-.25,.18,q)*s,lerp(-.05,1,q),lerp(.95,.10,q)),flaeche:m._r_(-.05*s,lerp(-1,.05,q),lerp(-.05,1,q)),ellbogen:m._r_(lerp(.9,.55,q)*s,lerp(-.4,-1,q),-.3)});m.finger(n,lerp(.17,.05,q),{dau:lerp(.12,.02,q),spreiz:.35*q})}
    m.schauFolge(t,[[0,[0,1.05,1.5],.4],[KN+.34,[.0,.90,.42],.62,.30],[1.92,[lerp(-.5,.15,stufe(2.5,2.75,t)),1.5,3.2],.85,.32]]);m.mimikFolge(t,[[0,'erleichtert',1],[.80,'zufrieden',.6,.2],[KN,'schockM',1,.09],[1.42,'erstarrtM',1,.22],[2.1,'panikM',1,.2]],{saat:SAAT});augenMass(m,.26,.45);
    m._gesichtNeu();kk.forEach((k,i)=>{const v=KM[i],c=m._r('kopf');k.position.copy(m.k.kopf.localToWorld(V(m.P[v],m.P[v+1],m.P[v+2]+.0016).sub(c)))});
    l.visible=false;l.position.set(0,0,2.95);l.rotation.y=PI;
    o.alle(T0,i=>{const s=2.25+.09*[0,5,6,1,3,2,4].indexOf(i);return{heb:raus((t-s)/.26)*(t>s?1:0),blick:[.1,1.5,3.6],mimik:t>s+.04?['ueberrascht','schock','staunen','ueberrascht','neugierig','staunen','schock'][i]:null}});
    o.wasser(T0,g);b.fokus(t<.42?[GLAS[0],TH+.078,GLAS[2]]:[0,1.12,.18],{blende:t<.42?1.1:t<2.2?.8:.4});
    fahre(b,t,t=>{const a=stufe(.30,.85,t),c=stufe(KN,KN+.25,t)*(1-stufe(1.5,1.9,t)),d=.88*stufe(2.15,2.95,t)+.12*clamp((t-2.5)/1.15);let p=mix([.03,.955,.87],[.10,1.16,.92],a),z=mix([.215,.80,.40],[.02,1.09,.15],a);p=mix(p,[.14,1.20,1.06],c);z=mix(z,[.05,1.06,.15],c);p=mix(p,[.16,1.76,2.18],d);z=mix(z,[.04,.78,-.55],d);return[p,z,lerp(lerp(34,38,a),50,d),0]},{schuettel:.0012*g,wisch:false})}}},

{name:'Lehrerin',ab:{satz:12},bau:schluss},
// eigener Abschnitt für den Schwenk, damit der Untertitel der Pointe nicht über dem ersten Bild steht
{name:'Schwenk',ab:35.68,bau(b){const f=schluss(b);return t=>f(t+35.62-VON[12])}},
],ton:tonliste(VON,LX,1.72/1.8)};

function schluss(b){const o=klassenraum(b),{m,l}=o,W1=1.52,W2=1.80;const kh=K.keks(b,{halb:true});return t=>{const T0=t+VON[12],g=K.knurr(T0),neu=t>1.66,t2=T0-36.19;
    // vorn: genau die Pose und der Ausschnitt vom Anfang
    l.position.set(0,0,2.95);l.rotation.y=PI;
    if(!neu){l.stehen(T0,{beugen:.20+.02*g});bauchhalten(l,T0,g,{z:.035});kopfAugen(l,[-.10,1.42,-.2],.75,[lerp(-.34,.9,stufe(.42,.55,t)-1.15*stufe(.88,1.02,t)),lerp(1.45,1.38,stufe(.9,1,t)),lerp(-.3,.5,stufe(.42,.55,t))]);ertappt(l,1.05,{t:T0,rot:2.0,saat:5});augenMass(l);glut(l,.95);
      sitz(m,T0,{beugen:.22,drehen:.10,kopf:[-.05,0,0]});const ar=stufe(.24,.60,t),hz=V(-.13,1.385,.50);kneif(m,'r',V(-.12,TH+.05,.36).lerp(hz,ar),0,true);auf(m,'l',V(.15,TH,.42));kh.visible=true;const c=kontakt(m,'r');kh.position.copy(c).add(V(.004,.017,.010));kh.rotation.set(PI/2,0,PI/2+.25,'XYZ');m.schau([0,1.5,2.95],.9);m.mimik('schmunzeln',1.1,{t})}
    else{glut(l,0);hookPose(m,t2,g);kh.visible=false;lehrerinHinten(l,t2);l.schau([1.5,1.2,-1],.5);l.mimik('neutral',1,{t:t2})}
    o.keks.visible=neu;const TT=neu?t2:T0;
    o.alle(TT,i=>{if(neu)return{};const s=.95+.06*i;return{heb:1-raus((t-s)/.3)*(t>s?1:0),blick:[0,1.5,3],mimik:'schmunzeln'}});o.wasser(neu?t2:T0,g);
    {const u=clamp((t-W1)/(W2-W1));if(u>0&&u<1)b.fokus([b.cam.position.x,b.cam.position.y,b.cam.position.z],{blende:4.5*stufe(0,.30,u)*(1-stufe(.70,1,u))});else b.fokus(t<W1?[0,1.5,2.85]:[0,1.17,.18],{blende:t<W1?.22:.9})}
    fahre(b,t,t=>{if(t<W1){const e=raus(clamp((t-.38)/.5));return[[-.34,1.50,-.34],[lerp(0,.02,e),lerp(1.36,1.20,e),2.95],lerp(17.5,33,e)]}const u=clamp((t-W1)/(W2-W1)),k=u<.5?.5*Math.pow(2*u,3):1-.5*Math.pow(2-2*u,3),H=hookKam(t-(36.19-VON[12])),P=mix([-.34,1.50,-.34],H[0],k),w=lerp(.109,PI,k);const d=lerp(3.3,1.2,k),yy=lerp(1.20,H[1][1],k);return[P,k>.98?H[1]:[P[0]+sin(w)*d,yy,P[2]+cos(w)*d],lerp(33,H[2],k)]})}}

// Pose und Kamera des ersten Bildes, auch für den Schluss (t<0 läuft nahtlos hinein)
function hookPose(m,t,g){sitz(m,t,{beugen:.46+.02*g});schultern(m,1);bauchhalten(m,t,g);kopfAugen(m,[.05*sin(t*2.6),1.30,1.6],.80,[hookAuge(t),1.34,1.6]);ertapptM(m,1,{t,saat:SAAT});augenMass(m);glut(m,GL)}
// Augen: schon im ersten Bild schuldbewusst zur Seite, dann zum anderen Nachbarn und zurück
function hookAuge(t){return .50-1.25*stufe(.55,.67,t)+1.5*stufe(1.22,1.34,t)-.75*stufe(1.9,2.02,t)}
const GL=.55;
const SAAT=2;
function hookKam(t){const e=raus(clamp((t-.12)/1.7)),v=Math.min(0,t)*.05;return[[.02,lerp(1.42,1.29,e)-v,lerp(1.34,1.02,e)-v],[.0,lerp(1.03,1.08,e),.10],lerp(46,42,e),0]}
function auf(m,n,P){K.auflegen(m,n,P,{fi:.16})}
// Pinzettengriff: Daumen und Zeigefinger treffen sich am Punkt P. auf>0 = Finger offen; hoch = Hand zeigt nach vorn
function kontakt(m,n){const H=m.form.hand[n],ha=m.k['ha_'+n];return ha.localToWorld(H.f.clone().multiplyScalar(.128).addScaledVector(H.p,.052).addScaledVector(H.d,.030))}
function kneif(m,n,P,offen=0,vorn=false,{tief=0,lang=0}={}){const s=n==='l'?1:-1,f=vorn?m._r_(-.15*s,.10,1):m._r_(-.30*s,-.62,.62),p=vorn?m._r_(-.75*s,-.62,.1):m._r_(-.45*s,-.62,-.50),e=m._r_(lerp(.8,.55,tief)*s,lerp(-.45,-1.1,tief),lerp(-.3,-.1,tief));/* lang: Hand in Verlängerung des Unterarms, damit das Handgelenk nicht knickt */if(lang>0){const f0=f.clone().normalize();for(let k=0;k<5;k++){m.hand(n,P.clone().addScaledVector(f.normalize(),-.12),{finger:f,flaeche:p,ellbogen:e});f.copy(f0).lerp(gelenk(m,n).sub(m.k['ua_'+n].getWorldPosition(V())).normalize(),lang)}}let w=P.clone().addScaledVector(f.clone().normalize(),-.12);for(let k=0;k<3;k++){m.hand(n,w,{finger:f,flaeche:p,ellbogen:e});w.add(P.clone().sub(kontakt(m,n)))}m.finger(n,.5,{zei:lerp(.46,.18,offen),mit:lerp(.52,.26,offen),rin:.62,kle:.70,dau:lerp(.42,.05,offen)})}
