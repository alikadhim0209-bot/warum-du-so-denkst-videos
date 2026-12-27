// Großer Honiganzeiger (Indicator indicator), erwachsenes Männchen. Modell: 1 Einheit = 20 cm (Vogellänge), Schnabel nach +z, oben +y, linke Seite +x.
// Ursprung = Standpunkt der Füße (Ast-Oberseite bzw. Boden). Alles reine Funktion der übergebenen Werte.
import {T,V,clamp,lerp,zufall,rausch} from 'fakten3d';
import {netz,smin,smax,ellipsoid,kapsel,kugel,faerben} from 'sdf';
import {Tier,F,misch,ss,merk,kralle} from './tier.js';
const PI=Math.PI,AX=.60;// Neigung der Körperachse in Ruhelage (rad)
const cA=Math.cos(AX),sA=Math.sin(AX);
// Körper liegt im Modellraum um den Ursprung, die Füße .30 darunter
const f=(x,y,z)=>{const a=Math.abs(x),u=z*cA+y*sA,v=y*cA-z*sA; // u längs der Achse (vorn +), v quer (Rücken +)
  let d=ellipsoid(a,v,u,[0,-.012,.0],[.128,.138,.225]);
  d=smin(d,ellipsoid(a,v,u,[0,-.035,.075],[.112,.118,.13]),.08); // Brust
  d=smin(d,kapsel(x,y,z,[0,-.10,-.135],[0,-.188,-.265],.075,.030),.10); // Bürzel
  d=smin(d,kapsel(x,y,z,[0,.115,.135],[0,.225,.205],.106,.088),.09); // Hals
  d=smin(d,ellipsoid(x,y,z,[0,.262,.232],[.094,.088,.108]),.05); // Schädel
  d=smin(d,ellipsoid(a,y,z,[.045,.235,.275],[.040,.040,.050]),.045); // Wange
  d=smin(d,ellipsoid(x,y,z,[0,.241,.310],[.036,.032,.036]),.05); // Schnabelansatz
  d=smin(d,ellipsoid(a,y,z,[.060,-.108,.03],[.042,.070,.060]),.06); // Schenkel
  return smax(d,-kugel(a,y,z,[.097,.279,.294],.0235),.014)}; // Augenhöhle
const K={rumpf:[null,[0,-.09,-.01],[0,.05,.07],.13],hals:['rumpf',[0,.12,.13],[0,.18,.175],.085],kopf:['hals',[0,.215,.205],[0,.275,.26],.085],kinn:['kopf',[0,.236,.300],[0,.215,.345],.022]};
const AUGE=[.0795,.279,.2905];
const BRAUN=F('#83705c'),GRAU=F('#82766a'),HELL=F('#f1e6d1'),GRAUW=F('#cfc5b5'),SCHW=F('#17130f'),WEISS=F('#f6f1e6'),RACHEN=F('#d8605c');
export function muster(x,y,z,nx=0,ny=0,nz=0){const a=Math.abs(x),u=z*cA+y*sA,v=y*cA-z*sA,w=.012*rausch(x*34,y*34,z*34)+.006*rausch(x*90,y*90,z*90);let c;
  // Rücken gegen Bauch
  c=misch(HELL,BRAUN,ss(-.045,.03,v+w*1.6+Math.max(0,a-.06)*.25));
  if(v<.02)c=misch(c,GRAUW,ss(.02,.16,u)*.75*ss(-.13,-.02,v)); // Brust grau überhaucht
  if(v<.03&&a>.07)c=misch(c,GRAU,ss(.07,.12,a)*.35*(.5+.5*Math.sin(u*85+rausch(x*20,y*20,z*20)*3))); // feine Striche an den Flanken
  if(u<-.17&&v>-.02)c=misch(c,HELL,.35+.25*Math.sin(x*140)); // heller, gestrichelter Bürzel
  const kopf=ss(.135,.185,y+.35*(z-.17));if(kopf>0){let k=GRAU;
    // Wangenfleck: weiß hinter und unter dem Auge
    const q=Math.hypot((z-.240)*.80,(y-.230)*1.15);k=misch(k,WEISS,ss(.062,.044,q+w)*ss(.045,.062,a));
    // schwarze Kehle vom Schnabel bis zur oberen Brust
    const ke=ss(.236,.224,y-(z-.30)*.10+w*.5)*ss(.215,.245,z+(.236-y)*.9+w)*ss(.056,.042,a+w*.6-(z-.3)*.1);k=misch(k,SCHW,ke);
    if(z>.262&&a<.1&&y>.236)k=misch(k,F('#6f6358'),.45);
    c=misch(c,k,kopf)}
  const br=ss(.205,.165,y)*0;const lk=ss(.085,.125,y)*ss(.215,.195,y)*ss(.225,.255,z+(.18-y)*.25+w)*ss(.058,.040,a+w);c=misch(c,SCHW,lk*(1-br));
  return c}
// ---------- Federn ----------
const leinwand=(k,w,h,fn,farbe=true)=>merk('lw'+k,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(farbe)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
// Umriss der Fahne: halbe Breite bei u (0 Spule, 1 Spitze)
const fahne=(art,u)=>{const b={schwung:[.10,.45,.86],decke:[.07,.42,.70],schwanz:[.09,.5,.9],kontur:[.05,.55,.62]}[art];const auf=Math.pow(ss(0,b[1],u),.7)*(1-.06*u)+.05*(1-u),zu=u<b[2]?1:Math.sqrt(Math.max(0,1-((u-b[2])/(1-b[2]))**2));return Math.max(u<b[0]?.03:0,auf*zu)};
function federTex(art,{mitte='#5b4c3f',rand='#b7a58a',randb=.16,spitze=null,schaft='#2b211a',bump=false}={}){return leinwand([art,mitte,rand,randb,spitze,bump].join(),160,512,(g,W,H)=>{
  // Fahne aus einzelnen Ästen, die schräg zur Spitze stehen; am Rand leicht ausgefranst
  const c1=new T.Color(mitte),c2=new T.Color(rand),sp=spitze&&new T.Color(spitze),q=new T.Color();const n=230;
  for(const s of [-1,1])for(let i=0;i<n;i++){const u=.05+.95*i/n,wm=fahne(art,Math.min(.995,u+.03)),fr=art==='kontur'?.80+.24*zufall(i,s+3):.95+.06*zufall(i,s+3),l=wm*W*.485*fr,y0=H*(1-u*.965),steig=(art==='kontur'?.95:.75)*(.75+.5*(1-u));if(l<1)continue;
    const luecke=zufall(Math.floor(i/3),s+11)>(art==='kontur'?.90:.965);if(luecke&&u>.3&&i%3===0)continue;
    const y1=Math.max(1,y0-l*steig);const st=8;for(let k=0;k<st;k++){const a=k/st,b=(k+1)/st;const ra=ss(1-randb*2.2,1-randb*.6,b);q.copy(c1).lerp(c2,ra);if(sp)q.lerp(sp,ss(.74,.84,u+.03*zufall(i,5)));const hh=.84+.30*zufall(i,7+s)-.16*(1-a)*(s>0?1:.4);const e=bump?(.35+.5*((i%2)?1:.35)):hh;g.strokeStyle=bump?`rgb(${e*255|0},${e*255|0},${e*255|0})`:`rgb(${Math.min(255,q.clone().convertLinearToSRGB().r*255*hh)|0},${Math.min(255,q.clone().convertLinearToSRGB().g*255*hh)|0},${Math.min(255,q.clone().convertLinearToSRGB().b*255*hh)|0})`;g.lineWidth=art==='kontur'?3.0:3.6;g.beginPath();g.moveTo(W/2+s*l*a,y0+(y1-y0)*a);g.lineTo(W/2+s*l*b,y0+(y1-y0)*b);g.stroke()}}
  g.strokeStyle=bump?'#fff':schaft;for(let k=0;k<20;k++){g.lineWidth=lerp(art==='kontur'?3:6,1,k/20);g.beginPath();g.moveTo(W/2,H*(1-k/20*.97));g.lineTo(W/2,H*(1-(k+1.2)/20*.97));g.stroke()}
},!bump)}
const federGeo=(nb,nl,woelb,bieg)=>merk('fgeo'+[nb,nl,woelb,bieg],()=>{const P=[],U=[],I=[],N=[];for(let j=0;j<=nl;j++)for(let i=0;i<=nb;i++){const x=i/nb-.5,u=j/nl;P.push(x,u,-woelb*4*x*x*.25-bieg*u*u);N.push(x*woelb*2,2*bieg*u*.6,1);U.push(i/nb,u)}for(let j=0;j<nl;j++)for(let i=0;i<nb;i++){const a=j*(nb+1)+i,b=a+nb+1;I.push(a,a+1,b,a+1,b+1,b)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.normalizeNormals();return g});
// Federstoff: matt, leicht seidig, Licht scheint ein wenig hindurch
const federMat=(map,x={})=>{const m=new T.MeshStandardMaterial({map,roughness:.78,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true,envMapIntensity:.8,...x});return m};
const einseitig=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};m.customProgramCacheKey=()=>'einseitig';return m};
// Kleingefieder: gewölbte Blätter, deren Mitte und Spitze auf der Körperfläche aufliegen (Formel statt Zufall), gebunden ans Skelett
function kleid(g,n){return merk('kleid'+n,()=>{const p=g.attributes.position,nn=g.attributes.normal,I=g.index.array,nt=I.length/3,cum=new Float32Array(nt),a=V(),b=V(),c=V(),si=g.attributes.skinIndex,sw=g.attributes.skinWeight;let S=0;
  const laenge=(x,y,z)=>{const u=z*cA+y*sA;let l=lerp(.046,.088,ss(.20,-.06,u));if(y>.17&&z>.12)l=lerp(.046,.030,ss(.17,.24,y));const ds=Math.hypot(x,(y-.243)*1.1,z-.372);l=Math.min(l,Math.max(0,(ds-.030))*.6+.010);const da=Math.hypot(Math.abs(x)-AUGE[0],y-AUGE[1],z-AUGE[2]);l=Math.min(l,.009+Math.max(0,da-.026)*.5);return ds<.033||da<.026?0:l};
  for(let i=0;i<nt;i++){a.fromBufferAttribute(p,I[i*3]);b.fromBufferAttribute(p,I[i*3+1]).sub(a);c.fromBufferAttribute(p,I[i*3+2]).sub(a);const l=laenge(a.x,a.y,a.z);S+=b.cross(c).length()/Math.max(.00018,(l||.03)**1.75);cum[i]=S}
  const P=[],N=[],CO=[],SI=[],SW=[],U=[],X=[],d=V(),no=V(),q=V(),r=V(),e=V(),h=1e-3;const grad=v=>V(f(v.x+h,v.y,v.z)-f(v.x-h,v.y,v.z),f(v.x,v.y+h,v.z)-f(v.x,v.y-h,v.z),f(v.x,v.y,v.z+h)-f(v.x,v.y,v.z-h)).normalize();
  for(let i=0;i<n;i++){const t=(i+zufall(i,1))/n*S;let lo=0,hi=nt-1;while(lo<hi){const m=(lo+hi)>>1;cum[m]<t?lo=m+1:hi=m}let u=zufall(i,2),v=zufall(i,3);if(u+v>1){u=1-u;v=1-v}const w=1-u-v,A=I[lo*3],B=I[lo*3+1],D=I[lo*3+2];
    a.fromBufferAttribute(p,A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(p,B),u).addScaledVector(b.fromBufferAttribute(p,D),v);no.fromBufferAttribute(nn,A);let l=laenge(a.x,a.y,a.z);if(l<.004)continue;l*=.85+.3*zufall(i,4);
    // Strichrichtung: vom Schnabel nach hinten, am Rumpf längs der Achse zum Schwanz
    const kz=ss(.14,.20,a.y+.3*(a.z-.17));d.set(a.x*.9*kz,lerp(-sA,-.30-(a.z>.28?.2:0),kz),lerp(-cA,-1,kz));d.addScaledVector(no,-d.dot(no)).normalize();d.x+=(zufall(i,5)-.5)*.30;d.y+=(zufall(i,6)-.5)*.30;d.z+=(zufall(i,7)-.5)*.30;d.addScaledVector(no,-d.dot(no)).normalize();
    const br=l*(.62+.16*zufall(i,8)),co=muster(a.x,a.y,a.z,no.x,no.y,no.z),dunkelRand=.86+.26*zufall(i,9);const uf=a.z*cA+a.y*sA,vf=a.y*cA-a.z*sA,bf=.118*Math.atan2(Math.abs(a.x),vf+.012),unter=1-.88*ss(-.36,-.28,uf)*ss(.17,.13,uf)*ss(.02,.05,bf)*ss(.215,.19,bf);const base=P.length/3,M=w>u&&w>v?A:u>v?B:D;let mp=a.clone();
    for(let j=0;j<=3;j++){const s=j/3;if(j){mp.addScaledVector(d,l/3);for(let k=0;k<2;k++){const gr=grad(mp);mp.addScaledVector(gr,-(f(mp.x,mp.y,mp.z)-(.002+.0105*unter*s*l/.07*(.6+.8*zufall(i,10)))));}no.copy(grad(mp))}q.crossVectors(d,no).normalize();
      for(const x of [-1,0,1]){e.copy(mp).addScaledVector(q,x*br*.5).addScaledVector(no,-Math.abs(x)*br*.10);P.push(e.x,e.y,e.z);const nx=no.clone().addScaledVector(q,x*.30).normalize();N.push(nx.x,nx.y,nx.z);U.push((x+1)/2,s);const hh=dunkelRand*(.70+.34*s);CO.push(co[0]*hh,co[1]*hh,co[2]*hh);for(let z=0;z<4;z++){SI.push(si.array[M*4+z]);SW.push(sw.array[M*4+z])}}}
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){const o=base+j*3+k;X.push(o,o+1,o+3,o+1,o+4,o+3)}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setAttribute('color',new T.Float32BufferAttribute(CO,3));G.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4));G.setIndex(X);return G})}
// ---------- Flügel ----------
// 2D in der Flügelebene: a = nach außen, z = nach vorn, Winkel ab vorn. [zu, offen]
const ARM=[[.098,[150,112]],[.125,[30,62]],[.070,[140,98]]],GR=PI/180;
// zu: [Bogen ab Rückenmitte, Achse z, Richtung, Höhe] für den angelegten Flügel, w nur für offen; v = Versatz nach vorn über den Knochen
const FED=(()=>{const L=[];const add=(tex,seg,u,w,l,b,n,rang,zu,v=0)=>L.push({tex,seg,u,w,l,b,n,rang,zu,v});
  for(let j=0;j<9;j++){const q=j/8;add('schwung',2,.10+.88*q,lerp(158,97,Math.pow(q,.92)),[.275,.30,.325,.35,.375,.395,.41,.405,.36][j],.056,-.004+.0011*(8-j),j,[lerp(.150,.186,q),lerp(.085,.055,q),lerp(.20,.27,q),.0040-.0004*j])}
  for(let j=0;j<9;j++){const q=j/8;add('schwung',1,1-.96*q,lerp(162,184,q),lerp(.255,.215,q),.060,.0002+.0010*j,j,[lerp(.165,.055,q),lerp(.10,.03,q),lerp(.16,.02,q),.0060+.0011*j])}
  for(let j=0;j<4;j++){const q=j/3;add('decke',0,.95-.75*q,lerp(184,198,q),lerp(.20,.13,q),.072,.0098+.0012*j,j,[lerp(.060,.034,q),lerp(.03,.02,q),0,.0165+.0012*j])}
  for(let j=0;j<9;j++){const q=j/8;add('decke',2,.06+.9*q,lerp(158,100,q),lerp(.125,.105,q),.036,.0085-.0005*j,j,[lerp(.160,.190,q),lerp(.12,.09,q),.18,.0078-.0003*j])}
  for(let j=0;j<10;j++){const q=j/9;add('decke',1,1-.98*q,lerp(162,186,q),lerp(.125,.115,q),.050,.0115+.0007*j,j,[lerp(.176,.050,q),lerp(.125,.055,q),lerp(.14,0,q),.0160+.0009*j])}
  for(let j=0;j<11;j++){const q=j/10;add('klein',1,1.02-1.02*q,lerp(162,186,q),.080,.054,.0165+.0006*j,j,[lerp(.184,.048,q),lerp(.140,.075,q),lerp(.14,0,q),.0220+.0007*j])}
  for(let r=0;r<4;r++)for(let j=0;j<11;j++){const q=(j+(r%2)*.5)/11;add('klein',1,1.04-1.08*q,lerp(158,186,q),.060-.006*r,.048,.0205+.0026*r+.0004*j,100+r*20+j,[lerp(.188,.046,q),lerp(.155,.090,q)+.012*r,lerp(.12,0,q),.0245+.0020*r+.0003*j],.004+.007*r)}
  for(let j=0;j<8;j++){const q=j/7;add('klein',0,1-.95*q,lerp(188,200,q),.085,.052,.0205+.0009*j,200+j,[lerp(.075,.030,q),lerp(.07,.06,q),0,.0265+.0006*j])}
  for(let r=0;r<2;r++)for(let j=0;j<8;j++){const q=(j+r*.5)/8;add('klein',0,1-.95*q,lerp(180,190,q),.055,.040,.0235+.003*r,230+r*10+j,[lerp(.085,.026,q),lerp(.10,.09,q)+.02*r,0,.0290+.0015*r],.006+.010*r)}
  for(let r=0;r<2;r++)for(let j=0;j<7;j++){const q=(j+r*.5)/7;add('klein',2,q,lerp(150,104,q),.056-.010*r,.030,.0135+.002*r-.0004*j,250+r*10+j,[lerp(.172,.192,q),lerp(.14,.115,q)+.008*r,.15,.0200+.001*r],.004+.007*r)}
  // helle Unterflügeldecken
  for(let r=0;r<3;r++)for(let j=0;j<10;j++){const q=j/9;add('unten',1,1-.98*q,lerp(162,186,q),.13-.038*r,.050,-.0065-.0035*r-.0004*j,300+j,[.1,.05,0,.001],.004*r)}
  for(let r=0;r<2;r++)for(let j=0;j<7;j++){const q=j/6;add('unten',2,.05+.9*q,lerp(158,104,q),.115-.045*r,.036,-.0090-.003*r-.0004*j,340+j,[.14,.05,.1,.001],.005*r)}
  for(let j=0;j<6;j++){const q=j/5;add('unten',0,1-.95*q,lerp(182,192,q),.11,.055,-.012,360+j,[.08,.05,0,.001],.006)}
  return L})();
// Körperradius um die Achse als Tabelle: R(u, Winkel ab Rückenmitte)
const RT=()=>merk('radius',()=>{const nu=46,nw=16,R=new Float32Array(nu*nw);for(let i=0;i<nu;i++)for(let k=0;k<nw;k++){const u=-.52+i/(nu-1)*.80,w=k/(nw-1)*2.4;let r=.25;for(let q=0;q<60;q++){const x=Math.sin(w)*r,v=-.012+Math.cos(w)*r,d=f(x,v*cA+u*sA,u*cA-v*sA);if(d<.0004)break;r-=Math.min(.02,d*.8);if(r<.03){r=.03;break}}R[i*nw+k]=Math.max(r,lerp(.030,.055,ss(-.45,-.2,u)))}for(let g=0;g<4;g++)for(let k=0;k<nw;k++)for(let i=1;i<nu-1;i++)R[i*nw+k]=(R[(i-1)*nw+k]+2*R[i*nw+k]+R[(i+1)*nw+k])/4;return(u,w)=>{const x=clamp((u+.52)/.80)*(nu-1.001),y=clamp(w/2.4)*(nw-1.001),i=Math.floor(x),k=Math.floor(y),a=x-i,b=y-k;return lerp(lerp(R[i*nw+k],R[(i+1)*nw+k],a),lerp(R[i*nw+k+1],R[(i+1)*nw+k+1],a),b)}});
const TEX={schwung:()=>federTex('schwung',{mitte:'#54463a',rand:'#a8967c',randb:.13}),decke:()=>federTex('decke',{mitte:'#5b4c3d',rand:'#bfae90',randb:.17}),klein:()=>federTex('decke',{mitte:'#6d5c49',rand:'#a08d72',randb:.20}),unten:()=>federTex('decke',{mitte:'#d9d0c0',rand:'#f2ecdf',randb:.3}),s_dunkel:()=>federTex('schwanz',{mitte:'#4a3e34',rand:'#9c8b74',randb:.10}),s_weiss:()=>federTex('schwanz',{mitte:'#efe9dc',rand:'#fbf8f0',randb:.2,spitze:'#4a3e34'})};
const BIEG={schwung:.10,decke:.12,klein:.16,unten:-.05};
class Fluegel{constructor(eltern,s){this.s=s;this.g=new T.Group();eltern.add(this.g);this.sets=Object.fromEntries(['schwung','decke','klein','unten'].map(k=>{const L=FED.filter(q=>q.tex===k),m=new T.InstancedMesh(federGeo(4,k==='schwung'?10:5,.22,BIEG[k]),merk('fm'+k,()=>federMat(TEX[k](),k==='unten'?{}:{bumpMap:null})),L.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.g.add(m);const c=new T.Color();L.forEach((q,i)=>{const h=.88+.24*zufall(i,k.length+3);c.setRGB(h*(1+.03*zufall(i,4)),h,h*(1-.04*zufall(i,5)));/* gelber Schulterfleck: nur wenige kleine Decken am Bug */if(k==='klein'&&q.rang>=140&&q.rang<144)c.set('#ffdc3e').multiplyScalar(1.25);m.setColorAt(i,c)});return[k,{m,L}]}));
    this.arm=ARM.map((_,i)=>{const m=new T.Mesh(merk('armg',()=>new T.CylinderGeometry(.8,1,1,10).translate(0,.5,0)),merk('armm',()=>new T.MeshStandardMaterial({color:'#8f887e',roughness:.95})));m.castShadow=true;this.g.add(m);return m});this.M=new T.Matrix4();this.setze(0,0)}
  // offen 0–1, schlag = Winkel der Flügelebene über der Waagerechten (rad), dreh = Anstellung, vor = Vorschwingen, luft = angelegter Flügel leicht abgehoben
  setze(offen,schlag=0,{dreh=0,vor=0,spreiz=0,luft=0}={}){const s=this.s,o=clamp(offen),e=ss(0,1,o),au=ss(0,.45,o),W=i=>lerp(ARM[i][1][0],ARM[i][1][1],e)*GR-vor*e;
    const psi=lerp(-.9,schlag,ss(0,.7,o)),cp=Math.cos(psi),sp=Math.sin(psi),kd=Math.cos(dreh*e),sd=Math.sin(dreh*e);const raum=(x,y,z,t)=>t.set(s*x,y*cA+z*sA,-y*sA+z*cA);
    const offenP=(a,n,z,t)=>{const n1=n*kd+z*sd,z1=z*kd-n*sd;return raum(.092+a*cp-n1*sp,.070+a*sp+n1*cp,.105+z1,t)};
    const Rt=RT(),zuP=(bo,z,n,t)=>{const w=bo/.118,r=Rt(z,w)+n+luft;return raum(Math.sin(w)*r,-.012+Math.cos(w)*r,z,t)};
    const Pk=[[0,0]];for(let i=0;i<3;i++){const w=W(i),[l]=ARM[i];const p=Pk[i];Pk.push([p[0]+Math.sin(w)*l,p[1]+Math.cos(w)*l])}
    const p=V(),q=V(),Y=V(0,1,0);this.arm.forEach((m,i)=>{offenP(Pk[i][0],-.001,Pk[i][1],p);offenP(Pk[i+1][0],-.001,Pk[i+1][1],q);const d=q.clone().sub(p),l=d.length();m.visible=au>.35;m.position.copy(p);m.quaternion.setFromUnitVectors(Y,d.normalize());m.scale.set([.0085,.0062,.0042][i],l,[.0085,.0062,.0042][i])});
    const x=V(),y=V(),z=V(),n=V(),P0=V(),P1=V(),Pn=V(),A=V(),B=V(),C=V();for(const k in this.sets){const {m,L}=this.sets[k];L.forEach((q,i)=>{const wob=(zufall(q.rang,q.seg+2)-.5)*.05;
        if(au<1){const [bo,zz,ri,nn]=q.zu,w=ri+wob,l=q.l*(k==='schwung'?.96:1);zuP(bo,zz,k==='schwung'?nn+.021:.011+nn*.42,A);zuP(bo-Math.sin(w)*l,zz-Math.cos(w)*l,(k==='schwung'?.030:k==='decke'?.0285:.0225)+nn*.40,B);zuP(bo-Math.sin(w)*l*.5,zz-Math.cos(w)*l*.5,nn,C);C.sub(raum(0,-.012,zz-Math.cos(w)*l*.5,z)).normalize()}
        if(au>0){const a0=Pk[q.seg],r=Pk[q.seg+1],a=lerp(a0[0],r[0],q.u),zv=lerp(a0[1],r[1],q.u)+q.v;const w=(q.w+(q.seg===2?-q.u*8*spreiz:0))*GR-vor*e+wob,l=q.l;offenP(a,q.n,zv,P0);offenP(a+Math.sin(w)*l,q.n*.7,zv+Math.cos(w)*l,P1);offenP(a,q.n+.05,zv,Pn);n.copy(Pn).sub(P0).normalize()}
        if(au<=0){P0.copy(A);P1.copy(B);n.copy(C)}else if(au<1){P0.lerp(A,1-au);P1.lerp(B,1-au);n.lerp(C,1-au).normalize()}
        y.copy(P1).sub(P0).normalize();const lg=q.l,b=q.b*lerp(k==='schwung'?.74:.95,1.12,e);z.copy(n).addScaledVector(y,-n.dot(y)).normalize();x.crossVectors(y,z);const zeig=k==='unten'&&au<.5?0:1;this.M.makeBasis(x.multiplyScalar(b*zeig),y.multiplyScalar(lg*zeig),z.multiplyScalar(lg*lerp(k==='schwung'?.30:.35,1,e)*zeig)).setPosition(P0);m.setMatrixAt(i,this.M)});m.instanceMatrix.needsUpdate=true}
    return this}}
// ---------- Füße ---------- zwei Zehen vorn, zwei hinten; art 'ast' (um einen Ast mit Radius r), 'flach', 'frei' (im Flug eingekrümmt)
const ZEH=[[.016,.078,1,.0115],[-.013,.066,1,.0105],[.014,.070,-1,.0108],[-.012,.046,-1,.0095]];
function fussGeo(art,r=.075){return merk('fuss'+art+r,()=>{const pfad=([dx,l,ri,rz],k)=>{const P=[],n=5;for(let i=0;i<=n;i++){const u=i/n,s=u*l;if(art==='ast'){const R=r+rz*.72,w=s/R;P.push([dx*(.35+.65*Math.min(1,u*1.6)+u*.8),Math.cos(w)*R-r,ri*Math.sin(w)*R])}else if(art==='frei'){const w=u*1.9,R=l/1.9;P.push([dx*(.4+.5*u),-Math.sin(w*.9)*R*.75,ri*(1-Math.cos(w))*R*.8+ri*.004*u])}else P.push([dx*(.5+u*2.0),rz*.75+.010*Math.sin(u*PI)*(k%2?.8:1),ri*s])}return P};
  const T_=ZEH.map(pfad);const h=(x,y,z)=>{let d=art==='frei'?kapsel(x,y,z,[0,.030,0],[0,.0,0],.0115,.013):kapsel(x,y,z,[0,.045,-.002],[0,.010,0],.0115,.014);T_.forEach((P,k)=>{const rz=ZEH[k][3];let e=9;for(let i=0;i<5;i++)e=Math.min(e,kapsel(x,y,z,P[i],P[i+1],rz*(1-.055*i),rz*(1-.055*(i+1))));for(const i of [2,4])e=smin(e,kugel(x,y,z,P[i],rz*(1.06-.05*i)),.006);d=smin(d,e,.008)});return d+.00055*Math.sin((Math.hypot(x*.6,z)+y*.7)*560)};
  const g=netz(h,[[-.075,art==='ast'?-r*2.2:-.10,-.12],[.075,.075,.12]],.0036);faerben(g,(x,y,z)=>{const s=.80+.30*rausch(x*110,y*110,z*110)+.10*Math.sin((Math.hypot(x*.6,z)+y*.7)*560),c=F('#71675c');return c.map(v=>v*s)});
  const kr=T_.map((P,k)=>{const e=V(...P[5]),d=e.clone().sub(V(...P[4])).normalize();return{e,d,ri:ZEH[k][2]}});return{g,kr}})}
function fuss(art,r){const G=new T.Group(),{g,kr}=fussGeo(art,r);const m=new T.Mesh(g,merk('fussm',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.68,clearcoat:.08})));m.castShadow=m.receiveShadow=true;G.add(m);const km=merk('krm',()=>new T.MeshPhysicalMaterial({color:'#2b2520',roughness:.38,clearcoat:.35}));
  for(const {e,d,ri} of kr){const c=kralle(.030,.0062,km,.55);c.position.copy(e).addScaledVector(d,-.003);const mitte=art==='ast'?V(e.x,-r,0):V(e.x,e.y-1,e.z);const unten=mitte.sub(e).normalize(),z=d.clone(),y=unten.clone().negate();y.addScaledVector(z,-y.dot(z)).normalize();const x=y.clone().cross(z);c.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));c.castShadow=true;G.add(c)}return G}
// ---------- Schnabel ----------
const schnabelProfil=(u,ob)=>({h:lerp(ob?.0285:.0170,ob?.0058:.0046,Math.pow(u,1.35)),w:lerp(.0290,.0062,Math.pow(u,1.12))});
const SL=.132,SZ=.314; // Länge ab Ansatz
const mitteY=u=>.2375-.014*u*u; // Schneide, leicht nach unten gebogen
const obenGeo=()=>merk('sob',()=>faerben(netz((x,y,z)=>{const u=clamp((z-SZ)/SL),{h,w}=schnabelProfil(u,1),yc=mitteY(u);const dy=y-yc;let d=(Math.pow(Math.pow(Math.abs(x)/w,1.9)+Math.pow(Math.max(0,dy)/h,1.7),1/1.8)-1)*Math.min(w,h);d=smax(d,-dy-.0012,.003);d=smax(d,z-SZ-SL,.006);d=Math.max(d,SZ-z);
  d=smin(d,ellipsoid(Math.abs(x),y,z,[.0125,.2560,.360],[.0062,.0052,.0105]),.004);d=smax(d,-ellipsoid(Math.abs(x),y,z,[.0165,.2575,.363],[.0048,.0026,.0062]),.0018);return smax(d,-ellipsoid(x,y,z,[0,.2325,.366],[.0175,.0078,.040]),.003)},[[-.04,.200,.306],[.04,.28,.46]],.0026),(x,y,z,nx,ny)=>{const u=clamp((z-SZ)/SL),n=.92+.16*rausch(x*150,y*150,z*60)+.05*Math.sin(z*900);let c=misch(F('#e9a7a0'),F('#c97f7c'),ss(.25,1,u)*.8);c=misch(c,F('#8f5f5d'),ss(.82,1,u)*.55);if(ny<-.4)c=F('#cf6663');if(y>.2555&&z>.356&&z<.371&&Math.abs(x)>.012)c=misch(c,F('#5b3532'),.55);return c.map(v=>v*n)}));
const untenGeo=()=>merk('sun',()=>faerben(netz((x,y,z)=>{const u=clamp((z-SZ)/(SL-.006)),{h,w}=schnabelProfil(u,0),yc=mitteY(u)-.0008;const dy=yc-y;let d=(Math.pow(Math.pow(Math.abs(x)/(w*.96),1.9)+Math.pow(Math.max(0,dy)/h,1.7),1/1.8)-1)*Math.min(w,h);d=smax(d,-dy-.0010,.003);d=smax(d,z-SZ-SL+.006,.006);d=Math.max(d,SZ-z);d=smax(d,-ellipsoid(x,y,z,[0,.2385,.366],[.0172,.0068,.042]),.003);
  /* Zunge */return smin(d,ellipsoid(x,y,z,[0,.2320,.378],[.0088,.0038,.038]),.003)},[[-.04,.200,.306],[.04,.25,.46]],.0026),(x,y,z,nx,ny)=>{const u=clamp((z-SZ)/SL),n=.92+.16*rausch(x*150,y*150,z*60);let c=misch(F('#e4a19a'),F('#c67d7a'),ss(.2,1,u));if(ny>.35&&Math.abs(x)<.017&&u<.82)c=misch(F('#cc5d5c'),F('#e58a86'),ss(.008,.004,Math.abs(x)));return c.map(v=>v*n)}));
const Q=new T.Quaternion(),E=new T.Euler();
export class Vogel extends T.Group{
  constructor({fett=0,geist=0}={}){super();
    const t=this.t=new Tier({name:'honiganzeiger2',f,box:[[-.19,-.24,-.31],[.19,.38,.38]],s:.0078,knochen:K,bl:.075,farbe:(x,y,z,...n)=>muster(x,y,z,...n).map(v=>v*.62),mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.92})});this.add(t);
    const kg=kleid(t.haut.geometry,6400),km=merk('kleidm',()=>einseitig(federMat(federTex('kontur',{mitte:'#e9e9e9',rand:'#ffffff',randb:.3,schaft:'#a8a8a8'}),{vertexColors:true,roughness:.82})));
    const ks=this.kleid=new T.SkinnedMesh(kg,km);ks.bind(t.haut.skeleton,new T.Matrix4());ks.castShadow=ks.receiveShadow=true;ks.frustumCulled=false;t.add(ks);t.haut.castShadow=true;
    // Schnabel
    const sm=merk('schm',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.46,clearcoat:.12,clearcoatRoughness:.5,sheen:.2,sheenColor:new T.Color('#ffd0c8')}));
    const so=new T.Mesh(obenGeo(),sm);t.dran('kopf',so,[0,0,0]);const su=new T.Mesh(untenGeo(),sm);t.dran('kinn',su,[0,0,0]);
    const ra=this.rachen=new T.Mesh(merk('rag',()=>new T.SphereGeometry(1,24,16)),merk('ram',()=>new T.MeshPhysicalMaterial({color:'#7d211f',roughness:.45,clearcoat:.3})));t.dran('kopf',ra,[0,.2325,.339]);
    // Borsten am Schnabelansatz
    {const n=54,m=new T.InstancedMesh(merk('borg',()=>new T.ConeGeometry(1,1,4).translate(0,.5,0)),merk('borm',()=>new T.MeshStandardMaterial({color:'#3a3029',roughness:.8})),n),o=new T.Object3D();for(let i=0;i<n;i++){const w=zufall(i,1)*PI*2,r=.021+.006*zufall(i,2);if(Math.sin(w)<-.35){o.scale.setScalar(0)}else{o.position.set(Math.cos(w)*r,.243+Math.sin(w)*r*.9,.330+.008*zufall(i,3));o.quaternion.setFromUnitVectors(V(0,1,0),V(Math.cos(w)*.35,Math.sin(w)*.35,1).normalize());o.scale.set(.0007,.016+.012*zufall(i,4),.0007)}o.updateMatrix();m.setMatrixAt(i,o.matrix)}t.dran('kopf',m,[0,0,0])}
    // Augen: dunkelbraun, heller Lidring aus nackter Haut
    const at=leinwand('iris',256,256,(g,W)=>{g.fillStyle='#1c0f08';g.fillRect(0,0,W,W);const r=g.createRadialGradient(128,128,20,128,128,92);r.addColorStop(0,'#5a3418');r.addColorStop(.75,'#4a2812');r.addColorStop(1,'#1d0f07');g.fillStyle=r;g.beginPath();g.arc(128,128,92,0,7);g.fill();for(let i=0;i<150;i++){g.strokeStyle=`rgba(${150+zufall(i)*60},${90+zufall(i)*40},40,.25)`;g.lineWidth=1.4;const a=zufall(i,2)*7;g.beginPath();g.moveTo(128+Math.cos(a)*48,128+Math.sin(a)*48);g.lineTo(128+Math.cos(a+.08)*88,128+Math.sin(a+.08)*88);g.stroke()}g.fillStyle='#020101';g.beginPath();g.arc(128,128,50,0,7);g.fill()});
    const RA=.0225;this.augen=[1,-1].map(s=>{const g=new T.Group();const geo=merk('augg',()=>{const q=new T.SphereGeometry(RA,36,24),p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/RA*.46,.5+p.getY(i)/RA*.46);return q});
      const ball=new T.Mesh(geo,merk('augm',()=>new T.MeshPhysicalMaterial({map:at,roughness:.06,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:1.3})));g.add(ball);
      const gl=new T.Mesh(new T.SphereGeometry(RA*.15,10,8),new T.MeshBasicMaterial({color:'#fff',toneMapped:false}));gl.position.set(-s*RA*.30,RA*.42,RA*.86);g.add(gl);
      const lm=merk('lidm',()=>{const m=new T.MeshStandardMaterial({color:'#a39a8d',roughness:.85,side:T.DoubleSide});return m}),lg=merk('lidg',()=>new T.SphereGeometry(RA*1.09,28,14,0,PI*2,0,PI/2));
      const lo=new T.Mesh(lg,lm),lu=new T.Mesh(lg,lm);lu.scale.y=-1;const rg=new T.Mesh(merk('ring',()=>new T.TorusGeometry(RA*1.0,RA*.13,10,40)),lm);rg.position.z=RA*.28;g.add(lo,lu,rg);t.dran('kopf',g,[AUGE[0]*s,AUGE[1],AUGE[2]]);g.rotation.set(0,s*1.02,0);lo.castShadow=false;return{g,ball,gl,lo,lu,s}});
    this.lid(1);this.schnabel(0);
    // Flügel, Schwanz
    this.fl={l:new Fluegel(t.k.rumpf,1),r:new Fluegel(t.k.rumpf,-1)};for(const s of ['l','r'])this.fl[s].g.position.set(...K.rumpf[1].map(v=>-v));
    this.schwanz=new T.Group();this.schwanz.position.set(0,-.178,-.245).sub(V(...K.rumpf[1]));t.k.rumpf.add(this.schwanz);
    this.sf=[];for(const [k,ids] of [['s_dunkel',[0,1,-1,2,-2]],['s_weiss',[3,-3,4,-4,5,-5]]]){const m=new T.InstancedMesh(federGeo(4,10,.14,.03),merk('fm'+k,()=>federMat(TEX[k]())),ids.length);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;this.schwanz.add(m);this.sf.push({m,ids})}
    this.schwanzstell(0,0);
    // Beine
    this.bein=['l','r'].map((n,i)=>{const s=i?-1:1,o={n,s,lauf:new T.Mesh(merk('laufg',()=>{const g=new T.CylinderGeometry(.0098,.0112,1,14,40).translate(0,.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=1+.05*Math.sin(p.getY(i)*62);p.setXYZ(i,p.getX(i)*q,p.getY(i),p.getZ(i)*q*1.12)}g.computeVertexNormals();return g}),merk('laufm',()=>new T.MeshStandardMaterial({color:'#6f655a',roughness:.7}))),knie:new T.Mesh(merk('knieg',()=>new T.SphereGeometry(.0135,14,10)),merk('laufm')),hose:new T.Group(),fuss:new T.Group()};o.lauf.castShadow=o.knie.castShadow=true;
      const hg=merk('hoseg',()=>new T.CylinderGeometry(.030,.0125,1,14,6).translate(0,.5,0));const hm=new T.Mesh(hg,merk('hosem',()=>new T.MeshStandardMaterial({color:'#b5aa99',roughness:.95})));hm.castShadow=true;o.hose.add(hm);
      const nf=70,fm=new T.InstancedMesh(federGeo(2,3,.2,.1),merk('hosef',()=>einseitig(federMat(federTex('kontur',{mitte:'#e9e9e9',rand:'#ffffff',randb:.3,schaft:'#a8a8a8'}),{color:'#d8cfbf'}))),nf),O=new T.Object3D();for(let k=0;k<nf;k++){const h=1-Math.pow(k/nf,.9)*.98,w=k*2.4,r=lerp(.0125,.030,h);O.position.set(Math.cos(w)*r,h+.10,Math.sin(w)*r);const nrm=V(Math.cos(w),.15,Math.sin(w)).normalize(),y=V(Math.cos(w)*.10,-1,Math.sin(w)*.10).normalize(),x=y.clone().cross(nrm).normalize(),z=x.clone().cross(y);O.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));O.scale.set(.026,.034,.034);O.userData.h=h;O.updateMatrix();fm.setMatrixAt(k,O.matrix)}o.fm=fm;fm.frustumCulled=false;o.hose.add(fm);
      this.add(o.lauf,o.knie,o.hose,o.fuss);o.art=null;return o});
    this._fett=fett;this.haltung({});}
  // Fußform wählen: 'ast' mit Radius, 'flach', 'frei'
  fussart(art,r=.075){const k=art+r;for(const o of this.bein)if(o.art!==k){o.art=k;o.F??={};for(const q in o.F)o.F[q].visible=false;if(!o.F[k]){o.F[k]=fuss(art,r);o.fuss.add(o.F[k])}o.F[k].visible=true}return this}
  // neig: Aufrichtung zusätzlich zur Ruhelage (+ = steiler), hoch: Höhe des Körpers über dem Stand, seit/vor: Verschiebung, roll, gier (rad). fuesse:{l:{p:[x,y,z],r:[rx,ry,rz]},r:…} im Vogelraum
  haltung({neig=0,hoch=.292,vor=0,seit=0,roll=0,gier=0,fuesse,art='ast',r=.075,plust=0,dreh=0}={}){const t=this.t,k=t.k;this.fussart(art,r);t.position.set(seit,hoch,vor);t.rotation.set(0,gier,0);t.rotation.order='YXZ';k.rumpf.rotation.set(-neig,0,roll,'YXZ');this._neig=neig;
    const p=1+plust*.16+this._fett*.85,q=1+this._fett*.12;k.rumpf.scale.set(p,lerp(1,p,.8),lerp(1,p,.45)*q);const pi=[1/p,1/lerp(1,p,.8),1/(lerp(1,p,.45)*q)];k.hals.scale.set(...pi.map(v=>lerp(v,1,this._fett?.35:.25)));k.kopf.scale.setScalar(1);
    this.updateMatrixWorld(true);const inv=this.matrixWorld.clone().invert(),Y=V(0,1,0);
    this.bein.forEach(o=>{const fz=fuesse?.[o.n]||{p:[o.s*.048,0,0]},P=V(...fz.p);o.fuss.position.copy(P);o.fuss.rotation.set(...(fz.r||[0,0,0]));o.fuss.updateMatrix();
      const auf=V(0,1,0).applyEuler(o.fuss.rotation),A=P.clone().addScaledVector(auf,art==='frei'?.026:.040);const H=V(o.s*.060,-.095,.015).sub(V(...K.rumpf[1])).applyMatrix4(k.rumpf.matrixWorld).applyMatrix4(inv);
      // Lauf und Schiene: Ferse zeigt nach hinten
      const l1=.118,l2=.125,z=H.clone().sub(A);let d=clamp(z.length(),.03,l1+l2-.002);z.normalize();const c=(l1*l1+d*d-l2*l2)/(2*l1*d),h=Math.sqrt(Math.max(0,1-c*c)),pol=V(o.s*.10,0,-1).applyEuler(o.fuss.rotation);pol.addScaledVector(z,-pol.dot(z)).normalize();const kn=A.clone().addScaledVector(z,l1*c).addScaledVector(pol,l1*h);
      const stab=(m,a,b,dick=1)=>{const v=b.clone().sub(a),l=v.length();m.position.copy(a);m.quaternion.setFromUnitVectors(Y,v.normalize());m.scale.set(dick,l,dick)};stab(o.lauf,A,kn);o.knie.position.copy(kn);stab(o.hose,kn,H.clone().addScaledVector(z,.02));o.kn=kn});return this}
  // Kopf: Winkel gegenüber der Standrichtung (gier + = nach links/+x, nick + = nach unten, kipp = schief). Der Kopf bleibt waagerecht, auch wenn der Rumpf sich neigt
  kopf(gier=0,nick=0,kipp=0,{streck=0}={}){const k=this.t.k,n=nick+this._neig;k.hals.rotation.set(n*.45+streck*.25,gier*.42,kipp*.35,'YXZ');k.kopf.rotation.set(n*.55-streck*.25,gier*.58,kipp*.65,'YXZ');k.hals.position.copy(this.t.ruhe.hals).add(V(0,.030*streck,.022*streck));k.kopf.position.copy(this.t.ruhe.kopf).add(V(0,.026*streck,.016*streck));return this}
  // auf 0–1: Schnabel
  schnabel(auf){this.t.k.kinn.rotation.x=.52*auf;this.rachen.scale.set(.0262,.002+.0165*auf,.016);this.rachen.position.y=(this.rachen.userData.y??=this.rachen.position.y)-.012*auf;this._auf=auf;return this}
  // o 1 = offen, 0 = zu; boese = Oberlid schräg gestellt; weit = Auge aufgerissen
  lid(o,{boese=0,unten=0}={}){for(const a of this.augen){a.lo.rotation.set(lerp(.42,-.98,clamp(o,0,1.2)),0,a.s*boese*.55,'ZXY');a.lu.rotation.set(lerp(-.42,1.02,clamp(o))-unten*.6,0,-a.s*boese*.2,'ZXY');a.gl.visible=o>.35}return this}
  blinzeln(t,saat=0){const T_=2.1,k=Math.floor((t+saat)/T_),p=(t+saat)-k*T_-.4-1.1*zufall(k,saat+3);return p>0&&p<.15?Math.abs(p-.075)/.075:1}
  // stell + = Schwanz hoch, faecher 0 geschlossen … 1 offen
  schwanzstell(stell=0,faecher=0,seit=0){this.schwanz.rotation.set(0,0,0);const O=new T.Object3D(),M=new T.Matrix4();for(const {m,ids} of this.sf){ids.forEach((i,j)=>{const w=i*(.028+.115*faecher)+seit,ny=-Math.abs(i)*.0022,nei=-(AX+.10)+stell;const d=V(Math.sin(w),0,-Math.cos(w));d.applyAxisAngle(V(1,0,0),nei);const n=V(-Math.sin(w)*.0,1,0).applyAxisAngle(V(1,0,0),nei);n.x+=i*.05;n.addScaledVector(d,-n.dot(d)).normalize();const x=d.clone().cross(n),l=.365-Math.abs(i)*.008;M.makeBasis(x.multiplyScalar(.062),d.clone().multiplyScalar(l),n.clone().multiplyScalar(l)).setPosition(i*.0055,ny+.004,.03);m.setMatrixAt(j,M)});m.instanceMatrix.needsUpdate=true}return this}
  // beide Flügel gleich; seitlich verschieden über l/r
  fluegel(offen,schlag=0,o={}){this.fl.l.setze(offen,schlag,o);this.fl.r.setze(offen,schlag+(o.versatz||0),o);return this}
  // Ruderflug: Phase in Schlägen. Abschlag weit offen, Aufschlag halb gefaltet
  flug(ph,{kraft=1,mitte=.12}={}){const w=ph*2*PI,s=Math.sin(w),c=Math.cos(w);return this.fluegel(1-.32*ss(0,1,c)*kraft,mitte+.92*s*kraft,{dreh:-.30*c*kraft,vor:.16*-s})}
  // Schnattern: Schnabel in schneller Folge auf und zu, mit kleinen Pausen
  schnattern(t){const g=t*8.2,k=Math.floor(g),p=g-k,laut=.75+.25*zufall(k,4);const a=Math.pow(Math.sin(PI*p),.8)*laut;return clamp(.22+.80*a)}
  punkt(kn,p){return this.t.punkt(kn,p)}
}
export {AX,K as KNOCHEN,SL,SZ};
