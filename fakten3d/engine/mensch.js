// Figuren v2: CC0-Körper (MakeHuman/MPFB2) mit Formen, Skelett, IK und 52 Mimik-Reglern. Vollständig kompatibel zur alten Schnittstelle (mensch_v1.js).
// Andockpunkte für Gesichter, Mimik, Gesten, Kleidung, Haare: siehe ../V2_ANDOCKEN.md
import * as T from 'three';
import {D,N,ZIEL,addiere,mitte,gelenk,verfeinere,schablone,normalen,dreiecke,mischeSkin,skinVon,quadsVon,gruppe,ladePaket} from './koerper.js';
import {FigurSkelett} from './figur_skelett.js';
import {hautMat as hautMatNeu,HAUT,augenMat,karteMat,hautTextur} from './haut.js';
import {kleiden} from './kleidung.js';
import {frisurBauen,bartBauen,hatStil,HAARLISTE,BARTLISTE} from './haare.js';
import {brauenBauen} from './brauen.js';
import {mundBauen} from './mund.js';
import {PERSONEN,GESICHTSLISTE,person,verbinde} from './gesichter.js';
export {PERSONEN,GESICHTSLISTE,HAARLISTE,BARTLISTE,person};
const V=(x,y,z)=>new T.Vector3(x,y,z),{clamp,lerp}=T.MathUtils,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},gauss=(x,b)=>Math.exp(-x*x/(b*b));
const cache=new Map(),merk=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
export {HAUT,ladePaket,D as KOERPERDATEN};
export const hautMat=hautMatNeu;
const AO=(await ladePaket('ao.bin.gz')).ao;

// ======================================================================= Skelett
export const KNOCHEN=D.knochen.map(([name,elter,a,n])=>({name,elter,punkte:Array.isArray(a)?a:Array.from({length:n},(_,i)=>a+i)}));
const KI=Object.fromEntries(KNOCHEN.map((k,i)=>[k.name,i])),FING=['zei','mit','rin','kle'];

// ======================================================================= Teile (Beiwerk mit refs/gewichte/versatz)
const TEILE=new Map(),BILD=new Map();
async function bild(name){if(!BILD.has(name))BILD.set(name,(async()=>{const r=await fetch(new URL('./daten/mensch/teile/'+name,import.meta.url));if(!r.ok)throw new Error('fehlt: '+name);const t=new T.Texture(await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'}));t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.needsUpdate=true;return t})());return BILD.get(name)}
// Teil laden (Paket aus werkzeug/teile.py). Danach synchron über teil(name) nutzbar.
export async function ladeTeil(name){if(!TEILE.has(name)){const p=await ladePaket(`teile/${name}.bin.gz`);p.tex={};for(const t of p.texturen||[])p.tex[t]=await bild(t);TEILE.set(name,p)}return TEILE.get(name)}
export const teil=n=>{const p=TEILE.get(n);if(!p)throw new Error(`Teil ${n} nicht geladen: vorher await ladeTeil('${n}')`);return p};
export const HAARTEILE={};// eigene Haarnetze: Name -> geladenes Teil (Frisuren kommen aus haare.js)
await Promise.all(['wimpern1','wimpern2','wimpern3','wimpern4','kiefer'].map(ladeTeil));

// ======================================================================= Formen
const PAAR=[['decr','incr'],['down','up'],['in','out'],['backward','forward'],['concave','convex'],['compress','uncompress'],['square','round'],['triangle','pointed']];
const FORM=new Map();for(const z of D.ziele){const m=z.match(/^(.*)-([a-z]+)$/),p=m&&PAAR.findIndex(p=>p.includes(m[2]));if(m&&p>=0){const e=FORM.get(m[1])||{};e[PAAR[p][0]===m[2]?'neg':'pos']=z;FORM.set(m[1],e)}}
// Form setzen: 'nose/nose-hump':-1..1 (Gegenpaare automatisch), 'eyes/eye-scale' wirkt auf l- und r-, volle Zielnamen gehen auch
export function form(P,name,w){if(!w)return;const [a,b]=name.split('/');if(ZIEL.has(name))return addiere(P,name,w);let e=FORM.get(name);if(e){const z=w>0?e.pos:e.neg;if(z)addiere(P,z,Math.abs(w));return}let g=0;for(const s of ['l','r']){const n=`${a}/${s}-${b}`;if(FORM.has(n)||ZIEL.has(n)){form(P,n,w);g=1}}if(!g)throw new Error('Unbekannte Form: '+name)}
export const FORMEN=()=>[...FORM.keys(),...D.ziele];
// Gesichter: Registratur für die Gesichter-Gruppe. gesicht:{...}|Nummer|Name
export const GESICHTER=new Map();
export const registriereGesicht=(name,gewichte)=>GESICHTER.set(String(name),gewichte);
const zf=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
// Ersatz, solange eine Nummer nicht registriert ist: mildes, reproduzierbares Zufallsgesicht
export function zufallsGesicht(n,st=1){const k=['nose/nose-scale-vert','nose/nose-scale-horiz','nose/nose-scale-depth','nose/nose-hump','nose/nose-point','nose/nose-volume','nose/nose-width2','mouth/mouth-scale-horiz','mouth/mouth-lowerlip-volume','mouth/mouth-upperlip-volume','mouth/mouth-trans','chin/chin-width','chin/chin-height','chin/chin-prominent','cheek/cheek-bones','cheek/cheek-volume','eyes/eye-corner1','eyes/eye-height2','eyes/eye-trans','eyebrows/eyebrows-angle','eyebrows/eyebrows-trans','head/head-scale-horiz','head/head-fat','forehead/forehead-scale-vert','ears/ear-wing','ears/ear-scale'],o={};k.forEach((n2,i)=>{if(FORM.has(n2)||FORM.has(n2.replace('/','/l-')))o[n2]=(zf(n,i+3)-.5)*1.1*st});const h=['head/head-oval','head/head-round','head/head-square','head/head-rectangular','head/head-triangular','head/head-diamond','head/head-invertedtriangular'];o[h[Math.floor(zf(n,99)*7)]]=.15+.4*zf(n,98);return o}
// Grundstil "filmrealistisch": natürliche Maße. Nur kleine Korrekturen der Rohformen (offenerer Blick, ruhigere Züge, kindliche Kinder); stil:0 = Rohform, stil bis 1.5 verstärkt
export const STIL={gemeinsam:{'mouth/mouth-angles':.40,'head/head-age':-.12,'eyebrows/eyebrows-trans':.40,'eyebrows/eyebrows-angle':.42},
  mann:{'chin/chin-width':.05},frau:{'chin/chin-width':-.16,'mouth/mouth-scale-horiz':.04,'eyebrows/eyebrows-trans':.14},
  // Kinder (ab 13 Jahren ausgeblendet): kleinere Nase, schmalerer Mund, weiche Wangen, hohe Stirn
  kind:{'mouth/mouth-angles':-.24,'head/head-age':-.35,'chin/chin-height':-.12,'mouth/mouth-trans':.10,'mouth/mouth-scale-horiz':-.18,'mouth/mouth-lowerlip-volume':-.35,'mouth/mouth-upperlip-volume':-.40,'nose/nose-scale-horiz':-.15,'cheek/cheek-volume':.15,'forehead/forehead-scale-vert':.10},
  alt:{'eyebrows/eyebrows-trans':.32,'eyebrows/eyebrows-angle':.50,'mouth/mouth-angles':.20},
  // Raumverzerrungen: Augen, Nase, Unterkiefer, Kopf (1 = natürlich). lid: Sollhöhe des Oberlids über der Augenmitte (Augenradien) und Anteil des Angleichs
  auge:1.06,nase:.96,naseFrau:.93,kiefer:1.0,kieferFrau:.96,kopf:1.03,weit:.50,lid:[.33,.65],iris:{mann:.445,frau:.435,kind:.47}};
function verzerre(R,o){const S=o.stil*(o.alter<13?.55:1);if(!S)return;const f=o.frau?1:0,B=D.pos;const ko=v=>B[v*3+1]>5.9&&Math.abs(B[v*3])<1.1;const mal=(c,k,w)=>{for(let v=0;v<N;v++){if(!ko(v))continue;const g=w(v);if(g>0)for(let i=0;i<3;i++)R[v*3+i]+=(R[v*3+i]-c[i])*k[i]*g}};
  const anker=(x,y,z)=>{let b=0,d=1e9;for(let v=0;v<13380;v++){const q=(B[v*3]-x)**2+(B[v*3+1]-y)**2+(B[v*3+2]-z)**2;if(q<d){d=q;b=v}}return[0,R[b*3+1],R[b*3+2]]};
  // Nase um ihre Wurzel verkleinern
  const kin=ss(14,8,o.alter);const n=kin?-.10*kin*o.stil:((f?STIL.naseFrau:STIL.nase)-1)*S;{const c=anker(.2,7.0,1.40);const w=v=>{const x=B[v*3],y=B[v*3+1],z=B[v*3+2];return Math.exp(-((x/.27)**4))*ss(6.72,6.82,y)*ss(7.42,7.18,y)*ss(1.30,1.50,z)};mal(c,[n,n*.55,n*1.0],w)}
  const k=((f?STIL.kieferFrau:STIL.kiefer)-1-.05*kin)*S;{const c=anker(.45,6.95,1.35);c[2]-=.4;mal(c,[k*1.0,k*.55,k*.2],v=>ss(6.95,6.35,B[v*3+1])*ss(5.75,6.15,B[v*3+1]))}
  const e=(STIL.auge-1+.07*kin)*S;if(!e)return;for(const [g,s] of [['helper-l-eye',1],['helper-r-eye',-1]]){const c=augMitte(R,g).c,b=augMitte(B,g).c;mal(c,[e,e,e*.9],v=>B[v*3]*s<=0?0:ss(.0,.15,B[v*3]*s)*ss(.50,.15,Math.hypot(B[v*3]-b[0],(B[v*3+1]-b[1])*1.12,(B[v*3+2]-b[2]-.1)*.8)))}}
function augMitte(P,g){const q=merk('aq'+g,()=>[...new Set(quadsVon(g))]),b=[[1e9,-1e9],[1e9,-1e9],[1e9,-1e9]];for(const v of q)for(let i=0;i<3;i++){const x=P[v*3+i];if(x<b[i][0])b[i][0]=x;if(x>b[i][1])b[i][1]=x}return{c:b.map(x=>(x[0]+x[1])/2),r:((b[0][1]-b[0][0])+(b[1][1]-b[1][0]))/4}}
const HERKUNFT={porzellan:[1,0,0],hell:[1,0,0],rosig:[1,0,0],beige:[.75,.25,0],mittel:[.7,.15,.15],warm:[.55,.2,.25],oliv:[.7,.15,.15],bronze:[.45,.15,.4],braun:[.3,.1,.6],tiefbraun:[.12,0,.88],dunkel:[0,0,1],ebenholz:[0,0,1]};
const altersWert=j=>j<=1?0:j<=10?.1875*(j-1)/9:j<=25?.1875+(j-10)/15*.3125:Math.min(1,.5+(j-25)/65*.5);
function rohform(o){const P=D.pos.slice(),g=clamp(o.geschlecht??(o.frau?0:1),0,1),G=[['female',1-g],['male',g]],a=altersWert(o.alter),A=a<.1875?[['baby',1-a/.1875],['child',a/.1875]]:a<.5?[['child',1-(a-.1875)/.3125],['young',(a-.1875)/.3125]]:[['young',1-(a-.5)/.5],['old',(a-.5)/.5]];
  const mw=clamp(o.muskel,0,1),W=clamp(o.gewicht,0,1),Mu=mw<.5?[['minmuscle',1-mw*2],['averagemuscle',mw*2]]:[['averagemuscle',2-mw*2],['maxmuscle',mw*2-1]],Ge=W<.5?[['minweight',1-W*2],['averageweight',W*2]]:[['averageweight',2-W*2],['maxweight',W*2-1]],h=o.herkunft;const R=[['caucasian',h[0]],['asian',h[1]],['african',h[2]]];
  for(const [gn,gw] of G)for(const [an,aw] of A){for(const [rn,rw] of R)if(gw*aw*rw>.001)addiere(P,`makro/${rn}-${gn}-${an}`,gw*aw*rw);for(const [mn,m2] of Mu)for(const [wn,w2] of Ge){const w=gw*aw*m2*w2;if(w>.001)addiere(P,`makro/universal-${gn}-${an}-${mn}-${wn}`,w)}}
  const S=o.stil,k=1,add=(f,w=1)=>{for(const n in f)form(P,n,f[n]*w)};if(S){add(STIL.gemeinsam,S*k);add(STIL.mann,S*g*k);add(STIL.frau,S*(1-g)*k);const ki=ss(14,9,o.alter),al=ss(50,75,o.alter);if(ki)add(STIL.kind,S*ki);if(al)add(STIL.alt,S*al)}
  // alte Regler
  const f0=o.frau;form(P,'chin/chin-width',clamp((o.kiefer/(f0?.8:1)-1)*2.2,-1,1));if(o.kiefer/(f0?.8:1)>1.02)addiere(P,'head/head-square',clamp((o.kiefer/(f0?.8:1)-1)*1.6,0,.7));{const n=o.nase-(f0?-.4:.3);form(P,'nose/nose-scale-depth',clamp(n*.5,-1,1));form(P,'nose/nose-volume',clamp(n*.45,-1,1))}
  form(P,'cheek/cheek-volume',clamp((o.wange-.3)*.8,-1,1));{const n=o.lippen-(f0?1.2:.95);form(P,'mouth/mouth-lowerlip-volume',clamp(n*1.4,-1,1));form(P,'mouth/mouth-upperlip-volume',clamp(n*1.4,-1,1))}
  const br=o.breit/(f0?.88:1)-1;if(br)form(P,'torso/torso-scale-horiz',clamp(br*2.6,-1,1));if(o.bauch>0){form(P,'stomach/stomach-tone',-.5*Math.min(1,o.bauch));addiere(P,'stomach/stomach-pregnant-incr',.20*o.bauch)}
  add(o.koerper);{const ki=ss(14,9,o.alter),q=o.gesichtsform;if(ki&&S){const z={};for(const n in q)z[n]=q[n]*(/mouth-angles/.test(n)?1-.85*ki:/^mouth|laugh/.test(n)?1-.5*ki:/cheek-volume|head-fat/.test(n)?1-.42*ki:1);add(z)}else add(q)}verzerre(P,o);return P}
function gesichtVon(g){if(g===undefined||g===null||g===false)return{};if(typeof g==='object')return g;const k=String(g);if(GESICHTER.has(k))return GESICHTER.get(k);if(Number.isFinite(+g))return zufallsGesicht(+g);throw new Error('Unbekanntes Gesicht: '+g)}

// ======================================================================= feines Körpernetz (einmal für alle)
const MIMIKNAMEN=D.ziele.filter(z=>z.startsWith('mimik/')).map(z=>z.slice(6)),MZ=Object.fromEntries(MIMIKNAMEN.map(n=>[n,ZIEL.get('mimik/'+n)]));export{MIMIKNAMEN};
const kopfGew=(()=>{const g=new Float32Array(N),a=KI.kopf,b=KI.hals2;for(let v=0;v<N;v++)for(let c=0;c<4;c++){const k=D.skinIndex[v*4+c],w=D.skinWeight[v*4+c]/65535;if(k===a)g[v]+=w;else if(k===b)g[v]+=w*.45}return g})();
const bewegt=(()=>{const b=new Uint8Array(N);for(const n of MIMIKNAMEN){const i=MZ[n];for(let k=D.zielAb[i];k<D.zielAb[i+1];k++)b[D.zielIndex[k]]=1}return b})();
const BEWEGT=Uint32Array.from([...bewegt.keys()].filter(i=>bewegt[i]));
const NETZ=(()=>{const Q=quadsVon('body'),n=Q.length/4,kopf=[],rest=[];const gross=new Uint8Array(N);for(let f=0;f<n;f++){let b=0;for(let c=0;c<4;c++)b|=bewegt[Q[f*4+c]];if(b)for(let c=0;c<4;c++)gross[Q[f*4+c]]=1}
  for(let f=0;f<n;f++){let m=0,b=0;for(let c=0;c<4;c++){m+=kopfGew[Q[f*4+c]];b|=gross[Q[f*4+c]]}(m/4>.42||b?kopf:rest).push(f)}const q=new Uint32Array(Q.length);[...kopf,...rest].forEach((f,i)=>{for(let c=0;c<4;c++)q[i*4+c]=Q[f*4+c]});
  const S=verfeinere(q,N),neu=new Int32Array(S.n).fill(-1);let z=0;for(const v of S.quads)if(neu[v]<0)neu[v]=z++;const nK=kopf.length,alt=new Uint32Array(S.n);neu.forEach((v,i)=>alt[v]=i);const ab=new Uint32Array(S.n+1),idx=new Uint32Array(S.idx.length),gew=new Float32Array(S.idx.length);let o=0;for(let i=0;i<S.n;i++){const a=alt[i];for(let k=S.ab[a];k<S.ab[a+1];k++){idx[o]=S.idx[k];gew[o++]=S.gew[k]}ab[i+1]=o}const quads=S.quads.map(v=>neu[v]);
  let fk=0;while(fk<S.von.length&&S.von[fk]<nK)fk++;let nk=0;for(let i=0;i<fk*4;i++)nk=Math.max(nk,quads[i]+1);
  const F={n:S.n,ab,idx,gew,quads,von:S.von,grobQuads:q,kopfFl:fk,kopfPkt:nk};
  // bewegliche Punkte und die dafür neu zu rechnenden Normalen
  const dyn=[];for(let i=0;i<S.n;i++)for(let k=ab[i];k<ab[i+1];k++)if(bewegt[idx[k]]){dyn.push(i);break}const m1=new Uint8Array(S.n),m2=new Uint8Array(S.n);for(const i of dyn)m1[i]=1;const nf=quads.length/4;for(let f=0;f<nf;f++){if(m1[quads[f*4]]||m1[quads[f*4+1]]||m1[quads[f*4+2]]||m1[quads[f*4+3]])for(let c=0;c<4;c++)m2[quads[f*4+c]]=1}const fl=[];for(let f=0;f<nf;f++)if(m2[quads[f*4]]||m2[quads[f*4+1]]||m2[quads[f*4+2]]||m2[quads[f*4+3]])fl.push(f);
  F.dyn=Uint32Array.from(dyn);F.dynN=Uint32Array.from([...m2.keys()].filter(i=>m2[i]));F.dynF=Uint32Array.from(fl);
  const [si,sw]=skinVon(F);F.si=new T.BufferAttribute(si,4);F.sw=new T.BufferAttribute(sw,4);
  F.ruhe=new T.BufferAttribute(schablone(F,D.pos),3);
  // Masken: A=(Lippen,Nägel,innen,Rötung) B=(Bart,Handfläche,Lid,AO)
  const A=new Float32Array(N*4),B=new Float32Array(N*4),MK=n=>D.masken.subarray(D.maskenNamen.indexOf(n)*N,(D.maskenNamen.indexOf(n)+1)*N),P=D.pos,lips=MK('lips'),ears=MK('ears'),lid=MK('eyelids'),fn=MK('fingernails'),tn=MK('toenails'),im=MK('inside-mouth'),NO=normalen(P,quadsVon('body'),new Float32Array(N*3));
  const kn=[];for(const s of ['l','r'])for(let f=1;f<=5;f++)for(let g=1;g<=4;g++)kn.push([...gelenk(P,`${s}-finger-${f}-${g}`),g===4?.17:.12,g===4?.6:.55]);for(const s of ['l','r'])kn.push([...gelenk(P,s+'-elbow'),.45,.4],[...gelenk(P,s+'-knee'),.6,.35]);
  const hand={};for(const s of ['l','r']){const H=handRuhe(P,s);hand[s]=H}
  for(let v=0;v<13380;v++){const x=P[v*3],y=P[v*3+1],z=P[v*3+2],a=Math.abs(x);const d3=(X,Y,Z,b)=>Math.exp(-((a-X)**2+(y-Y)**2+(z-Z)**2)/(b*b));A[v*4]=lips[v]/255*(im[v]>200?.5:1);A[v*4+1]=Math.max(fn[v],tn[v])/255;A[v*4+2]=im[v]/255*(1-ss(.0,.7,lips[v]/255));
    let r=0;if(y>5.5){r=Math.max(.80*d3(.46,6.93,1.32,.27),.75*d3(0,6.92,1.66,.16),.8*ears[v]/255,.35*d3(0,6.3,1.5,.15),.35*d3(.32,7.2,1.42,.13))}else for(const k of kn){const d=(x-k[0])**2+(y-k[1])**2+(z-k[2])**2;if(d<1)r=Math.max(r,k[4]*Math.exp(-d/(k[3]*k[3])))}A[v*4+3]=r;
    if(y>5.6&&y<7.3){const wang=6.50+.60*ss(.18,.74,a)-.12*gauss(a-.42,.16),unten=ss(5.85,6.15,y),ob=ss(wang+.07,wang-.07,y);let b=ob*unten*ss(.15,.45,z);const schn=ss(6.885,6.83,y)*ss(6.66,6.70,y)*ss(.36,.29,a)*ss(1.2,1.35,z);b=Math.max(b,schn);b*=1-lips[v]/255;b*=1-im[v]/255;if(z<.75&&a>.6)b*=ss(7.25,7.0,y)*ss(.35,.5,z);B[v*4]=b*(1-ears[v]/255)}
    for(const s of ['l','r'])if(s==='l'?x>3.6:x<-3.6){const H=hand[s],q=(P[v*3]-H.o[0])*H.f.x+(P[v*3+1]-H.o[1])*H.f.y+(P[v*3+2]-H.o[2])*H.f.z,n=NO[v*3]*H.p.x+NO[v*3+1]*H.p.y+NO[v*3+2]*H.p.z;B[v*4+1]=ss(-.15,.45,n)*ss(-.35,.05,q)}if(y<-7.6)B[v*4+1]=Math.max(B[v*4+1],ss(-7.95,-8.05,y));
    B[v*4+2]=Math.max(lid[v]/255*.5,d3(.31,7.33,1.42,.13)*.8);B[v*4+3]=AO[v]/255}
  F.maskeA=new T.BufferAttribute(Uint8Array.from(schablone(F,A,4),v=>clamp(v,0,1)*255),4,true);F.maskeB=new T.BufferAttribute(Uint8Array.from(schablone(F,B,4),v=>clamp(v,0,1)*255),4,true);return F})();
// Hand in Ruhe: o Handgelenk, f Fingerrichtung, p Handflächennormale, d Daumenseite
function handRuhe(P,s){const G=n=>V(...gelenk(P,`${s}-${n}`)),o=G('hand'),z=G('finger-2-1'),k=G('finger-5-1'),m=G('finger-3-1'),r=G('finger-4-1'),f=m.clone().add(r).add(z).add(k).multiplyScalar(.25).sub(o).normalize(),q=z.clone().sub(k),p=f.clone().cross(q).normalize().multiplyScalar(s==='l'?1:-1),d=p.clone().cross(f).normalize().multiplyScalar(s==='l'?1:-1);return{o:o.toArray(),f,p,d}}

// ======================================================================= Form in Metern (Standardhöhe 1,8, Sohle y=0), gecacht
const FORMSCHL=['frau','geschlecht','alter','muskel','gewicht','herkunft','stil','kiefer','nase','wange','lippen','breit','bauch','koerper','gesichtsform'];
function formBauen(o){return merk('form'+JSON.stringify(FORMSCHL.map(k=>o[k])),()=>{const R=rohform(o),P=new Float32Array(N*3);
  // Kopf um das obere Halsgelenk vergrößern
  if(o.stil){const c=mitte(R,...KN('hals2')),k=(STIL.kopf-1)*o.stil*(o.alter<13?1.1:1);for(let v=0;v<N;v++){const g=kopfGew[v]*k;if(g)for(let i=0;i<3;i++)R[v*3+i]+=(R[v*3+i]-c[i])*g}}
  let lo=1e9,hi=-1e9;for(let v=0;v<13380;v++){const y=R[v*3+1];if(y<lo)lo=y;if(y>hi)hi=y}const s=1.8/(hi-lo),dz=-gelenk(R,'l-upper-leg')[2]*s;for(let v=0;v<N;v++){P[v*3]=R[v*3]*s;P[v*3+1]=(R[v*3+1]-lo)*s;P[v*3+2]=R[v*3+2]*s+dz}
  // Oberlider auf natürliche Höhe: Lid schneidet die Iris an, kein Starren und kein Schlafblick (Teil der Eigenart bleibt)
  if(o.stil){const L=D.masken.subarray(D.maskenNamen.indexOf('eyelids')*N);for(const [g,n] of [['helper-l-eye','Left'],['helper-r-eye','Right']]){const {c,r}=augMitte(P,g),i=MZ['eyeBlink'+n],dl=new Map();for(let k=D.zielAb[i];k<D.zielAb[i+1];k++)dl.set(D.zielIndex[k],D.zielDaten[i][(k-D.zielAb[i])*3+1]*D.zielSkala[i]*s);let a=0,b=0,q=0;for(let v=0;v<13380;v++)if(L[v]>120&&P[v*3]*c[0]>0&&P[v*3+1]>c[1]){const w=Math.exp(-(((P[v*3]-c[0])/(r*.35))**2));a+=(P[v*3+1]-c[1])*w;b+=(dl.get(v)||0)*w;q+=w}if(q>0&&b<0)addiere(P,i,clamp((STIL.lid[0]*r-a/q)*STIL.lid[1]*Math.min(1,o.stil)/(b/q),-.32,.32)*s)}}
  const F={P,s,ur:KNOCHEN.map(k=>{let x=0,y=0,z=0;for(const v of k.punkte){x+=P[v*3];y+=P[v*3+1];z+=P[v*3+2]}const n=k.punkte.length;return[x/n,y/n,z/n]}),fein:null};
  F.fein=schablone(NETZ,P);F.nor=normalen(F.fein,NETZ.quads,new Float32Array(NETZ.n*3));F.grobN=normalen(P,NETZ.grobQuads,new Float32Array(N*3));
  F.hand={};for(const n of ['l','r'])F.hand[n]=handRuhe(P,n);
  // Augen
  F.auge={};for(const [n,g] of [['l','helper-l-eye'],['r','helper-r-eye']]){const {c,r:rr}=augMitte(P,g);F.auge[n]={c,r:rr};
    // Lidränder und Blinzel-Abgleich
    const L=D.masken.subarray(D.maskenNamen.indexOf('eyelids')*N),i=MZ['eyeBlink'+(n==='l'?'Left':'Right')],dl=new Map();for(let k=D.zielAb[i];k<D.zielAb[i+1];k++)dl.set(D.zielIndex[k],D.zielDaten[i][(k-D.zielAb[i])*3+1]*D.zielSkala[i]*s);const ob=[],un=[];for(let v=0;v<13380;v++)if(L[v]>120&&P[v*3]*c[0]>0){const dx=P[v*3]-c[0];(P[v*3+1]>c[1]+(-.0*dx)?ob:un).push(v)}
    const mw=(l,f)=>{let a=0,g=0;for(const v of l){const w=Math.exp(-(((P[v*3]-c[0])/(rr*.35))**2));a+=f(v)*w;g+=w}return a/Math.max(g,1e-9)};const yo=mw(ob,v=>P[v*3+1]),yu=mw(un,v=>P[v*3+1]),dO=mw(ob,v=>dl.get(v)||0),dU=mw(un,v=>dl.get(v)||0);F.auge[n].blinz=clamp((yo-yu)/Math.max(1e-6,dU-dO),.6,2);F.auge[n].ob=ob;F.auge[n].un=un;F.auge[n].spalt=[yo,yu,dO,dU]}
  F.nahAuge={};for(const n of ['l','r']){const {c,r}=F.auge[n],nah=(A,l)=>l.filter(v=>{const d=Math.hypot(A[v*3]-c[0],A[v*3+1]-c[1],A[v*3+2]-c[2]);return d<r*1.45&&A[v*3+2]>c[2]});F.nahAuge[n]=[nah(P,[...BEWEGT]),nah(F.fein,[...NETZ.dyn])]}
  return F})}
const KN=n=>{const k=D.knochen[KI[n]];if(Array.isArray(k[2]))return[k[2][0],1];return[k[2],k[3]]};

// ======================================================================= Beiwerk an die Figur anpassen
// Index mit zwei Dichten in einem Puffer: erst fein, dann grob (Ecken der Ausgangsvierecke). Figuren weiter weg zeichnen den groben Teil.
function mitGrob(quads,von,sel=()=>true){const f=dreiecke(quads,sel),g=[],n=quads.length/4,nv=von.length;for(let i=0;i<n;){if(i>=nv){if(sel(i)){const a=quads[i*4],b=quads[i*4+1],c=quads[i*4+2],d=quads[i*4+3];g.push(a,b,c,a,c,d)}i++;continue}let j=i;while(j<nv&&von[j]===von[i])j++;if(sel(i))for(let k=i+1;k<j-1;k++)g.push(quads[i*4],quads[k*4],quads[(k+1)*4]);i=j}const o=new Uint32Array(f.length+g.length);o.set(f);o.set(g,f.length);const a=new T.BufferAttribute(o,1);a.teil=[f.length,g.length];return a}
export const DICHTE={kopfPixel:340};   // ab dieser Kopfhöhe im Bild wird fein gezeichnet
const _a=V(),_b=V(),_g=new T.Vector2();
function dichteWahl(r,m,kam,fig){const t=m.geometry.index?.teil;if(!t)return;let d=1e9;_a.setFromMatrixPosition(kam.matrixWorld);for(const n of ['kopf','ha_l','ha_r','brust'])d=Math.min(d,_b.setFromMatrixPosition(fig.k[n].matrixWorld).distanceTo(_a));r.getDrawingBufferSize(_g);const px=kam.isPerspectiveCamera?.26*kam.projectionMatrix.elements[5]*_g.y/2/Math.max(.05,d):1e9;if(px>DICHTE.kopfPixel)m.geometry.setDrawRange(0,t[0]);else m.geometry.setDrawRange(t[0],t[1])}
// Baut aus groben Punkten (Mischung von Körperpunkten) ein Netz; gemeinsame Grundlage für teilAnpassen und Stoffteile.
function eckenNetz(quads,uvEcke,nGrob,fein){const S=verfeinere(quads,nGrob,fein),nq=quads.length/4,Q=S.quads,uv=new Float32Array(Q.length*2);
  if(!fein)uv.set(uvEcke);else for(let i=0,l=-1,c=0;i<Q.length/4;i++){const f=S.von[i];if(f!==l){l=f;c=0}
      // Ecke c des groben Vierecks suchen (entartete Kanten werden übersprungen)
      while(c<4&&S.neu[quads[f*4+c]]!==Q[i*4])c++;const U=k=>[uvEcke[(f*4+(k&3))*2],uvEcke[(f*4+(k&3))*2+1]],m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],A=U(c),e1=m(A,U(c+1)),e0=m(A,U(c+3)),z=m(m(U(0),U(1)),m(U(2),U(3)));[A,e1,z,e0].forEach((p,k)=>uv.set(p,(i*4+k)*2));c++}
  const neu=new Map(),von=[],UV=[],q=new Uint32Array(Q.length);for(let i=0;i<Q.length;i++){const k=Q[i]*16777216+(Math.round(uv[i*2]*4000)&4095)*4096+(Math.round(uv[i*2+1]*4000)&4095);let v=neu.get(k);if(v===undefined){v=von.length;neu.set(k,v);von.push(Q[i]);UV.push(uv[i*2],uv[i*2+1])}q[i]=v}
  return{S,quads:q,von:Uint32Array.from(von),uv:Float32Array.from(UV)}}
const paketNetz=(p,fein,wahl)=>merk('pn'+p.name+fein+(wahl||''),()=>{const uv=new Float32Array(p.quadUV.length*2);for(let i=0;i<p.quadUV.length;i++){uv[i*2]=p.uv[p.quadUV[i]*2];uv[i*2+1]=p.uv[p.quadUV[i]*2+1]}const E=eckenNetz(p.quads,uv,p.punkte,fein);
  const beweglich=p.refs.some((r,i)=>bewegt[r]&&p.gewichte[i]>.001),[gi,gw]=mischeSkin(p.punkte,(i,f)=>{for(let c=0;c<3;c++)f(p.refs[i*3+c],Math.max(0,p.gewichte[i*3+c]))});
  // Skin: erst grob, dann über die Schablone
  const n=KNOCHEN.length,si=new Uint16Array(E.von.length*4),sw=new Float32Array(E.von.length*4),A=new Float32Array(n);for(let i=0;i<E.von.length;i++){A.fill(0);const v=E.von[i];for(let k=E.S.ab[v];k<E.S.ab[v+1];k++)for(let c=0;c<4;c++)A[gi[E.S.idx[k]*4+c]]+=gw[E.S.idx[k]*4+c]*E.S.gew[k];let s=0;for(let c=0;c<4;c++){let b=0;for(let j=1;j<n;j++)if(A[j]>A[b])b=j;si[i*4+c]=A[b]>0?b:0;sw[i*4+c]=A[b];s+=A[b];A[b]=0}for(let c=0;c<4;c++)sw[i*4+c]/=s||1}
  E.si=new T.BufferAttribute(si,4);E.sw=new T.BufferAttribute(sw,4);E.UV=new T.BufferAttribute(E.uv,2);E.index=E.S.von&&fein?mitGrob(E.quads,E.S.von):new T.BufferAttribute(dreiecke(E.quads),1);E.beweglich=beweglich;const r0=schablone(E.S,paketPunkte(p,D.pos,1)),ru=new Float32Array(E.von.length*3);for(let i=0;i<E.von.length;i++)for(let c=0;c<3;c++)ru[i*3+c]=r0[E.von[i]*3+c];E.ruhe=new T.BufferAttribute(ru,3);return E});
export const paketPunkte=(p,P,s,abstand=0,Nk=null,aus=new Float32Array(p.punkte*3))=>{const {refs:r,gewichte:g,versatz:o}=p;for(let i=0;i<p.punkte;i++)for(let c=0;c<3;c++){let x=o[i*3+c]*(s[c]??s);for(let k=0;k<3;k++){const v=r[i*3+k]*3+c,w=g[i*3+k];if(w){x+=P[v]*w;if(abstand)x+=Nk[v]*w*abstand}}aus[i*3+c]=x}return aus};

// ======================================================================= einfache Kleidung (Übergang, bis die Kleidungsgruppe übernimmt)
const ORT=(()=>{const P=D.pos,arm=new Float32Array(N).fill(-1),bein=new Float32Array(N).fill(-1),J=n=>V(...gelenk(P,n)),t=(v,a,b)=>{const d=b.clone().sub(a);return((P[v*3]-a.x)*d.x+(P[v*3+1]-a.y)*d.y+(P[v*3+2]-a.z)*d.z)/d.lengthSq()};
  for(const s of ['l','r']){const S=J(s+'-shoulder'),E=J(s+'-elbow'),W=J(s+'-hand'),H=J(s+'-upper-leg'),K=J(s+'-knee'),A=J(s+'-ankle'),vz=s==='l'?1:-1;for(let v=0;v<N;v++){if(P[v*3]*vz<0)continue;let wa=0,wb=0;for(let c=0;c<4;c++){const n=KNOCHEN[D.skinIndex[v*4+c]].name,w=D.skinWeight[v*4+c]/65535;if(/^(oa|ua|ha|zei|mit|rin|kle|dau)/.test(n))wa+=w;if(/^(os|us|fu|ze_)/.test(n))wb+=w}
      if(wa>.25){const a=t(v,S,E),b=t(v,E,W);arm[v]=b>0&&a>.8?1+b:Math.min(1,Math.max(-.2,a))}if(wb>.25&&P[v*3+1]<1.2){const a=t(v,H,K),b=t(v,K,A);bein[v]=b>0&&a>.8?1+b:Math.min(1,Math.max(-.2,a))}}}return{arm,bein}})();
function faltAttr(R,n){const J=[];for(const s of ['l','r'])J.push([...gelenk(D.pos,s+'-elbow'),.75,.9],[...gelenk(D.pos,s+'-knee'),.95,.7],[...gelenk(D.pos,s+'-upper-leg'),.9,.6],[...gelenk(D.pos,s+'-shoulder'),1.0,.5],[...gelenk(D.pos,s+'-ankle'),1.1,.9]);J.push([0,.6,.3,1.5,.5]);const a=new Float32Array(n);for(let i=0;i<n;i++)for(const j of J){const d=(R[i*3]-j[0])**2+(R[i*3+1]-j[1])**2+(R[i*3+2]-j[2])**2;a[i]=Math.max(a[i],j[4]*Math.exp(-d/(j[3]*j[3])))}return a}
// schlichter Stoff: Köperbindung im Nahbereich, sehr weiche Falten aus Rauschtextur in Ruhekoordinaten (Attribut ruhe, dm)
const luma=f=>{const c=new T.Color(f);return(c.r*3.1+c.g*5.7+c.b*7.3)%6.28};
export function stoffMat(farbe,mehr={}){const {falten=1,web=1,...x}=mehr;const m=new T.MeshPhysicalMaterial({color:farbe,roughness:.88,...x});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uFa:{value:falten},uWeb:{value:web},seed:{value:luma(farbe)}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 ruhe;attribute float falt;varying vec3 vRuhe;varying float vFalt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRuhe=ruhe;vFalt=falt;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRuhe;varying float vFalt;uniform float uFa,uWeb,seed;')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 rx=dFdx(vRuhe),ry=dFdy(vRuhe),an=abs(cross(rx,ry));vec2 hu,gx,gy;if(an.x>an.z){hu=vRuhe.zy+vec2(3.1,0.);gx=rx.zy;gy=ry.zy;}else{hu=vRuhe.xy;gx=rx.xy;gy=ry.xy;}
    // stetiges Faltenfeld: gewellte Schrägfalten, stärker an Ellenbeuge, Achsel, Schritt, Knie und Saum
    vec2 p=hu,g=vec2(0.);{vec2 w=vec2(sin(p.y*1.3+p.x*.7+seed),sin(p.x*1.7-p.y*.6+seed*1.7));
      vec4 a1=vec4(.9,3.1,.55,1.),a2=vec4(-1.3,2.4,.40,2.3),a3=vec4(.5,5.3,.20,4.1),a4=vec4(2.7,1.9,.22,.6);
      #define FALTE(q) {float ph=dot(p+w*.55,q.xy)+q.w*3.+seed;float sn=sin(ph);g+=q.xy*cos(ph)*(.55+.45*sn)*q.z*.13;}
      FALTE(a1) FALTE(a2) FALTE(a3) FALTE(a4)}
    g*=uFa*(.22+vFalt);
    vec2 dh=vec2(dot(g,gx),dot(g,gy));float px=max(length(gx),length(gy)),wa=uWeb*(1.-smoothstep(.004,.012,px));if(wa>0.){vec2 q=hu*170.;float a=q.x+q.y,b=q.x-q.y;vec2 gw=vec2(cos(a)+.6*cos(b),cos(a)-.6*cos(b))*.07*wa;dh+=vec2(dot(gw,gx),dot(gw,gy));}
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);dh*=length(sx)/max(length(rx),1e-6);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float det=dot(sx,R1)*faceDirection;normal=normalize(abs(det)*normal-sign(det)*(dh.x*R1+dh.y*R2));}`)
  .replace('#include <opaque_fragment>',`{float fl=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*fl*(.35+.25*(1.-diffuseColor.rgb));}
   #include <opaque_fragment>`)};m.customProgramCacheKey=()=>'stoffv5';return m}

// ======================================================================= Figur
const QB=(u,v)=>{const a=u.clone().normalize(),b=v.clone().addScaledVector(a,-v.dot(a)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(a,b,a.clone().cross(b)))},QQ=(rd,rn,wd,wn)=>QB(wd,wn).multiply(QB(rd,rn).invert());
const vek=x=>x.isVector3?x.clone():V(...x),ID=new T.Quaternion();
// Drehanteil um eine Achse (Ruheraum) als Winkel
const drall=(q,a)=>{const d=q.x*a.x+q.y*a.y+q.z*a.z;let w=2*Math.atan2(d,q.w);if(w>Math.PI)w-=2*Math.PI;if(w<-Math.PI)w+=2*Math.PI;return w};
// Lippenschluss: kleine Restspalte zwischen den Lippen schließen (Form- und Mimikverformungen lassen sonst Zähne durchblitzen)
const LIPPEN=(()=>{const B=D.pos,L=D.masken.subarray(D.maskenNamen.indexOf('lips')*N),I=D.masken.subarray(D.maskenNamen.indexOf('inside-mouth')*N),M=6.607,ob=[],un=[],l=[],K=21,xb=i=>(i/(K-1)*2-1)*.262;for(const v of BEWEGT){if(v>=13380)continue;const x=B[v*3],y=B[v*3+1],z=B[v*3+2];if(z<1.30||Math.abs(x)>.30||y<6.2||y>7)continue;const o=I[v]>200?(y>6.60?1:-1):y>M?1:-1;if(L[v]>100&&z>1.42)(o>0?ob:un).push(v);const w=Math.exp(-(((y-M)/.085)**2))*ss(.30,.24,Math.abs(x));if(w>.02)l.push([v,o*w,(x/.262+1)/2*(K-1)])}return{ob,un,l,K,xb}})();
function lippenSchluss(P,s,auf=0){const zu=1-ss(.015,.16,auf);const {ob,un,l,K,xb}=LIPPEN,B=D.pos,g=new Float32Array(K);for(let i=0;i<K;i++){const x=xb(i);let u=1e9,o=-1e9;for(const v of ob)if(Math.abs(B[v*3]-x)<.028)u=Math.min(u,P[v*3+1]);for(const v of un)if(Math.abs(B[v*3]-x)<.028)o=Math.max(o,P[v*3+1]);g[i]=u<1e8&&o>-1e8?(u-o)/s:0}
  const k=g.map((v,i)=>{const m=(g[Math.max(0,i-1)]+2*v+g[Math.min(K-1,i+1)])/4;return m<=0?m+.034*zu:(m-m*ss(.045,.14,m)+.034*ss(.14,.05,m))*zu});for(const [v,w,p] of l){const i=clamp(Math.floor(p),0,K-2),f=clamp(p-i,0,1);P[v*3+1]-=w*.5*s*(k[i]*(1-f)+k[i+1]*f)}let r=0;for(let i=5;i<16;i++)r+=Math.max(0,g[i]-k[i])/11;return r}
// Schulterrhythmus: Schlüsselbein hoch/tief, Schulterblatt hoch/tief (rad)
export const SCH=[.40,.07,.85,.16];
export class Mensch extends T.Group{
  // Optionen wie bisher: haut haar haarfarbe auge frau bauch breit groesse oben unten schuhe sohle aermel hose rock jacke bart kiefer nase wange lippen brille
  // neu: alter (Jahre) · muskel/gewicht 0–1 · herkunft [europa,asien,afrika] · gesicht {Form:Gewicht}|Nummer|Name · koerper {Form:Gewicht} · stil 0–1.5 · brauen 1–12 · wimpern 1–4 · sommersprossen 0–1 · stoppel 0–1 · kleidung:false · frisur:false · fein
  constructor(op={}){super();if(!GESICHTER.has(String(op.gesicht)))op=verbinde(op);const f0=!!op.frau,kind=op.alter===undefined&&op.groesse&&op.groesse<1.45,o=this.o={haut:'hell',haar:'kurz',haarfarbe:'#3a2516',auge:'#6a4526',frau:false,bauch:0,breit:f0?.88:1,groesse:f0?1.68:1.8,oben:'#3f78c4',unten:'#2c3442',schuhe:'#e9e6e0',aermel:'kurz',hose:'lang',kiefer:f0?.8:1,nase:f0?-.4:.3,wange:.3,lippen:f0?1.2:.95,stil:1,alter:kind?Math.max(3,Math.round((op.groesse-.75)*16)):f0?25:29,muskel:f0?.5:.62,stoppel:0,...op};
    o.w=f0;o.gewicht=op.gewicht??.5+.36*Math.min(1.4,o.bauch);o.herkunft=Array.isArray(o.herkunft)?o.herkunft:HERKUNFT[o.haut]||(()=>{const c=new T.Color(o.haut),l=.2126*c.r+.7152*c.g+.0722*c.b;return l>.42?[1,0,0]:l>.2?[.7,.15,.15]:[.1,0,.9]})();o.gesichtsform=gesichtVon(o.gesicht);
    const F=this.form=formBauen(o);this.fak=o.groesse/1.8;this.scale.setScalar(this.fak);
    // Knochen: in Ruhe alle ohne Drehung, Achsen = Figurachsen
    this.k={};const bs=KNOCHEN.map(k=>{const b=new T.Bone();b.name=k.name;this.k[k.name]=b;return b});this.sohle=0;this.ur=F.ur;KNOCHEN.forEach((k,i)=>{const a=F.ur[i],p=k.elter<0?[0,0,0]:F.ur[k.elter];bs[i].position.set(a[0]-p[0],a[1]-p[1],a[2]-p[2]);(k.elter<0?this:bs[k.elter]).add(bs[i])});
    this.skelett=new FigurSkelett(bs,F.ur,this);this._um();this.teile={};this.mitMimik=[];
    // Haut
    const fs=new T.Color(o.haarfarbe);const hm=this.hautMat=hautMatNeu(o.haut,{lippen:o.lippenfarbe,...(o.lippenfarbe?{}:{poren:o.alter<13?.45:1,lippenstaerke:o.alter<13?.55:o.w?.74:.52}),sommer:o.sommersprossen||0,stoppel:o.bart&&o.bart!=='schnauz'&&o.bart!=='kinn'?.8:o.stoppel||(!o.w&&o.alter>=17&&!o.bart?.16:0),stoppelfarbe:'#'+fs.clone().multiplyScalar(.5).getHexString(),alt:clamp((o.alter-30)/55,0,.85),saat:luma(o.auge+'')*97+o.alter+(o.name?o.name.length*7:0)});
    this.P=F.P.slice();const g0=new T.BufferGeometry(),pa=new T.BufferAttribute(F.fein.slice(),3),na=new T.BufferAttribute(F.nor.slice(),3);const setz=g=>{g.setAttribute('position',pa);g.setAttribute('normal',na);g.setAttribute('skinIndex',NETZ.si);g.setAttribute('skinWeight',NETZ.sw);g.setAttribute('ruhe',NETZ.ruhe);g.setAttribute('maskeA',NETZ.maskeA);g.setAttribute('maskeB',NETZ.maskeB)};setz(g0);g0.setIndex(merk('ixk',()=>mitGrob(NETZ.quads,NETZ.von,f=>f<NETZ.kopfFl)));this.gesicht=this.netzTeil('gesicht',g0,hm);
    const g1=new T.BufferGeometry();setz(g1);this._hautGeo=g1;this.teile.haut=this.netzTeil('haut',g1,hm);this.verdecke([]);this.teile.hand_l=this.teile.hand_r=this.teile.haut;
    // Kopfgruppe für Kopfschmuck: alte Maße (Schädelhalbbreite .0775 bei Maßstab 1, Augen auf y=.003, z=.0668)
    const kg=this.kopf=new T.Group(),A=F.auge.l,B=F.auge.r;let hb=0;for(let v=0;v<13380;v++)if(D.pos[v*3+1]>7.55&&F.P[v*3]>hb)hb=F.P[v*3];const ks=hb/.0775,ko=F.ur[KI.kopf],am=[(A.c[1]+B.c[1])/2,(A.c[2]+B.c[2])/2];kg.scale.setScalar(ks);kg.position.set(0,am[0]-.003*ks-ko[1],Math.min(am[1]-.0668*ks,am[1]-.05)-ko[2]);this.k.kopf.add(kg);this.kopfMass=ks;
    let sicht=true;Object.defineProperty(kg,'visible',{get:()=>sicht,set:v=>{sicht=v;this.traverse(m=>{if(m.isMesh&&m.userData.amKopf)m.visible=v})}});this.gesicht.userData.amKopf=true;
    this._augen(o);this._mund();this._karten(o,fs);
    if(o.kleidung!==false)kleiden(this,o);if(o.frisur!==false&&o.haar!=='glatze')this._frisur(o);if(o.bart)this._bart(o);if(o.brille)this._brille(o);
    this._w={};this._blick=null;this._schau=[0,0];this._dreck=true;this._letzte='';this.pose({});this.mimik({});this._gesichtNeu()}
  _um(){T.Group.prototype.updateMatrixWorld.call(this,true)}
  updateMatrixWorld(f){super.updateMatrixWorld(f);if(this._dreck)this._gesichtNeu()}
  // Netz mit dem Figurenskelett verbinden. name -> m.teile[name]. Vorhandenes gleiches Teil wird ersetzt.
  netzTeil(name,geo,mat,{amKopf=false}={}){const s=new T.SkinnedMesh(geo,mat);s.bindMode='detached';s.bind(this.skelett,new T.Matrix4());s.castShadow=s.receiveShadow=true;s.frustumCulled=false;s.name=name;s.onBeforeRender=(r,sz,kam)=>dichteWahl(r,s,kam,this);s.onBeforeShadow=(r,o,kam)=>dichteWahl(r,s,kam,this);s.userData.amKopf=amKopf;if(this.teile[name])this.entferne(name);this.teile[name]=s;this.add(s);return s}
  entferne(name){const s=this.teile[name];if(!s)return;this.remove(s);this.mitMimik=this.mitMimik.filter(e=>e.mesh!==s);delete this.teile[name]}
  // Allgemein: Beiwerk (Paket mit refs/gewichte/versatz) anpassen, Skin-Gewichte übernehmen, bei Mimik mitführen.
  teilAnpassen(name,paket,mat,{fein=0,abstand=0,amKopf=false,mimik=true,schatten=true}={}){const p=typeof paket==='string'?teil(paket):paket,E=paketNetz(p,fein),F=this.form,g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(E.von.length*3),3),nor=new T.BufferAttribute(new Float32Array(E.von.length*3),3);g.setAttribute('position',pos);g.setAttribute('normal',nor);g.setAttribute('uv',E.UV);g.setAttribute('ruhe',E.ruhe);g.setAttribute('skinIndex',E.si);g.setAttribute('skinWeight',E.sw);g.setIndex(E.index);
    const T1=new Float32Array(p.punkte*3),T2=new Float32Array(E.S.n*3),T3=new Float32Array(E.S.n*3);// Versatz mit der örtlichen Körpergröße skalieren (Kinderkopf, breite Köpfe, kleine Füße)
    const mass=[0,1,2].map(c=>{let a=1e9,b=-1e9,A=1e9,B=-1e9;for(let i=0;i<p.refs.length;i++){if(p.gewichte[i]<.01)continue;const v=p.refs[i]*3+c;a=Math.min(a,F.P[v]);b=Math.max(b,F.P[v]);A=Math.min(A,D.pos[v]);B=Math.max(B,D.pos[v])}return B-A>.02?clamp((b-a)/(B-A),F.s*.45,F.s*1.5):F.s}),sk=amKopf?mass:[mass[2],mass[2],mass[2]];
    const rechne=P=>{paketPunkte(p,P,sk,abstand,F.grobN,T1);schablone(E.S,T1,3,T2);normalen(T2,E.S.quads,T3);const a=pos.array,b=nor.array;for(let i=0;i<E.von.length;i++){const v=E.von[i]*3,j=i*3;a[j]=T2[v];a[j+1]=T2[v+1];a[j+2]=T2[v+2];b[j]=T3[v];b[j+1]=T3[v+1];b[j+2]=T3[v+2]}pos.needsUpdate=nor.needsUpdate=true};rechne(this.P);
    const s=this.netzTeil(name,g,mat,{amKopf});s.castShadow=schatten;if(mimik&&E.beweglich)this.mitMimik.push({mesh:s,rechne});return s}
  // Körperflächen unter Kleidung ausblenden: Liste von Funktionen (v = Körperpunkt) -> verdeckt?
  verdecke(fn){const key=fn.map(f=>f.key||f.toString()).join('|');const i=merk('ixh'+key,()=>{const Q=NETZ.grobQuads,zu=new Uint8Array(Q.length/4),pz=new Int8Array(N).fill(-1);const w=v=>pz[v]<0?pz[v]=fn.some(f=>f(v))?1:0:pz[v];for(let f=0;f<zu.length;f++)zu[f]=w(Q[f*4])&w(Q[f*4+1])&w(Q[f*4+2])&w(Q[f*4+3]);return mitGrob(NETZ.quads,NETZ.von,f=>f>=NETZ.kopfFl&&!zu[NETZ.von[f]])});this._hautGeo.setIndex(i);return this}
  _augen(o){this.augen=[];this.lider=[];for(const n of ['l','r']){const A=this.form.auge[n],m=augenMat(o.auge,{iris:lerp(o.w?STIL.iris.frau:STIL.iris.mann,STIL.iris.kind,ss(15,6,o.alter)),pupille:.38,weiss:lerp(.64,1,ss(.03,.30,(c=>c.r*.2126+c.g*.7152+c.b*.0722)(new T.Color(HAUT[o.haut]||o.haut))))}),g=merk('augeG',()=>new T.SphereGeometry(1,48,32)),e=new T.Mesh(g,m);m.userData.auge.uInnen.value=n==='l'?-1:1;const ko=this.form.ur[KI.kopf];e.position.set(A.c[0]-ko[0],A.c[1]-ko[1],A.c[2]-ko[2]);e.scale.setScalar(A.r*.985);e.receiveShadow=true;e.castShadow=false;e.userData.amKopf=true;e.rotation.order='YXZ';this.k.kopf.add(e);this.augen.push(e)}}
  _mund(){mundBauen(this)}
  _karten(o,hf){brauenBauen(this,o);this.brauen=[this.teile.brauen];
    const wn='wimpern'+clamp(Math.round(o.wimpern??1),1,4);this.teilAnpassen('wimpern',wn,karteMat(teil(wn).tex[wn+'.png'],'#0d0806',{staerke:o.alter<13?.75:o.w?1.0:.62,unten:o.w?.40:.22,matt:1}),{amKopf:true,schatten:false});this._lidstrich(o)}
  // Geschlossenes Auge: Wimpernkranz als dunkle, leicht nach unten gebogene Linie auf der Kante des Oberlids, darunter ein weicher Schatten; bei offenem Auge unsichtbar
  _lidstrich(o){const F=this.form,ko=F.ur[KI.kopf],f=new T.Color(o.haarfarbe||'#2a1a10').multiplyScalar(.30).lerp(new T.Color('#0d0806'),.80),kr=(o.w?1.95:1.45)*.01*(o.alter<13?.8:1)*(F.s||1),N=56,zz=i=>{const a=Math.sin(i*127.1+3.7)*43758.5453;return a-Math.floor(a)};for(const n of ['l','r']){const A=F.auge[n],B=F.P,ob=A.ob.slice().sort((a,b)=>B[a*3]-B[b*3]),rand=ob.filter(v=>!ob.some(u=>u!==v&&Math.abs(B[u*3]-B[v*3])<A.r*.10&&B[u*3+1]<B[v*3+1]-1e-6&&B[u*3+2]>A.c[2]));if(rand.length<4)continue;
    const pos=new Float32Array((N+1)*4*3),nor=new Float32Array(pos.length),col=new Float32Array((N+1)*4*4),ix=[];for(let i=0;i<=N;i++){const t=i/N,e=Math.sin(Math.PI*t)**.45;const a=[0,.92*e,.80*e,0];for(let k=0;k<4;k++){const j=i*4+k;nor[j*3+2]=1;col.set([f.r,f.g,f.b,a[k]],j*4);if(i<N&&k<3)ix.push(j,j+1,j+4,j+1,j+5,j+4)}}
    const g=new T.BufferGeometry(),pa=new T.BufferAttribute(pos,3);g.setAttribute('position',pa);g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setAttribute('color',new T.BufferAttribute(col,4));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.renderOrder=3;m.userData.amKopf=true;this.k.kopf.add(m);const aus=n==='l'?Math.sign(A.c[0]):Math.sign(A.c[0]),um=[this.augen.length];
    const rechne=()=>{const P=this.P,mw=l=>{let a=0,s=0;for(const v of l){const q=gauss(P[v*3]-A.c[0],A.r*.4);a+=P[v*3+1]*q;s+=q}return a/s},offen=(mw(A.ob)-mw(A.un))/A.r,ruhe=(A.spalt[0]-A.spalt[1])/A.r,zu=ss(.42,.12,offen/Math.max(.2,ruhe));m.visible=zu>.02;if(!m.visible)return;m.material.opacity=zu;const x0=P[rand[0]*3],x1=P[rand[rand.length-1]*3],L=x1-x0;
      for(let i=0;i<=N;i++){const t=i/N,x=x0+L*t;let y=0,z=0,s=0;for(const v of rand){const q=Math.exp(-(((P[v*3]-x)/(A.r*.13))**2))+1e-9;y+=P[v*3+1]*q;z+=P[v*3+2]*q;s+=q}y/=s;z/=s;const dx=x-A.c[0],dy=y-A.c[1],k=Math.sqrt(Math.max(0,(A.r*1.035)**2-dx*dx-dy*dy))+A.c[2];z=Math.max(z,k)+.004*(F.s||1);const au=aus>0?t:1-t,e=Math.sin(Math.PI*t)**.5,w=kr*(.55+.55*au)*e,h=w*(.55+.9*zz(i));[[0,.45*w,0],[0,.02*w,.001],[aus*w*.35*(au-.35),-.55*w,.002],[aus*w*1.1*(au-.30),-.55*w-h,.004]].forEach((d,q)=>{const j=(i*4+q)*3;pos[j]=x+d[0]-ko[0];pos[j+1]=y+d[1]-ko[1];pos[j+2]=z+d[2]-ko[2]})}pa.needsUpdate=true};this.mitMimik.push({mesh:m,rechne});this.lidstriche=[...(this.lidstriche||[]),m];rechne()}}
  _frisur(o){if(hatStil(o.haar)){frisurBauen(this,o);return}const n=HAARTEILE[o.haar]||o.haar;if(!TEILE.has(n)){frisurBauen(this,{...o,haar:o.frau?'lang':'kurz'});return}const p=teil(n),t=p.tex[p.texturen.find(x=>/diffuse/.test(x))||p.texturen[0]];const mi=merk('hm'+n,()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(t.image,0,0,64,64);const d=g.getImageData(0,0,64,64).data;let s=0,k=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){s+=Math.pow((d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255,2.2);k++}return s/Math.max(1,k)});
    const m=new T.MeshPhysicalMaterial({color:o.haarfarbe,map:t,roughness:.55,specularIntensity:.6,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true});m.onBeforeCompile=s=>{s.uniforms.uMi={value:mi};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMi;').replace('#include <map_fragment>','vec4 ht=texture2D(map,vMapUv);float hl=clamp(dot(ht.rgb,vec3(.3,.59,.11))/max(uMi,.004),.25,2.6);hl=mix(.7,hl,smoothstep(.55,.97,ht.a));diffuseColor.rgb*=.55+.45*hl;diffuseColor.a*=ht.a;')};m.customProgramCacheKey=()=>'haarv3';this.haar=this.teilAnpassen('haar',p,m,{amKopf:true,fein:1})}
  // Bart aus Schalen über der Gesichtshaut: teilt sich Punkte/Normalen mit dem Gesicht, folgt also jeder Mimik. voll | schnauz | kinn | kurz
  _bart(o){if(bartBauen(this,o))return;const art=o.bart===true?'voll':o.bart,S=12,lang={voll:.012,kurz:.005,schnauz:.007,kinn:.014}[art];if(!lang)return;const ix=merk('bartix',()=>{const B=NETZ.maskeB.array,o=[],d=this.gesicht.geometry.index.array.subarray(0,this.gesicht.geometry.index.teil[0]);for(let i=0;i<d.length;i+=3)if(B[d[i]*4]+B[d[i+1]*4]+B[d[i+2]*4]>60)o.push(d[i],d[i+1],d[i+2]);return new T.BufferAttribute(new Uint32Array(o),1)}),g=new T.BufferGeometry();for(const n in this.gesicht.geometry.attributes)g.setAttribute(n,this.gesicht.geometry.attributes[n]);g.setIndex(ix);const f=new T.Color(o.haarfarbe),A={voll:0,kurz:0,schnauz:1,kinn:2}[art];
    for(let i=1;i<=S;i++){const h=i/S,m=new T.MeshPhysicalMaterial({color:f.clone().multiplyScalar(.45+.65*h),roughness:.62,specularIntensity:.5,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uH:{value:h},uL:{value:lang},uArt:{value:A}});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 ruhe;attribute vec4 maskeB;varying vec3 vRu;varying float vB;uniform float uH,uL,uArt;').replace('#include <begin_vertex>',`#include <begin_vertex>
        vRu=ruhe;vB=maskeB.x;if(uArt>.5&&uArt<1.5)vB*=smoothstep(6.60,6.66,ruhe.y)*smoothstep(.40,.34,abs(ruhe.x));if(uArt>1.5)vB*=smoothstep(.36,.24,abs(ruhe.x))*smoothstep(5.95,6.1,ruhe.y);if(ruhe.y>6.6)vB*=smoothstep(.03,-.03,ruhe.y-(6.84-.42*max(0.,abs(ruhe.x)-.07)))*(1.-smoothstep(.30,.36,abs(ruhe.x))*(1.-smoothstep(.40,.46,abs(ruhe.x))));
        float kinn=smoothstep(6.75,6.25,ruhe.y);transformed+=(normal*(1.-.25*uH)+vec3(0.,-.55*uH*(.3+kinn),0.))*uL*uH*smoothstep(.12,.75,vB)*(.6+.55*kinn);`);
        s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRu;varying float vB;uniform float uH;float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
        float str(vec2 q){vec2 i=floor(q),f=fract(q);float b=0.;for(int k=-1;k<2;k++){vec2 c=i+vec2(float(k),0.);float r=hs(c),r2=hs(c+7.7);float d=abs(f.x-float(k)-.5-(r-.5)*.8);b=max(b,(1.-d*1.7)*(.45+.55*r2));}return max(b,.30);}`).replace('#include <color_fragment>',`vec3 an=abs(cross(dFdx(vRu),dFdy(vRu)));vec2 q=an.x>an.z?vRu.zy:vRu.xy;q.x+=sin(q.y*7.+q.x*3.)*.03+sin(q.y*19.)*.008;float d=max(str(q*vec2(78.,9.)),str(q*vec2(61.,13.)+31.));if(d<uH*.86+.08||vB<.12+.22*hs(floor(q*vec2(70.,20.))))discard;diffuseColor.rgb*=.75+.5*hs(floor(q*vec2(78.,3.)));`)};m.customProgramCacheKey=()=>'bart2';const n='bart'+i,b=this.netzTeil(n,g,m,{amKopf:true});b.castShadow=false;if(i===S){this.teile.bart=b}}}
  _brille(o){const m=new T.MeshPhysicalMaterial({color:o.brille===true?'#1c1c1c':o.brille,roughness:.3,metalness:.2,clearcoat:.6}),g=new T.Group(),k=1/this.kopfMass,A=this.form.auge.l,P=this.form.P,kg=this.kopf.position,ko=this.ur[KI.kopf],L=v=>[(P[v*3]-ko[0]-kg.x)*k,(P[v*3+1]-ko[1]-kg.y)*k,(P[v*3+2]-ko[2]-kg.z)*k],x=A.c[0]*k+.0012,yo=-.0035,RX=.0225,RY=.0185;const M=(q)=>{const s=new T.Mesh(q,m);s.castShadow=true;s.userData.amKopf=true;g.add(s);return s};
    // Fassung vor Wangen, Brauen und Wimpern halten, Bügel am Kopf entlang zum Ohr
    let zv=.0668+A.r*k+.012,ohr=.074,nase=.075;for(let v=0;v<13380;v++){if(kopfGew[v]<.5||D.pos[v*3]<0)continue;const [X,Y,Z]=L(v);if(Z>.03&&Math.abs(Math.hypot((X-x)/RX,(Y-yo)/RY)-1)<.22)zv=Math.max(zv,Z+.0035+Math.abs(X-x)*.10);if(Math.abs(Y-.004)<.012&&Math.abs(Z+.005)<.02&&D.masken[D.maskenNamen.indexOf('ears')*N+v]<40)ohr=Math.max(ohr,X);if(X<.004&&Math.abs(Y-.003)<.006)nase=Math.max(nase,Z)}
    for(const s of [1,-1]){const pts=[];for(let i=0;i<64;i++){const a=i/64*Math.PI*2,c=Math.cos(a),q=Math.sin(a),e=2.6,p=V(Math.sign(c)*Math.abs(c)**(2/e)*RX,Math.sign(q)*Math.abs(q)**(2/e)*RY,0);p.z=-Math.max(0,p.x)*.14;p.x*=s;pts.push(p)}const t=M(new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),96,.00145,8,true));t.position.set(x*s,yo,zv);const sh=new T.Shape(pts.map(p=>new T.Vector2(p.x,p.y)));const gl=new T.Mesh(new T.ShapeGeometry(sh,32),new T.MeshPhysicalMaterial({color:'#fff',roughness:.03,transparent:true,opacity:.07,clearcoat:1,depthWrite:false}));gl.position.copy(t.position);gl.userData.amKopf=true;g.add(gl);
      M(new T.TubeGeometry(new T.CatmullRomCurve3([V((x+RX)*s,yo+.006,zv-.003),V((x+RX+.0035)*s,yo+.007,zv-.007),V((ohr+.0035)*s,yo+.007,.040),V((ohr+.0045)*s,yo+.006,.0),V((ohr+.003)*s,-.002,-.018),V((ohr+.001)*s,-.022,-.030)]),40,.0013,6))}
    M(new T.TubeGeometry(new T.CatmullRomCurve3([V(-(x-RX),yo+.004,zv),V(0,yo+.0085,Math.max(zv+.002,nase+.002)),V(x-RX,yo+.004,zv)]),16,.0014,6));this.kopf.add(g);this.brille=g}

  // ------------------------------------------------------------------ Mimik
  // Alle 52 Regler (Namen wie ARKit, siehe MIMIKNAMEN). Setzt den kompletten Gesichtsausdruck; nicht genannte = 0. Kurzform ohne Left/Right wirkt beidseitig: regler({mouthSmile:.6})
  regler(w={},{dazu=false}={}){if(!dazu)this._w={};for(const k in w){if(MZ[k]!==undefined)this._w[k]=(dazu?this._w[k]||0:0)+w[k];else if(MZ[k+'Left']!==undefined)for(const s of ['Left','Right'])this._w[k+s]=(dazu?this._w[k+s]||0:0)+w[k];else throw new Error('Unbekannter Mimik-Regler: '+k)}this._dreck=true;return this}
  // Alte, einfache Mimik; zusätzlich: preset (Name aus MIMIK oder Reglersatz), staerke, regler:{...} (wird aufaddiert)
  mimik({offen=0,laecheln=.15,lid=1,braue=0,zorn=0,blick,preset,staerke=1,regler}={}){const w={},p=(k,v)=>{if(v)w[k]=(w[k]||0)+v};const b2=(k,v)=>{p(k+'Left',v);p(k+'Right',v)};
    p('jawOpen',offen*.72);b2('mouthLowerDown',offen*.18);b2('mouthUpperUp',offen*(.22+.35*Math.max(0,laecheln)));
    if(laecheln>0){b2('mouthSmile',laecheln*.85);b2('cheekSquint',laecheln*laecheln*.55);b2('mouthDimple',laecheln*.18);b2('eyeSquint',laecheln*laecheln*.35)}else{b2('mouthFrown',-laecheln*.9);p('mouthShrugLower',-laecheln*.35);b2('mouthStretch',-laecheln*.12)}
    if(lid<1)b2('eyeBlink',1-Math.max(0,lid));else b2('eyeWide',Math.min(1.4,(lid-1)/.35)*.8);
    if(braue>0){p('browInnerUp',braue*.75);b2('browOuterUp',braue*.75)}else b2('browDown',-braue*.7);
    if(zorn>0){b2('browDown',zorn*.95);b2('noseSneer',zorn*.35);b2('eyeSquint',zorn*.45);b2('mouthPress',zorn*.3*(1-offen))}else{p('browInnerUp',-zorn*.9);b2('browOuterUp',zorn*.25);b2('mouthFrown',-zorn*.15)}
    const add=(q,s)=>{for(const k in q){if(MZ[k]!==undefined)p(k,q[k]*s);else b2(k,q[k]*s)}};if(preset){const q=typeof preset==='string'?MIMIK.get(preset):preset;if(!q)throw new Error('Unbekannte Mimik: '+preset);add(q,staerke)}if(regler)add(regler,1);
    this._blick=blick||null;return this.regler(w)}
  blinzeln(t,saat=0){const p=(t+saat*1.37)%3.4;if(p>.24)return 1;return p<.08?1-ss(0,.08,p):p<.11?0:ss(.11,.24,p)}
  // Gesicht neu rechnen (läuft automatisch vor dem Zeichnen)
  _gesichtNeu(){this._dreck=false;const F=this.form,w={...this._w};const bl=this._blick||this._schau,bx=clamp(bl[0],-.75,.75),by=clamp(bl[1],-.55,.55);
    // Lider folgen dem Blick
    for(const [s,n,z] of [['Left','l',1],['Right','r',-1]]){const add=(k,v)=>{if(v>0)w[k+s]=(w[k+s]||0)+v};const zu=clamp(w['eyeBlink'+s]||0,0,1);add('eyeLookUp',by/.5*(1-zu));add('eyeLookDown',-by/.5*(1-zu)*.9);add('eyeLookOut',bx*z/.7*.6);add('eyeLookIn',-bx*z/.7*.6)}
    if(w.mouthClose)w.mouthClose=Math.min(w.mouthClose,w.jawOpen||0);
    for(const q of ['Left','Right'])if(w['eyeBlink'+q]&&w['eyeSquint'+q])w['eyeSquint'+q]*=1-clamp(w['eyeBlink'+q],0,1);
    const key=JSON.stringify(w)+bx+by;if(key===this._letzte)return;this._letzte=key;const P=this.P,B=F.P,ki=ss(15,9,this.o.alter),kd=k=>!ki?1:/noseSn/.test(k)?1-.60*ki:/cheekSq/.test(k)?1-.55*ki:/Smile|UpperUp|Dimple/.test(k)?1-.40*ki:1,eig=this._eig??=(()=>{const q=(this.o.person??this.o.alter)*1.7+1,a=Math.sin(q*12.9898)*.045,b=Math.sin(q*78.233)*.045;return[a+b,a-b]})();/* eig: Stärke je Mensch, leicht ungleich links/rechts *//* Kindergesicht: Lachmuskeln schwächer, sonst Wulst über dem Mundwinkel */for(let i=0;i<BEWEGT.length;i++){const v=BEWEGT[i]*3;P[v]=B[v];P[v+1]=B[v+1];P[v+2]=B[v+2]}
    for(const k in w){let g=w[k];if(!g)continue;if(k==='eyeBlinkLeft')g=clamp(g,0,1)*F.auge.l.blinz;else if(k==='eyeBlinkRight')g=clamp(g,0,1)*F.auge.r.blinz;else if(k==='eyeWideLeft'||k==='eyeWideRight')g*=STIL.weit;else if(/^(mouthSmile|cheekSq|browOuter|mouthDimple)/.test(k))g*=1+(k.endsWith('Left')?eig[0]:eig[1]);addiere(P,MZ[k],g*F.s*kd(k))}
    this._mundU.value=ss(.02,.42,lippenSchluss(P,F.s,(w.jawOpen||0)*(1-(w.mouthClose||0))+.5*((w.mouthUpperUpLeft||0)+(w.mouthLowerDownLeft||0))*.6+(w.mouthFunnel||0)*.2));this.zaehne.visible=this.zunge.visible=this._mundU.value>.001&&this.kopf.visible;
    // Lider nie in den Augapfel drücken
    const raus=(A,l,c,r)=>{for(let i=0;i<l.length;i++){const v=l[i]*3,x=A[v]-c[0],y=A[v+1]-c[1],z=A[v+2]-c[2],d=Math.hypot(x,y,z);if(d<r&&d>r*.5){const f=r/d;A[v]=c[0]+x*f;A[v+1]=c[1]+y*f;A[v+2]=c[2]+z*f}}};for(const n of ['l','r'])raus(P,F.nahAuge[n][0],F.auge[n].c,F.auge[n].r*1.02);
    const g=this.gesicht.geometry,pa=g.attributes.position,na=g.attributes.normal,p=pa.array,no=na.array,{ab,idx,gew,quads,dyn,dynF,dynN}=NETZ;
    for(let u=0;u<dyn.length;u++){const i=dyn[u];let x=0,y=0,z=0;for(let q=ab[i],e=ab[i+1];q<e;q++){const v=idx[q]*3,h=gew[q];x+=P[v]*h;y+=P[v+1]*h;z+=P[v+2]*h}const o=i*3;p[o]=x;p[o+1]=y;p[o+2]=z}
    for(const n of ['l','r'])raus(p,F.nahAuge[n][1],F.auge[n].c,F.auge[n].r*1.012);
    for(let u=0;u<dynN.length;u++){const v=dynN[u]*3;no[v]=no[v+1]=no[v+2]=0}const mk=merk('dynMk',()=>{const m=new Uint8Array(NETZ.n);for(const v of dynN)m[v]=1;return m});
    for(let u=0;u<dynF.length;u++){const i=dynF[u]*4,a0=quads[i],b0=quads[i+1],c0=quads[i+2],d0=quads[i+3],a=a0*3,b=b0*3,c=c0*3,d=d0*3,ux=p[c]-p[a],uy=p[c+1]-p[a+1],uz=p[c+2]-p[a+2],vx=p[d]-p[b],vy=p[d+1]-p[b+1],vz=p[d+2]-p[b+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;if(mk[a0]){no[a]+=x;no[a+1]+=y;no[a+2]+=z}if(mk[b0]){no[b]+=x;no[b+1]+=y;no[b+2]+=z}if(mk[c0]){no[c]+=x;no[c+1]+=y;no[c+2]+=z}if(mk[d0]){no[d]+=x;no[d+1]+=y;no[d+2]+=z}}
    for(let u=0;u<dynN.length;u++){const v=dynN[u]*3,l=Math.hypot(no[v],no[v+1],no[v+2])||1;no[v]/=l;no[v+1]/=l;no[v+2]/=l}
    for(const a of [pa,na]){if(this._war)a.addUpdateRange(0,NETZ.kopfPkt*3);a.needsUpdate=true}this._war=true;
    for(const m of this.mitMimik)m.rechne(P);
    // Augen: Drehung, Lidkanten für die Schattierung
    ['l','r'].forEach((n,i)=>{const A=F.auge[n],e=this.augen[i],U=e.material.userData.auge,mw=l=>{let a=0,s=0;for(const v of l){const q=gauss(P[v*3]-A.c[0],A.r*.4);a+=P[v*3+1]*q;s+=q}return a/s};e.rotation.set(-by,bx,0);e.updateMatrix();U.uDreh.value.setFromMatrix4(new T.Matrix4().makeRotationFromEuler(e.rotation));U.uLid.value.set((mw(A.ob)-A.c[1])/A.r,(mw(A.un)-A.c[1])/A.r);e.updateMatrixWorld(true)});
    // Mimikfalten
    const jung=lerp(.18,1,ss(9,58,this.o.alter)),kf=ss(12,17,this.o.alter),wf=lerp(.35,1,kf),W=k=>(w[k]||0)*jung,U=this.hautMat.userData.haut.uFalten.value;['Left','Right'].forEach((s,i)=>U[i].set(clamp(W('browInnerUp')*.8+W('browOuterUp'+s)*.7-W('browDown'+s)*.5,0,1.2),clamp(W('browDown'+s)*1.1+W('noseSneer'+s)*.5-W('browOuterUp'+s)*.3,0,1.2),clamp(W('mouthSmile'+s)*.35+W('cheekSquint'+s)*.7+W('eyeSquint'+s)*.4+W('noseSneer'+s)*.3,0,1.1)*kf,wf*clamp(W('mouthSmile'+s)*.75+W('noseSneer'+s)*.7+W('mouthUpperUp'+s)*.4+W('mouthStretch'+s)*.3,0,1.1)))}

  // ------------------------------------------------------------------ Körper
  _welt(b,q){const p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.copy(p.invert().multiply(q));b.updateMatrixWorld(true)}
  _r(n){return V(...this.ur[KI[n]])}
  // Zwei-Knochen-IK; pol = Richtung, in die Ellbogen/Knie zeigen. Beugeebene aus der Ruhehaltung, damit das Gelenk als Scharnier arbeitet
  _glied(a,b,c,ziel,pol){const A=this.k[a],B=this.k[b],r1=this._r(b).sub(this._r(a)),r2=this._r(c).sub(this._r(b)),sk=this.scale.x*(this.parent?this.parent.getWorldScale(V()).x:1)||1,l1=r1.length()*sk,l2=r2.length()*sk,o=A.getWorldPosition(V()),z=ziel.clone().sub(o);let d=Math.min(z.length(),(l1+l2)*.9985);d=Math.max(d,Math.abs(l1-l2)+.02);z.normalize();let p=pol.clone().addScaledVector(z,-pol.dot(z));if(p.lengthSq()<1e-8)p.set(0,0,-1).addScaledVector(z,z.z);p.normalize();const co=(l1*l1+d*d-l2*l2)/(2*l1*d),s=Math.sqrt(Math.max(0,1-co*co)),m=o.clone().addScaledVector(z,l1*co).addScaledVector(p,l1*s),e=o.clone().addScaledVector(z,d),n0=r1.clone().cross(r2).normalize(),n1=p.clone().cross(z).normalize();
    this._welt(A,QQ(r1,n0,m.clone().sub(o),n1));this._welt(B,QQ(r2,n0,e.clone().sub(m),n1));return{m,e,o}}
  _drallVerteilen(a,kind,i0){const r=this._r(kind).sub(this._r(a)).normalize(),t=drall(this.k[a].quaternion,r);for(let i=0;i<3;i++)this.k[a[0]+a[1]+i+a.slice(2)].quaternion.setFromAxisAngle(r,-t*[.85,.45,.0][i])}
  // Hand an Weltpunkt (Handgelenk); ellbogen = Richtung (Welt); finger/flaeche = Weltrichtungen für Finger und Handfläche
  hand(n,ziel,{ellbogen,finger,flaeche,schulter=1}={}){const s=n==='l'?1:-1,q=this.getWorldQuaternion(new T.Quaternion());ziel=vek(ziel);const pol=ellbogen?vek(ellbogen):V(.35*s,-.35,-1).applyQuaternion(q),oa='oa_'+n,ua='ua_'+n,ha='ha_'+n,sb=this.k['sb_'+n],sg=this.k['sg_'+n],atem=this._atem||0;
    sb.quaternion.setFromEuler(new T.Euler(0,0,s*.02*atem));sg.quaternion.identity();sb.updateMatrixWorld(true);
    if(schulter){const g=this._glied(oa,ua,ha,ziel,pol),qb=this.k.brust.getWorldQuaternion(new T.Quaternion()).invert(),d=g.m.sub(g.o).applyQuaternion(qb).normalize(),h=Math.asin(clamp(d.y,-1,1)),hoch=ss(-.75,1.45,h),tief=ss(-.95,-1.45,h),vor=clamp(d.z,-.6,1)*.22;sb.quaternion.setFromEuler(new T.Euler(0,-s*vor*schulter,s*((SCH[0]*hoch-SCH[1]*tief)*schulter+.02*atem),'ZYX'));sg.quaternion.setFromEuler(new T.Euler(0,-s*vor*.8*schulter,s*(SCH[2]*hoch-SCH[3]*tief)*schulter,'ZYX'));sb.updateMatrixWorld(true)}
    // außer Reichweite: Schlüsselbein geht bis .35 rad mit, danach einmal je Figur und Hand melden
    const sk=this.scale.x*(this.parent?this.parent.getWorldScale(V()).x:1)||1,arm=(this._r(ua).distanceTo(this._r(oa))+this._r(ha).distanceTo(this._r(ua)))*sk,rest=()=>this.k[oa].getWorldPosition(V()).distanceTo(ziel)-arm;let fehlt=rest();
    if(schulter&&fehlt>0){const qb=this.k.brust.getWorldQuaternion(new T.Quaternion()).invert(),zu=ziel.clone().sub(this.k[sb.name].getWorldPosition(V())).applyQuaternion(qb).normalize(),wo=this._r(oa).sub(this._r(sb.name)).applyQuaternion(sb.quaternion).normalize(),ax=wo.clone().cross(zu);if(ax.lengthSq()>1e-6){sb.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(ax.normalize(),Math.min(.35,wo.angleTo(zu),fehlt/sk/.14)));sb.updateMatrixWorld(true);fehlt=rest()}}
    if(fehlt>.03*sk&&!(this._gemeldet??={})[n]){this._gemeldet[n]=1;console.warn(`Mensch.hand('${n}'): Ziel ${ziel.toArray().map(x=>x.toFixed(2))} liegt ${(fehlt*100).toFixed(0)} cm außer Reichweite`)}
    this._glied(oa,ua,ha,ziel,pol);this._drallVerteilen(oa,ua);
    const H=this.form.hand[n],b=this.k[ha];if(finger){this._welt(b,QQ(H.f,H.p,vek(finger),flaeche?vek(flaeche):V(0,-1,0)))}else b.quaternion.identity();
    const r2=this._r(ha).sub(this._r(ua)).normalize(),t=drall(b.quaternion,r2);for(let i=0;i<3;i++)this.k['ua'+i+'_'+n].quaternion.setFromAxisAngle(r2,t*[.06,.50,.90][i]);this.k[ua].updateMatrixWorld(true);return this}
  // Fuß: ziel = Punkt unter dem Knöchel auf Sohlenhöhe. spitze >0 = Ferse hoch (Zehen rollen ab), <0 = Zehen hoch
  fuss(n,ziel,{knie,spitze=0,drehung=.14,abrollen}={}){const q=this.getWorldQuaternion(new T.Quaternion()),s=n==='l'?1:-1,kn=this._r('fu_'+n),hz=(kn.y+this.sohle);ziel=vek(ziel);const fk=this.scale.y;let v=V(0,hz,0);const e=new T.Quaternion().setFromEuler(new T.Euler(spitze,drehung*s,0,'YXZ'));
    if(abrollen){const pz=abrollen==='ferse'?-.052:this._r('ze_'+n).z-kn.z,yq=new T.Quaternion().setFromEuler(new T.Euler(0,drehung*s,0)),D=V(0,0,pz).applyQuaternion(yq);v=D.clone().add(V(0,hz,-pz).applyQuaternion(e))}
    ziel.add(v.multiplyScalar(fk).applyQuaternion(q));this._glied('os_'+n,'us_'+n,'fu_'+n,ziel,knie?vek(knie):V(.12*s,.1,1).applyQuaternion(q));this._drallVerteilen('os_'+n,'us_'+n);this._welt(this.k['fu_'+n],q.clone().multiply(e));this.k['ze_'+n].quaternion.setFromEuler(new T.Euler(spitze>0?-spitze*.92:0,0,0));this.k['ze_'+n].updateMatrixWorld(true);return this}
  // Finger krümmen: 0 flach … 1 Faust; je Finger: {zei,mit,rin,kle,dau}, spreiz −1 zu … 1 weit gespreizt
  finger(n,wert=.2,je={}){const H=this.form.hand[n],s=n==='l'?1:-1,sp=je.spreiz??0,Hv=(a,b,c)=>H.f.clone().multiplyScalar(a).addScaledVector(H.p,b).addScaledVector(H.d,c).normalize();
    FING.forEach((f,j)=>{const w=je[f]??wert,g=[1,2,3].map(i=>this._r(f+i+'_'+n));const d1=g[1].clone().sub(g[0]).normalize(),d2=g[2].clone().sub(g[1]).normalize();const wi=d=>Math.atan2(d.dot(H.p),d.dot(H.f)),r=[wi(d1),wi(d2)-wi(d1),.10],so=[w*1.42,w*1.72,w*1.05],ax=H.f.clone().cross(H.p).normalize();const seit=d=>Math.atan2(d.dot(H.d),d.dot(H.f)),fw=ss(.25,.9,w),zs=lerp([.13,.02,-.07,-.17][j]*(1+sp*1.3),[.07,-.02,-.12,-.24][j],fw),pn=H.d.clone().cross(H.f).normalize(),dreh=(ax,a)=>new T.Quaternion().setFromAxisAngle(ax,a);
      // Krümmebene je Finger: seitlich ausrichten, krümmen, Ebene kippen (Faust: Fingerspitzen laufen zum Daumenballen)
      let vor=new T.Quaternion(),su=0;for(let i=1;i<4;i++){su+=so[i-1]-r[i-1];const ganz=dreh(pn,-zs).multiply(dreh(ax,su)).multiply(dreh(pn,seit(i===1?d1:d2)));this.k[f+i+'_'+n].quaternion.copy(vor.clone().invert().multiply(ganz));vor=ganz}});
    const w=clamp(je.dau??wert,-.3,1.1),g=[1,2,3].map(i=>this._r('dau'+i+'_'+n)),L=(a,b)=>Hv(lerp(a[0],b[0],w),lerp(a[1],b[1],w),lerp(a[2],b[2],w)),Z=[L([.66,.26,.70],[.60,.66,.36]),L([.82,.22,.52],[.74,.50,-.28]),L([.90,.20,.38],[.46,.16,-.86])],r0=[g[1].clone().sub(g[0]).normalize(),g[2].clone().sub(g[1]).normalize()];r0[2]=r0[1];let vor=new T.Quaternion();
    for(let i=0;i<3;i++){const ganz=new T.Quaternion().setFromUnitVectors(r0[i],Z[i]);this.k['dau'+(i+1)+'_'+n].quaternion.copy(vor.clone().invert().multiply(ganz));vor=ganz}this.k['ha_'+n].updateMatrixWorld(true);return this}
  // Blick zum Ziel: Hals und Kopf drehen anteilig, der Rest über die Augen
  schau(ziel,anteil=.8){ziel=vek(ziel);const A=this.form.auge,au=V(0,(A.l.c[1]+A.r.c[1])/2,A.l.c[2]),h=this.k.hals,qi=this.k.brust.getWorldQuaternion(new T.Quaternion()).invert(),p=this.k.kopf.localToWorld(au.clone().sub(this._r('kopf'))),d=ziel.clone().sub(p).applyQuaternion(qi).normalize(),Y=Math.atan2(d.x,d.z),X=-Math.asin(clamp(d.y,-1,1)),y=clamp(Y,-1.15,1.15)*anteil,x=clamp(X,-.8,.8)*anteil;h.rotation.set(x*.22,y*.24,0,'YXZ');this.k.hals2.rotation.set(x*.23,y*.26,0,'YXZ');this.k.kopf.rotation.set(x*.55,y*.5,-y*.04,'YXZ');h.updateMatrixWorld(true);
    const e=ziel.clone().sub(this.k.kopf.localToWorld(au.clone().sub(this._r('kopf')))).applyQuaternion(this.k.kopf.getWorldQuaternion(new T.Quaternion()).invert()).normalize();this._schau=[clamp(Math.atan2(e.x,e.z),-.6,.6),clamp(Math.asin(clamp(e.y,-1,1)),-.42,.42)];this._dreck=true;return this}
  // Grundhaltung. beugen/drehen/neigen = Oberkörper; tief = Hüfte senken; becken [x,y,z] = Beckendrehung (Oberkörper gleicht aus); versatz [x,y,z]
  // Blick weich von Ziel zu Ziel, reine Funktion von t: schauFolge(t,[[0,zielA,.8],[1.2,zielB,.75,.3]]) – [Beginn, Ziel, Anteil, Dauer der Drehung]. Die Augen gehen voraus, der Kopf folgt.
  schauFolge(t,folge,dauer=.28){let i=0;while(i+1<folge.length&&t>=folge[i+1][0])i++;const [t0,z,a=.8,d=dauer]=folge[i];if(!i||t>=t0+d)return this.schau(z,a);const ks=['hals','hals2','kopf'];this.schauFolge(t0-1e-6,folge.slice(0,i),dauer);const q=ks.map(k=>this.k[k].quaternion.clone()),bl=this._schau.slice();this.schau(z,a);const x=(t-t0)/d,u=x*x*(3-2*x),y=clamp(x/.45,0,1),e=y*y*(3-2*y);ks.forEach((k,n)=>{const b=this.k[k].quaternion.clone();this.k[k].quaternion.copy(q[n]).slerp(b,u)});this.k.hals.updateMatrixWorld(true);
    const A=this.form.auge,au=V(0,(A.l.c[1]+A.r.c[1])/2,A.l.c[2]),r=vek(z).clone().sub(this.k.kopf.localToWorld(au.sub(this._r('kopf')))).applyQuaternion(this.k.kopf.getWorldQuaternion(new T.Quaternion()).invert()).normalize(),n=[clamp(Math.atan2(r.x,r.z),-.6,.6),clamp(Math.asin(clamp(r.y,-1,1)),-.42,.42)];this._schau=n.map((v,k)=>bl[k]+(v-bl[k])*e);this._dreck=true;return this}
  pose({beugen=0,drehen=0,neigen=0,tief=0,atem=0,kopf=[0,0,0],becken=[0,0,0],versatz=[0,0,0]}={}){for(const b of this.skelett.bones){b.quaternion.identity()}this._atem=atem;this._schau=[0,0];const h=this.k.huefte,u=this.ur[KI.huefte];h.position.set(u[0]+versatz[0],u[1]+this.sohle-tief+versatz[1],u[2]-Math.sin(Math.max(0,beugen))*.09+versatz[2]);const [bx,by,bz]=becken;
    h.rotation.set(beugen*.35+bx,drehen*.2+by,neigen*.3+bz);const w={bauch:.18,bauch2:.17,brust1:.15,brust:.15};for(const n in w)this.k[n].rotation.set(beugen*w[n]*1-bx*.25-(n==='brust1'?atem*.012:0),drehen*w[n]*1.23-by*.25,neigen*w[n]*1.08-bz*.25);this.k.hals.rotation.set(atem*.008-beugen*.12,0,0);this.k.kopf.rotation.set(...kopf);
    for(const [n,s] of [['l',1],['r',-1]])this.k['sb_'+n].rotation.set(0,0,s*.02*atem);this._um0();return this}
  _um0(){T.Group.prototype.updateMatrixWorld.call(this,true)}
  _p(x,y,z){return this.localToWorld(V(x,y,z))}
  // entspannt hängender Arm: Handgelenk aus Schulterhöhe und Armlänge. vor = Pendelwinkel, ab = seitlicher Abstand
  _haengen(n,{vor=0,ab=.115,beuge=.05}={}){const s=n==='l'?1:-1,S=this.k['oa_'+n].getWorldPosition(V());this.worldToLocal(S);const L=this._r('oa_'+n).distanceTo(this._r('ua_'+n))+this._r('ua_'+n).distanceTo(this._r('ha_'+n)),l=L*(1-beuge);this.hand(n,this._p(S.x+s*l*ab,S.y-l*Math.cos(vor)*Math.sqrt(1-ab*ab),S.z+l*Math.sin(vor)));return this}
  stehen(t=0,op={}){const a=Math.sin(t*1.9),g=Math.sin(t*.52+.6),k=(op.tief||0)>.02?0:1;this.pose({atem:a,versatz:[.018*g*k,-.004*Math.abs(g)*k,0],becken:[0,.02*g*k,.022*g*k],neigen:.012*Math.sin(t*.7),kopf:[.012*Math.sin(t*.9),.02*Math.sin(t*.43),-.02*g],tief:.008,...op});for(const [n,s] of [['l',1],['r',-1]]){this.fuss(n,this._p(.108*s,0,s*.012));this._haengen(n,{vor:.10+.012*Math.sin(t*.8+s),ab:.12,beuge:.035});this.finger(n,.26,{zei:.18,kle:.32,dau:.3})}return this}
  // Gehen: phase in Doppelschritten (1 = Doppelschritt). Position selbst verschieben: 1 Phase = laenge*2 m
  // Weg in m nach ph Phasen, bei dem kein Fuß rutscht: m.gehen(ph,op); m.position.z = m.gehWeg(ph,op). gehPhase: Umkehrung (Weg -> Phase)
  gehWeg(ph,{laenge=.62}={}){return ph*laenge/.6*this.scale.x}
  gehPhase(weg,{laenge=.62}={}){return weg*.6/laenge/this.scale.x}
  gehen(ph,{laenge=.62,rennen=0,beugen=.04}={}){const c=Math.PI*2*ph,R=rennen,st=.6-R*.24,L=laenge;const hoch=Math.cos(c*2-.5);
    this.pose({beugen:beugen+R*.22,drehen:-.17*Math.cos(c)*(1+R*.4),tief:.030+.013*hoch+R*(.045-.03*hoch),becken:[.02+R*.08,.13*Math.cos(c),.045*Math.sin(c)],versatz:[.018*Math.sin(c)*(1-R*.6),0,0],kopf:[.012*hoch-R*.12,.05*Math.cos(c),-.01*Math.sin(c)]});
    for(const [n,s,o] of [['l',1,0],['r',-1,.5]]){const p=((ph+o)%1+1)%1,bx=.082*s*(1-R*.35);const weg=q=>lerp(.5,-.5,q/st)*L*(st/.6),ende=.62+R*.25;let z,sp,op={drehung:.09};
      if(p<st){z=weg(p);const u=p/st;if(u<.16&&!(R>.5)){sp=-.34*(1-ss(0,.16,u));this.fuss(n,this._p(bx,0,z),{spitze:sp,abrollen:'ferse',...op})}else{sp=ende*Math.pow(clamp((u-.58)/.42,0,1),1.6);this.fuss(n,this._p(bx,0,z),{spitze:sp,abrollen:'ballen',...op})}}
      else{const u=(p-st)/(1-st),e=u*u*(3-2*u);// Übergänge ohne Sprung: beim Abdrücken steht der Knöchel über dem Ballen, beim Aufsetzen über der Ferse
        const hz=this._r('fu_'+n).y+this.sohle,ab=(pz,w)=>[hz*(Math.cos(w)-1)+pz*Math.sin(w),pz*(1-Math.cos(w))+hz*Math.sin(w)],spE=-.34*(1-ss(.35,.55,R)),A=ab(this._r('ze_'+n).z-this._r('fu_'+n).z,ende),B=ab(-.052,spE),ka=1-ss(0,.62,u),kb=ss(.55,1,u);z=lerp(weg(st),weg(0),e)+A[1]*ka+B[1]*kb;const y=Math.pow(Math.sin(Math.PI*u),1.25)*(.050+R*.20)+A[0]*ka+B[0]*kb;sp=lerp(ende,spE,ss(0,.85,u));this.fuss(n,this._p(bx,y,z),{spitze:sp,...op})}
      const sw=-Math.cos(c+(s>0?0:Math.PI));if(R<.5)this._haengen(n,{vor:.08+.40*sw+R*.3,ab:.13,beuge:.055+.055*Math.max(0,sw)+R*.35});else{this.hand(n,this._p((.23-.06*Math.max(0,sw))*s,1.12+.13*sw,.10+.30*sw),{ellbogen:V(.25*s,-.3,-1).applyQuaternion(this.getWorldQuaternion(new T.Quaternion()))})}this.finger(n,.34+R*.45,{dau:.4+R*.4})}return this}
  sitzen(t=0,hoehe=.45,op={}){const a=Math.sin(t*1.9),hg=this._r('os_l').y+this.sohle,hs=hoehe/this.scale.y;this.pose({atem:a,tief:hg-hs-.105,becken:[-.10,0,0],kopf:[.012*Math.sin(t*.9),.02*Math.sin(t*.43),0],...op});for(const [n,s] of [['l',1],['r',-1]]){this.fuss(n,this._p(.13*s,0,.42));this.hand(n,this._p(.125*s,hs+.165,.33),{finger:V(-.25*s,-.25,1).applyQuaternion(this.getWorldQuaternion(new T.Quaternion())),flaeche:[0,-1,0]});this.finger(n,.2)}return this}
  // Punkt an Knochen hängen (z. B. Gegenstand in Hand): gibt Knochen zurück
  griff(n){return this.k['ha_'+n]}
  // Punkt vor der Handfläche: a entlang der Finger, b von der Handfläche weg, c zur Daumenseite
  handpunkt(n,a=.08,b=.03,c=0){const H=this.form.hand[n];return this.k['ha_'+n].localToWorld(H.f.clone().multiplyScalar(a).addScaledVector(H.p,b).addScaledVector(H.d,c))}
}
// ======================================================================= Mimik-Presets: MIMIK.set('name',{regler:wert}) – Kurzform ohne Left/Right wirkt beidseitig
export const MIMIK=new Map(Object.entries({
  neutral:{},freude:{mouthSmile:.85,cheekSquint:.6,mouthDimple:.2,eyeSquint:.2,browOuterUp:.15},lachen:{mouthSmile:1,cheekSquint:.8,jawOpen:.32,mouthUpperUp:.62,mouthLowerDown:.12,eyeSquint:.35,browInnerUp:.2},trauer:{mouthFrown:.75,browInnerUp:.95,mouthShrugLower:.4,eyeSquint:.15,browDown:.15},wut:{browDown:1,noseSneer:.6,eyeSquint:.45,mouthPress:.5,mouthFrown:.35,jawForward:.2},
  angst:{browInnerUp:1,browOuterUp:.35,eyeWide:.95,mouthStretch:.6,jawOpen:.18},ueberraschung:{browInnerUp:.9,browOuterUp:1,eyeWide:.9,jawOpen:.62,mouthFunnel:.45,mouthUpperUp:.1},ekel:{noseSneer:1,mouthUpperUp:.55,browDown:.5,mouthFrown:.4,eyeSquint:.5}}));
// ======================================================================= Gesten: GESTEN.set('name',(m,t,u,op)=>{…}) – ruft hand/finger/schau relativ zur Figur; Aufruf m.geste('name',t,u,op)
export const GESTEN=new Map(Object.entries({
  winken:(m,t)=>{const w=Math.sin(t*9);m.hand('r',m._p(-.42,1.50,.16),{ellbogen:m._r_(-.7,-1,-.2),finger:m._r_(-.12-.30*w,1,.05),flaeche:m._r_(0,0,1)}).finger('r',.06,{spreiz:.5})},
  zeigen:(m,t,u,{ziel}={})=>{const z=ziel?vek(ziel):m._p(-.5,1.5,3),s=m._p(-.2,1.42,.1),d=z.clone().sub(s).normalize();m.hand('r',s.addScaledVector(d,.44*m.scale.x),{finger:d,flaeche:m._r_(.6,-.6,0)}).finger('r',.92,{zei:0,dau:.75})}}));
Mensch.prototype._r_=function(x,y,z){return V(x,y,z).applyQuaternion(this.getWorldQuaternion(new T.Quaternion()))};
Mensch.prototype.geste=function(name,t=0,u=0,op={}){const g=GESTEN.get(name);if(!g)throw new Error('Unbekannte Geste: '+name);g(this,t,u,op);return this};
