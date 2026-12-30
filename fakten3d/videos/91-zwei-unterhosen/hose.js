// Die Unterhosen: ein Tuch aus Vorder- und Rückenteil mit Gummibund. zustand 0 = neu, 1 = Löcher, 2 = nur Bund
import {T,V,lerp,clamp,stufe,zufall,rausch,malTex} from 'fakten3d';
const {sin,cos,abs,PI,exp}=Math;
export const HW=.235,HH=.36,BV=.115;const NU=40,NV=34;
// Löcher: [Teil(0 vorn,1 hinten),u,v,Grösse]
const LOECHER=[[0,-.42,.36,.21],[0,.46,.44,.15],[0,.04,.66,.17],[0,.12,.28,.075],[0,-.12,.50,.06],[0,.72,.24,.07],[0,-.75,.22,.06],[1,-.42,.36,.25],[1,.40,.34,.15],[1,.05,.62,.14],[1,.62,.52,.08],[1,-.62,.25,.07]];
const tuchTex=z=>malTex('hose91_'+z,2048,1024,(c,w,h)=>{const id=c.createImageData?null:null;c.fillStyle='#fbfaf5';c.fillRect(0,0,w,h);
  // feine Rippe des Baumwolljerseys
  for(let x=0;x<w;x+=5){c.fillStyle=`rgba(96,104,120,${.055+.03*zufall(x,3)})`;c.fillRect(x,h*BV,1.6,h)}for(let i=0;i<900;i++){c.fillStyle=`rgba(${zufall(i,1)>.5?'255,255,255':'120,120,130'},.05)`;c.fillRect(zufall(i,2)*w,zufall(i,4)*h,20+60*zufall(i,5),2)}
  for(const s of [0,1]){const X0=s*w/2,W=w/2,ux=u=>X0+(u*.5+.5)*W;
    // Bund: Gummirippen
    c.fillStyle='#fdfcf8';c.fillRect(X0,0,W,h*BV);for(let i=0;i<13;i++){const y=h*BV*(i+.5)/13;c.fillStyle='rgba(70,80,100,.20)';c.fillRect(X0,y-1.6,W,3.2)}for(let x=0;x<W;x+=9){c.fillStyle='rgba(70,80,100,.07)';c.fillRect(X0+x,0,3,h*BV)}c.fillStyle='rgba(60,70,92,.42)';c.fillRect(X0,h*BV-2,W,5);
    c.setLineDash([9,6]);c.lineWidth=2.4;c.strokeStyle='rgba(84,94,116,.62)';const L=(f)=>{c.beginPath();f();c.stroke()};L(()=>{c.moveTo(X0,h*BV+13);c.lineTo(X0+W,h*BV+13)});
    // Beinsäume und Seitennähte
    for(const q of [-1,1])for(const d of [.045,.075]){L(()=>{for(let v=.5;v<=1;v+=.02){const x=ux(q*(1-d*lerp(1,3.4,(v-.5)*2))),y=v*h;v===.5?c.moveTo(x,y):c.lineTo(x,y)}});if(d<.05)L(()=>{c.moveTo(ux(q*.975),h*BV);c.lineTo(ux(q*.955),h*.5)})}
    // Zuschnittnähte
    if(!s)for(const q of [-1,1])L(()=>{c.moveTo(ux(q*.36),h*BV);c.quadraticCurveTo(ux(q*.42),h*.55,ux(q*.62),h)});else L(()=>{c.moveTo(ux(0),h*BV);c.lineTo(ux(0),h)});c.setLineDash([]);
    c.fillStyle='rgba(60,70,92,.10)';for(const q of [-1,1]){c.beginPath();for(let v=.5;v<=1.001;v+=.02)c.lineTo(ux(q*(1-.095*lerp(1,3.4,(v-.5)*2))),v*h);for(let v=1;v>=.5;v-=.02)c.lineTo(ux(q),v*h);c.fill()}}
  if(z===1){for(const [s,u,v,r0] of LOECHER){const X=s*w/2+(u*.5+.5)*w/2,Y=v*h,R=r0*h*.62,sd=Math.round(u*90+v*70+s*31),P=[];const n=54;for(let i=0;i<n;i++){const a=i/n*2*PI,q=R*(.78+.20*rausch(cos(a)*1.6+sd,sin(a)*1.6,2)+.13*rausch(cos(a)*5+sd,sin(a)*5,4)+(i%3===0?.07:0)*zufall(i,sd&255));P.push([X+cos(a)*q*.86,Y+sin(a)*q])}
    const zug=()=>{c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()};const gr=c.createRadialGradient(X,Y,R*.6,X,Y,R*1.42);gr.addColorStop(0,'rgba(104,74,44,.75)');gr.addColorStop(.62,'rgba(120,90,58,.40)');gr.addColorStop(1,'rgba(130,100,70,0)');c.fillStyle=gr;c.fillRect(X-R*1.5,Y-R*1.5,R*3,R*3);c.globalCompositeOperation='destination-out';zug();c.fill();c.globalCompositeOperation='source-over';
    c.strokeStyle='#d9d2c2';c.lineWidth=5;zug();c.stroke();for(let i=0;i<n;i+=2){const [x,y]=P[i],a=zufall(i,sd&63)*2-1,l=R*(.12+.26*zufall(i,7));c.lineWidth=3.2;c.strokeStyle='#efe9da';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(X-x)*.2+a*8,y+(Y-y)*.2,x+(X-x)/R*l+a*14,y+(Y-y)/R*l);c.stroke()}}
    for(let i=0;i<220;i++){c.fillStyle=`rgba(88,60,36,${.10+.25*zufall(i,8)})`;c.beginPath();c.arc(zufall(i,9)*w,h*(BV+.03+zufall(i,10)*.8),1.5+5*zufall(i,12)**3,0,7);c.fill()}}
  if(z===3)for(let i=0;i<520;i++){c.fillStyle=`rgba(150,138,118,${.05+.16*zufall(i,8)})`;c.beginPath();c.arc(zufall(i,9)*w,h*(BV*.4+zufall(i,10)*.95),2+12*zufall(i,12)**3,0,7);c.fill()}});
export const wB=v=>v<.5?lerp(HW,HW*1.04,v*2):.050+(HW*1.04-.050)*Math.pow(1-(v-.5)*2,1.55);
// Grundform: x quer, y nach unten, z Tiefe; D = Öffnung
export const grund=(P,s,u,v,D=.07)=>{const a=u*PI/2,w=wB(v),pr=v<.62?1:cos((v-.62)/.38*PI/2);const x=w*sin(a),q=Math.sqrt(Math.max(0,1-(x/(HW*1.05))**2));P.set(x,-HH*v,s*(D*q*pr+.0035*(1-abs(u)**6)));const f=v>BV?exp(-(v-BV)*8)*.0045:0;P.z+=s*f*sin(u*46+s);return P};
export function hose(b,{zustand=0,etikett=false,staub=false}={}){const g=new T.Group(),n=(NU+1)*(NV+1),P=new Float32Array(n*6),U=new Float32Array(n*4),I=[];
  for(let s=0;s<2;s++)for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const k=s*n+j*(NU+1)+i,u=i/NU,v=j/NV;U[k*2]=(s+.004+u*.992)/2;U[k*2+1]=1-v}
  const reihe=j=>{for(let s=0;s<2;s++)for(let i=0;i<NU;i++){const a=s*n+j*(NU+1)+i,d=a+NU+1;s?I.push(a,a+1,d+1,a,d+1,d):I.push(a,d+1,a+1,a,d,d+1)}};for(let j=0;j<NV;j++)reihe(j);
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setAttribute('uv',new T.BufferAttribute(U,2));ge.setIndex(I);const tx=tuchTex(zustand===1?1:staub?3:0);tx.anisotropy=8;
  const mt=new T.MeshPhysicalMaterial({map:tx,bumpMap:tx,bumpScale:.6,roughness:.94,sheen:.35,sheenRoughness:.8,sheenColor:new T.Color('#ffffff'),side:T.DoubleSide,emissive:'#fff6e6',emissiveMap:tx,emissiveIntensity:.13,...(zustand===1?{alphaTest:.5}:{})});
  const M=new T.Mesh(ge,mt);M.castShadow=M.receiveShadow=true;M.frustumCulled=false;g.add(M);if(zustand===2)ge.setDrawRange(0,Math.round(BV*NV)*NU*12);g.netz=M;g.mat=mt;b.s.add(g);
  const p=V();g.form=f=>{for(let s=0;s<2;s++)for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const k=(s*n+j*(NU+1)+i)*3;f(p,s?-1:1,i/NU*2-1,j/NV);P[k]=p.x;P[k+1]=p.y;P[k+2]=p.z}ge.attributes.position.needsUpdate=true;ge.computeVertexNormals();
    // Naht an den Seiten: gemeinsame Normalen, sonst knickt das Licht
    const N=ge.attributes.normal;for(let j=0;j<=NV*.5;j++)for(const i of [0,NU]){const a=j*(NU+1)+i,c=a+n,x=N.getX(a)+N.getX(c),y=N.getY(a)+N.getY(c),z=N.getZ(a)+N.getZ(c),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(c,x/l,y/l,z/l)}return g};
  g.punkt=(s,u,v)=>{const i=Math.round((u*.5+.5)*NU),j=Math.round(v*NV),k=((s>0?0:n)+j*(NU+1)+i)*3;return g.localToWorld(V(P[k],P[k+1],P[k+2]))};
  if(etikett){const e=new T.Group(),sh=new T.Shape();[[-.022,-.075],[.022,-.075],[.022,-.012],[.012,0],[-.012,0],[-.022,-.012]].forEach((q,i)=>i?sh.lineTo(...q):sh.moveTo(...q));const te=malTex('etikett91',128,192,(c,w,h)=>{c.fillStyle='#f3e4c0';c.fillRect(0,0,w,h);c.strokeStyle='#c4523a';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#c4523a';c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?15:34;c.lineTo(w/2+cos(a)*r,h*.60+sin(a)*r)}c.fill()});
    const eg=new T.ShapeGeometry(sh),up=eg.attributes.position,uu=eg.attributes.uv;for(let i=0;i<up.count;i++)uu.setXY(i,up.getX(i)/.044+.5,(up.getY(i)+.075)/.075);const em=new T.Mesh(eg,new T.MeshStandardMaterial({map:te,side:T.DoubleSide,roughness:.9}));em.position.y=-.05;em.castShadow=true;const fa=new T.Mesh(new T.CylinderGeometry(.0009,.0009,.052,5),new T.MeshStandardMaterial({color:'#b0583c',roughness:.9}));fa.position.y=-.025;e.add(em,fa);g.add(e);
    g.etikett=(t,s=1,u=.55,k=.4)=>{const q=g.punkt(s,u,.09);g.worldToLocal(q);e.position.copy(q).add(V(0,0,s*.006));e.rotation.set(k*sin(t*6.1),k*.8*sin(t*4.3+1),k*sin(t*7.3+2));return g};e.name='etikett'}
  return g}
// ---------- Fertige Formen
// Flug: weiche laufende Falten, offener Bund
export const fall={
  flug:(t,{a=1,D=.115,s0=0}={})=>(P,s,u,v)=>{grund(P,s,u,v,D);const k=.35+.65*v,w1=sin(u*2.6-t*9+v*4.2+s0),w2=sin(v*7.5-t*12.5+u*1.8+s*.8+s0*2),w3=sin(u*6.2+t*7+v*3+s0);P.z+=a*k*(.030*w1+.022*w2+.010*w3*s);P.x+=a*.018*sin(v*6-t*10+s0)*(.3+v);P.y+=a*(.022*sin(u*3.4+t*8+s0)*(.5+v)+.012*w2)},
  // hängt an zwei Punkten des Bundes (lokal A links = u -1, B rechts = u 1), Koordinaten der Szene
  zwei:(A,B,t,{sack=.03,D=.045,weh=0,vor=V(0,0,1),wind=0}={})=>{const M=A.clone().add(B).multiplyScalar(.5),X=B.clone().sub(A),L=X.length();X.normalize();const k=Math.min(1,L/(2*HW)),Z=vor.clone().addScaledVector(X,-vor.dot(X)).normalize(),q=V();const eng=1-k;return(P,s,u,v)=>{grund(q,s,u,v,D+.05*eng);const qx=q.x*lerp(k,lerp(k,1,.75),stufe(0,.55,v)),n=clamp(q.x/HW,-1,1),sg=(sack+.14*eng)*(1-n*n)*(1-.55*v),fl=weh*(.25+.75*v)*(sin(t*3.1+u*2+v*3)+.4*sin(t*5.3+u*4));const zz=q.z+(.010+.020*eng)*sin(u*(7+9*eng)+1.3)*stufe(0,.35,v)*(1-.4*v)+.03*fl+wind*v*v;P.copy(M).addScaledVector(X,qx+.012*fl).addScaledVector(Z,zz);P.y+=q.y*(1+.06*eng)-sg}},
  // an einem Punkt gehalten: oben gerafft, unten schwingend. S = Schwung (Vektor)
  ein:(H,t,{S=V(),vor=V(0,0,1),weit=.75,u0=-.9,D=.05}={})=>{const Z=vor.clone().normalize(),X=V(0,1,0).cross(Z).normalize(),q=V();return(P,s,u,v)=>{grund(q,s,u,v,D);const d=Math.hypot(u-u0,v*1.4),f=stufe(0,1.5,d);const ab=(u-u0)*HW*.80*(1-.35*v)-q.y*.92,quer=(q.x-HW*u0)*lerp(.22,weit*.62,f)-.05*f;P.copy(H).addScaledVector(X,quer+.014*sin(ab*34+u*3)*f).addScaledVector(Z,q.z*(.5+f)+.020*sin(u*8+v*4)*f);P.y-=ab*.98;const h=clamp(ab/.45);P.addScaledVector(S,h*h*.5+h*.12*sin(t*9+u*2+v*4))}},
  // steckt in der Erde, wird am Bund hochgezogen
  // verkehrt herum auf dem Kopf: Bund um die Stirn, Rest nach oben
  kopf:(K,q,t,{rx=.099,rz=.122,h=.185,schief=0,wack=0}={})=>(P,s,u,v)=>{let a=u*PI/2,wv=wB(v)/HW,o=clamp(v/BV),hh=v<BV?v/BV*.036:.036+(v-BV)/(1-BV)*h,g1=stufe(BV,.45,v);let x=sin(a)*rx*lerp(1,1.22*wv,g1),z=s*cos(a)*rz*(1-stufe(.45,1,v)*.96)*lerp(1,1.03,g1);hh-=.050*g1*stufe(.5,1,v)*(1-abs(u))*0+.02*g1*sin(a)*sin(a)*0;hh=v>BV?.036+h*(1-(1-(v-BV)/(1-BV))**1.7)-.012*sin(u*5+v*6)*g1:hh;z+=s*.006*sin(u*17+v*5)*stufe(BV,.3,v);x+=.014*g1*sin(v*8+s)+wack*g1*v*.06*sin(t*5+v*2);P.set(x+schief*hh,hh-.018,z-.010*g1).applyQuaternion(q).add(K)},
  // Bund als Krone
  krone:(K,q,{rx=.099,rz=.122}={})=>(P,s,u,v)=>{const a=u*PI/2;P.set(sin(a)*rx,-Math.min(v,BV)/BV*.036+.018,s*cos(a)*rz).applyQuaternion(q).add(K)},
  // freier Ring: Mitte, Achsen, Halbmesser
  ring:(M,X,Y,Z,rx,rz,t=0,wab=0)=>(P,s,u,v)=>{const a=u*PI/2,x=sin(a),z=s*cos(a),w=1+wab*sin(2*Math.atan2(z,x)+t*18);P.copy(M).addScaledVector(X,x*rx*w).addScaledVector(Z,z*rz/w).addScaledVector(Y,-(Math.min(v,BV)/BV-.5)*.040)},
  // über die Schulter gelegt: Bahn aus Punkten vorn -> hinten
  bahn:(Q,X,{breit=.075,t=0}={})=>{const c=new T.CatmullRomCurve3(Q),q=V(),d=V(),n=V();return(P,s,u,v)=>{c.getPoint(v,q);c.getTangent(v,d);n.copy(d).cross(X).normalize();const w=breit*lerp(1,.62,v)*(.96+.04*sin(v*9));P.copy(q).addScaledVector(X,u*w+.006*sin(v*12)).addScaledVector(n,.007*s*(1-u*u)+.009+.011*sin(u*6.5+v*2)*(1-.3*abs(u)))}}};
// Zwei lose Fäden am Bund: A(i) = Aufhängung, S = Schwung
export function faeden(b,{l=[.19,.13],eltern}={}){const N=14,R=5,mt=new T.MeshStandardMaterial({color:'#f4f0e4',roughness:.9});const L=l.map((len,i)=>{const P=new Float32Array((N+1)*R*3),I=[];for(let a=0;a<N;a++)for(let k=0;k<R;k++){const x=a*R+k,y=a*R+(k+1)%R;I.push(x,y,y+R,x,y+R,x+R)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);const m=new T.Mesh(g,mt);m.castShadow=true;m.frustumCulled=false;(eltern||b.s).add(m);return{P,g,m,len}});
  return{setze:(A,S,t)=>L.forEach((f,i)=>{const a=A[i],s=S;let k=0;for(let j=0;j<=N;j++){const u=j/N,x=a.x+s.x*u*u*f.len*4+.012*sin(u*7+i*2)*u+.010*sin(t*4+i*2+u*3)*u,y=a.y-f.len*u*(1-.25*Math.min(1,s.length()))+s.y*u*u*f.len*3,z=a.z+s.z*u*u*f.len*4+.010*cos(u*6+i)*u+.008*sin(t*3.3+i)*u,r=.0025*(1-.3*u);for(let q=0;q<R;q++){const w=q/R*6.283;f.P[k++]=x+cos(w)*r;f.P[k++]=y;f.P[k++]=z+sin(w)*r}}f.g.attributes.position.needsUpdate=true;f.g.computeVertexNormals()}),sicht:v=>L.forEach(f=>f.m.visible=v)}}
