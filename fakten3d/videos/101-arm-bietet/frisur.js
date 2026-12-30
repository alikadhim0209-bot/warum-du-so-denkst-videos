// Frisuren des Films 101. Grundlage: voller Bob mit tiefem Ansatz und luftigem Pony, ohne sichtbaren Scheitel. Baut auf den Lagen der Engine auf.
import {STILE} from '/engine/haare.js';
const sg=x=>x<0?-1:1,ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mi=(a,b,t)=>a+(b-a)*t;
const [LANGL,NAHTL]=STILE.lang.lagen,PONYL=STILE.langpony.lagen[2];
const ANS={stirn:-.34,ecken:-.24,kotelett:-.02};
const OHNE=p=>!(p[2]>.026&&p[1]>.060);
const voll=(x={})=>({...LANGL,n:1250,vol:r=>.034*ss(0,.035,Math.abs(r.p[0]))+.006,...x});
// ---- Feine Unterlage ohne die losen Einzelhaare der Engine (die ergeben einen Punktekranz um den Kopf)
const zz=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
const flaum=(q,x={})=>({...q,fest:1,n:4200,fen:.46,seg:2,rand:-.018,randWeich:.06,bis:.13,nur:null,schnitt:null,lang:r=>.014+.022*zz(r.i,41),vol:.0012,breite:[.0042,.7],anlegen:.92,haft:.6,buendel:0,streuung:.26,spalten:[7,4,7],welle:null,randFlach:0,tief:.8,tw:.4,ohr:undefined,v0:.35,rund:.1,schwer:.2,duenn:1,einzel:1,...x});
const unter=(q,n=2600,x={})=>({...q,fest:1,grund:1,gl:.85,n,seg:4,rand:-.004,randWeich:.06,schnitt:null,lang:r=>.030+.022*zz(r.i,41),vol:.0032,boden:.0016,breite:[.0095,.5],anlegen:.95,haft:.9,anstieg:.012,buendel:0,streuung:.10,spalten:[2,0,2,1],welle:null,randFlach:0,tief:.80,schicht:r=>.05+.5*zz(r.i,42),ohr:undefined,v0:.2,v1:1.12,tw:.3,rund:.12,rolle:.12,dreh:.1,schwer:.1,...x});
const FRANSE={...PONYL,seg:11,lang:.17,streuung:.07,buendel:.35,buendel_n:40,vol:.012};
// Mittelscheitel, luftiger Pony bis knapp über die Brauen, zu den Schläfen länger; Strähnen über den Wangen
const bobM=voll({nur:OHNE,n:1900,vol:r=>.030*ss(0,.035,Math.abs(r.p[0]))+.006,lang:.30,schnitt:p=>-.112,stufe:.016,abflach:.1,streuung:.08,kamm:(p,t,r)=>{const d=[...LANGL.kamm(p,t,r)],e=ss(.45,1,t);d[0]-=sg(p[0])*1.1*e*ss(0,-.06,p[1]);return d}});
const wange=(x={})=>({...FRANSE,n:2300,lang:.25,seg:14,breite:[.0105,.95],schnitt:p=>mi(-.108,-.072,ss(-.012,.042,p[2])),stufe:.020,vol:.012,haft:.55,streuung:.05,buendel:.15,kamm:(p,t)=>{const s=sg(p[0]);return[s*(.95*ss(.045,.080,p[1])+.10-.45*ss(.0,-.05,p[1])),-1,(.75*ss(.03,.085,p[1])+.10)*ss(-.02,.015,p[2])]},nur:p=>p[2]>-.030&&p[1]>.040&&Math.abs(p[0])>.050&&Math.abs(p[0])<.084,...x});
const luftig=(x={},teil=.006)=>({...FRANSE,n:2300,breite:[.0090,.95],buendel:.16,buendel_n:60,streuung:.07,tief:.74,schnitt:p=>mi(.034,-.020,ss(.026,.070,Math.abs(p[0]))**1.5),stufe:.016,kamm:(p,t,r)=>{const q=(r?r.p[0]:p[0])-teil,a=Math.abs(p[0]);return[Math.max(-1,Math.min(1,q/.022))*(.10+.72*ss(.012,.056,a))+(p[0]-(r?r.p[0]:0))*-.6*ss(.02,.0,a),-.55-.5*ss(.09,.06,p[1]),.9*ss(.03,.085,p[1])+.06]},lang:.26,seg:15,nur:p=>p[2]>mi(-.045,.018,ss(.012,.050,Math.abs(p[0])))&&p[1]>.058&&Math.abs(p[0])<.076,...x});
const grundPony=(x={})=>luftig({n:1050,breite:[.0135,.95],vol:.006,streuung:.03,buendel:.05,tief:.80,...x});

// Lisa: schulterlang, glatt, dichter gerader Pony mit weichem Ansatz
const S0=.158;
// ---- Lisas Haar als eine geschlossene, weiche Haube: Außenseite, gerundeter Saum und Innenseite in einem Netz (keine durchscheinenden Karten, daher keine Haut zwischen den Strähnen und kein Flimmern)
const rn=(x,s)=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return mi(zz(i,s),zz(i+1,s),u)-.5};
const HB={mitte:[0,.045,-.022],kante:52.5*Math.PI/180,weich:.11,pony:.029,saum:-S0-.004,dick:.011};
function haube(K,m,H){const f=H.feld,[,cy,cz]=HB.mitte,PI=Math.PI,A=[];
  // Spalten rundum, an der Vorderkante dichter
  for(let i=0;i<216;i++)A.push(-PI+(i+.5)/216*2*PI);for(const s of [-1,1])for(let i=0;i<44;i++)A.push(s*(HB.kante-HB.weich*1.4+i/43*HB.weich*2.8));A.sort((a,b)=>a-b);
  const n=A.length,O=26,U=34,ab=a=>ss(HB.kante-HB.weich,HB.kante+HB.weich,Math.abs(a)),innen=(p,d)=>f.wert(p)<d||(p[1]>-.07&&f.imOhr(p,.006)[0]<1);
  const strahl=(dx,dy,dz,y0,d)=>{let r=.17;while(r>.03&&!innen([dx*r,y0+dy*r,cz+dz*r],d))r-=.0015;let lo=r,hi=r+.0015;for(let i=0;i<5;i++){const q=(lo+hi)/2;innen([dx*q,y0+dy*q,cz+dz*q],d)?lo=q:hi=q}return hi};
  // Hüllen: oben Kugelstrahlen, darunter senkrecht fallend (breiteste Stelle bestimmt den Fall)
  const oben=[],unten=[],dy=(cy-HB.saum)/U,di=a=>mi(.0105,.0135,ab(a));
  for(const a of A){const x=Math.sin(a),z=Math.cos(a),o=[],u=[];for(let k=0;k<=O;k++){const e=PI/2*(1-k/O),c=Math.cos(e);o.push(strahl(x*c,Math.sin(e),z*c,cy,di(a)))}let r=o[O];for(let k=1;k<=U;k++){const y=cy-k*dy,w=y>-.062?strahl(x,0,z,y,di(a)):0;r=Math.max(w,r-.00055*ab(a)*ss(-.10,-.15,y)-(1-ab(a))*.004);u.push(r)}oben.push(o);unten.push(u)}
  const glatt=(M,w)=>{for(let q=0;q<w;q++){const C=M.map(r=>r.slice());for(let i=0;i<n;i++)for(let k=0;k<C[i].length;k++){const l=C[(i+n-1)%n],r=C[(i+1)%n],c=C[i];M[i][k]=(c[k]*2+l[k]+r[k]+c[Math.max(0,k-1)]+c[Math.min(c.length-1,k+1)])/6}}};
  const alle=A.map((a,i)=>[...oben[i],...unten[i]]);glatt(alle,7);
  // Strähnen: sanfte Rillen, zum Wirbel hin auslaufend
  const rille=(a,s)=>{const b=a+.05*rn(s*3,7);return .0026*rn(b*11.5+40,11)+.0016*rn(b*25+90,12)};
  const pkt=(i,s,ein=0)=>{/* s = Länge ab Wirbel in Zeilen */const a=A[i],k=Math.min(O+U-1e-4,Math.max(0,s)),q=Math.floor(k),r=mi(alle[i][q],alle[i][q+1],k-q)+rille(a,k/O)*ss(4,16,k)-ein;let e,y,c;if(k<=O){e=PI/2*(1-k/O);c=Math.cos(e);return[Math.sin(a)*c*r,cy+Math.sin(e)*r,cz+Math.cos(a)*c*r]}y=cy-(k-O)*dy;return[Math.sin(a)*r,y,cz+Math.cos(a)*r]};
  const zeile=y=>O+(cy-y)/dy,Z=46,L=5,I=22,pos=[],nz=Z+1+L+I;
  for(let i=0;i<n;i++){const a=A[i],w=ab(a),e=zeile(mi(HB.pony-.004*ss(.35,.95,Math.abs(a))+.0036*rn(a*7,21)+.0014*rn(a*17,22),HB.saum+.020*ss(1.75,1.05,Math.abs(a))+.009*rn(a*8,23)+.005*rn(a*19,24),w)),d=mi(.0075,HB.dick,w),P=[];
    const run=e-d*.5/dy;for(let k=0;k<=Z;k++)P.push(pkt(i,run*(k/Z)));for(let k=1;k<=L;k++){const g=k/L*PI,p=pkt(i,run,d*.5*(1-Math.cos(g)));p[1]-=d*.62*Math.sin(g);P.push(p)}for(let k=1;k<=I;k++){/* Innenseite bis zum Wirbel: doppelte Lage, nirgends eine Lücke */const z=mi(run,1.5,k/I);P.push(pkt(i,z,mi(.0035,d,ss(O*.5,O*.95,z))))}
    pos.push(P)}
  const sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],no=a=>{const l=Math.hypot(...a)||1e-9;return a.map(x=>x/l)};
  const q0=K.ix.length,a0=K.pos.length/3;for(let i=0;i<n;i++){let weg=0;const l=pos[(i+n-1)%n],r=pos[(i+1)%n],c=pos[i];for(let k=0;k<nz;k++){if(k)weg+=Math.hypot(...sb(c[k],c[k-1]));const t=no(sb(c[Math.min(nz-1,k+1)],c[Math.max(0,k-1)]));let N=k<2?[0,1,0]:no(kr(t,sb(r[k],l[k])));const inn=k>Z+L*.5;K.pos.push(...c[k]);K.nor.push(...N);K.tan.push(...(inn?t.map(x=>-x):t));K.uv.push(A[i],weg);K.w.push(Math.min(1,k/Z),inn?.35:1,.5,inn?.30:1);K.ab.push(weg,.3,-1)}}
  for(const inn of [0,1])for(let i=0;i<n;i++)for(let k=inn?Z+L-1:0;k<(inn?nz-1:Z+L-1);k++){const a=a0+i*nz+k,b=a0+(i+1)%n*nz+k;K.ix.push(a,a+1,b,a+1,b+1,b)}
  K.reihe.push([3,q0,K.ix.length])}
// Zeichnung der Haube: Strähnen fest auf dem Haar (wandern nicht mit dem Bild), feine Linien blenden aus, bevor sie feiner als drei Bildpunkte werden
export const HAUBE=`if(vAb.z<-.5){float ua=vMapUv.x,vl=vMapUv.y,fw=max(fwidth(ua),1e-5);ua=abs(ua)>3.1?3.1:ua;float uq=ua+.035*(hStr(vl*22.,.31,0.)-.5)+.02*(hStr(vl*47.+ua*3.,.77,0.)-.5);
 float s1=hStr(uq*24.+50.,.13,0.)-.5,s2=(hStr(uq*61.+90.,.41,0.)-.5)*(1.-smoothstep(.10,.30,fw*61.)),s3=(hStr(uq*150.+70.,.59,0.)-.5)*(1.-smoothstep(.10,.30,fw*150.)),s4=(hStr(uq*330.+30.,.83,0.)-.5)*(1.-smoothstep(.10,.30,fw*330.));
 float sm=smoothstep(.0,.05,vl);s1*=sm;s2*=sm;s3*=sm;s4*=sm;hFi=s2*.5+s3*.5;hOcc=vHw.w;hGl=1.;hTan=normalize(vTan);hVer=s1*.16+s2*.20+s3*.12;diffuseColor.rgb=mix(diffuse,uSpitz,.25)*mix(1.14,.96,smoothstep(.12,.20,vl))*mix(vec3(1.10,.98,.88),vec3(.99,1.,1.02),clamp(.5+s2+s3,0.,1.))*(1.+.36*s1+.60*s2+.62*s3+.50*s4)*mix(.45,1.,vHw.w);diffuseColor.a=1.;}`;
STILE.lisa101={ansatz:ANS,ohneFlaum:1,mat:{glanz:.9},lagen:[],extra:haube};
// Tom: kurze Locken; unter der Mütze schauen sie seitlich und hinten heraus
STILE.tom101={...STILE.locken,ansatz:{...STILE.locken.ansatz,stirn:-.20,ecken:-.26,nacken:.24,kotelett:.10},lagen:STILE.locken.lagen.map(l=>({...l}))};STILE.tomhut101={...STILE.locken};
STILE.aukt101={...STILE.dutt,extra:undefined,mat:{glanz:.6}};
STILE.herr101={...STILE.rueck};
