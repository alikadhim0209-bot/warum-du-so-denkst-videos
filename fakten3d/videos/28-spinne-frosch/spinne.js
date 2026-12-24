// Vogelspinne: SDF-Körper, acht Beine mit je sieben Gliedern, Taster, Cheliceren, Spinnwarzen, echte Härchen.
// Ursprung = Mitte des Carapax, Kopf nach +z, Spannweite etwa 2. Alles zustandslos.
import {T,V,clamp,zufall,rausch,lerp} from 'fakten3d';
import {smin,smax,kugel,ellipsoid,kapsel,netz,faerben} from 'sdf';
import {F,misch,ss,merk,halme,fellMat,kralle} from './tier.js';
export const HOEHE=.30;
const FARBEN={
 gross:{panzer:F('#4a3527'),panzer2:F('#8a6a4e'),haar:F('#5b4232'),leib:F('#2a201b'),leibhaar:F('#8a5238'),bein:F('#33261f'),beinhaar:F('#3d2c23'),lang:F('#b08a6c'),streif:F('#c9a585'),kiefer:F('#3a2a22'),saum:F('#a8583e')},
 jung:{panzer:F('#8a5a34'),panzer2:F('#c99058'),haar:F('#8f6440'),leib:F('#a35c30'),leibhaar:F('#c28350'),bein:F('#4a3426'),beinhaar:F('#5d4230'),lang:F('#d0a478'),streif:F('#dcb48a'),kiefer:F('#5b3c28'),saum:F('#b8694a')}};
// Glieder: Hüfte, Schenkelring, Schenkel, Knie, Schiene, Ferse, Fuß
export const L=[.105,.05,.29,.155,.215,.205,.125];
const R=[[.036,.044,.042],[.042,.043,.040],[.040,.052,.044],[.043,.049,.042],[.042,.046,.036],[.035,.036,.031],[.031,.036,.027]];
const KNICK=[0,.95,1.36,1.86,1.42];   // Winkel gegen den Schenkel bei k=1
function gliedGeo(i){const l=L[i],[a,m,e]=R[i],n=16,s=18,P=[],I=[];const u0=-a*.75,u1=l+e*.55;
  for(let j=0;j<=n;j++){const u=j/n,z=lerp(u0,u1,u);let r=u<.5?lerp(a,m,ss(0,.5,u)):lerp(m,e,ss(.5,1,u));const zu=Math.min(1,Math.sqrt(clamp((z-u0)/(a*.8)))),ze=Math.min(1,Math.sqrt(clamp((u1-z)/(e*.75))));r*=Math.min(zu,ze)||0;r=Math.max(r,1e-4);
    for(let q=0;q<=s;q++){const w=q/s*2*Math.PI;const x=Math.cos(w)*r*.93,y=Math.sin(w)*r*(i===6&&Math.sin(w)<0?.82:1.04);P.push(x,y,z)}}
  for(let j=0;j<n;j++)for(let q=0;q<s;q++){const A=j*(s+1)+q,B=A+s+1;I.push(A,A+1,B,A+1,B+1,B)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
function gliedFarbe(i,C){return(x,y,z)=>{const l=L[i],u=z/l;let c=misch(C.bein,[C.bein[0]*1.5,C.bein[1]*1.45,C.bein[2]*1.4],clamp(rausch(x*30,y*30,z*22+i)*.5+.3));
  if(i===2)c=misch(c,C.streif,ss(.95,1,u)*.5);if(i===3||i===4){const st=Math.max(ss(.010,.004,Math.abs(Math.abs(x)-.017)))*(y>0?1:0)*ss(.02,.12,u)*ss(.98,.86,u);c=misch(c,C.streif,st*(i===3?.5:.28));c=misch(c,C.streif,ss(.95,1,u)*.55)}if(i===5)c=misch(c,C.streif,ss(.95,1,u)*.6);return c}}
function bein(i,art){return merk('spb'+i+art,()=>{const C=FARBEN[art],g=faerben(gliedGeo(i),gliedFarbe(i,C)),fa=gliedFarbe(i,C),vor=()=>[0,0,1];const n=[160,90,1500,900,1200,1050,620][i];
  const kurz=halme(g,{n,l:()=>i===6?.017:.024,breit:.0024,kamm:vor,steh:.48,wirr:.5,krumm:.3,farbe:(x,y,z)=>{const c=fa(x,y,z);return misch(c,C.beinhaar,.45)}});
  const lang=halme(g,{n:[8,8,120,75,120,95,34][i],l:(x,y,z)=>i===6?.030:.070,breit:.0021,kamm:vor,steh:1.15,wirr:.6,krumm:.22,wurzel:.5,spitze:1.5,farbe:()=>misch(C.beinhaar,C.lang,.6)});
  return[g,kurz,lang]})}
// Kopfbruststück: flach gewölbt, Grube (Fovea), Strahlenfurchen, Augenhügel; unten Brustplatte
const cf=(x,y,z)=>{const a=Math.abs(x);let d=ellipsoid(x,y,z,[0,.005,-.02],[.168,.062,.175]);d=smin(d,ellipsoid(x,y,z,[0,.028,.095],[.098,.058,.105]),.05);
  const w=Math.atan2(x,z+.045),r=Math.hypot(x,z+.045);if(y>0){d+=.0055*Math.pow(.5+.5*Math.cos(w*8+Math.PI),7)*ss(.03,.07,r)*ss(.165,.11,r);d+=.0045*Math.exp(-(((Math.abs(a-.062-.2*(.1-z)))/.010)**2))*ss(-.02,.05,z)}
  d=smax(d,-ellipsoid(x,y,z,[0,.072,-.045],[.026,.020,.0085]),.010);d=smin(d,ellipsoid(x,y,z,[0,.083,.160],[.030,.017,.021]),.012);
  d=smin(d,ellipsoid(x,y,z,[0,-.045,-.015],[.085,.035,.125]),.03);return d};
const lf=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,.055,-.285],[.180,.165,.262]);d=smin(d,kapsel(x,y,z,[0,.0,.02],[0,.012,-.08],.034,.05),.05);d+=.004*rausch(x*9,y*9,z*9);return d};
const kf=(x,y,z)=>{let d=ellipsoid(x,y,z,[0,.012,.055],[.041,.054,.085]);d=smin(d,ellipsoid(x,y,z,[0,-.030,.098],[.036,.046,.046]),.05);return d};
function teile(art){return merk('spk'+art,()=>{const C=FARBEN[art],jung=art==='jung';
  const pf=(x,y,z,nx,ny)=>{const w=Math.atan2(x,z+.045),r=Math.hypot(x,z+.045);let c=misch(C.panzer,C.panzer2,clamp(.35+.35*rausch(x*26,y*26,z*26)+.25*ny));c=misch(c,C.leib,.6*Math.pow(.5+.5*Math.cos(w*8+Math.PI),5)*ss(.03,.07,r)*(jung?.4:1));c=misch(c,C.panzer2,ss(.145,.17,Math.hypot(x*1.05,z+.02))*.8);return ny<-.3?misch(c,C.leib,.7):c};
  const c=faerben(netz(cf,[[-.19,-.10,-.215],[.19,.115,.215]],.0062),pf);const weg=(x,y,z)=>{const r=Math.hypot(x,z+.045)||1;return[x/r,0,(z+.045)/r+.25]};
  const augen=(x,y,z)=>Math.hypot(x/1.35,y-.085,z-.165)<.027;
  const ch=[halme(c,{n:5200,l:(x,y,z,nx,ny)=>augen(x,y,z)?0:ny<-.2?.03:.017,breit:.0030,kamm:weg,steh:.30,wirr:.45,farbe:(x,y,z,nx,ny)=>misch(pf(x,y,z,nx,ny),C.haar,.45)}),halme(c,{n:520,l:(x,y,z)=>augen(x,y,z)?0:.026+.04*ss(.11,.17,Math.hypot(x,z+.02)),breit:.0021,kamm:weg,steh:.8,wirr:.5,farbe:()=>misch(C.haar,C.lang,.8),spitze:1.4})];
  const muster=(x,y,z)=>{if(!jung)return 0;const u=(-z-.03)/.5,b=.018+.02*ss(.0,.3,u)*ss(1,.5,u);let m=ss(b+.008,b-.004,Math.abs(x));for(let i=0;i<5;i++){const zz=u-.18-i*.145+Math.abs(x)*1.25,q=ss(.030,.014,Math.abs(zz))*ss(.15-.012*i,.10-.012*i,Math.abs(x));m=Math.max(m,q)}return m*ss(.02,.09,y)};
  const af=(x,y,z,nx,ny)=>{let c=misch(C.leib,C.leibhaar,clamp(.18+.25*rausch(x*14,y*14,z*14)));c=misch(c,F('#1a1210'),muster(x,y,z)*.92);return ny<-.2?misch(c,F('#1d1512'),.6):c};
  const l=faerben(netz(lf,[[-.21,-.13,-.57],[.21,.24,.07]],.0095),af);const hint=(x,y,z)=>[x*.6,-.25,-1];
  const lh=[halme(l,{n:13000,l:()=>.026,breit:.0028,kamm:hint,steh:.42,wirr:.5,farbe:(x,y,z,nx,ny)=>{const c=af(x,y,z,nx,ny);return jung?c:misch(c,C.haar,.35)}}),halme(l,{n:1700,l:(x,y,z)=>.070,breit:.0024,kamm:hint,steh:.75,wirr:.5,krumm:.25,wurzel:.7,spitze:1.35,farbe:(x,y,z,nx,ny,nz,i)=>muster(x,y,z)>.5?F('#3a2418'):misch(C.leibhaar,C.lang,zufall(i,77)*.5)})];
  const kff=(x,y,z)=>misch(C.kiefer,C.saum,ss(-.03,-.075,y)*.7);const k=faerben(netz(kf,[[-.06,-.095,-.05],[.06,.085,.165]],.0050),kff);
  const kh=[halme(k,{n:2600,l:()=>.020,breit:.0022,kamm:(x,y,z)=>[0,-.6,1],steh:.45,wirr:.45,farbe:(x,y,z)=>misch(kff(x,y,z),C.haar,.4)}),halme(k,{n:420,l:(x,y,z)=>y<-.03?.045:.040,breit:.0020,kamm:(x,y,z)=>[0,-.8,.8],steh:.7,wirr:.5,spitze:1.4,farbe:(x,y,z)=>y<-.02?C.saum:C.lang})];
  return{c,ch,l,lh,k,kh}})}
const MAT=()=>merk('spmat',()=>({haut:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.62,clearcoat:.12,clearcoatRoughness:.5}),haar:fellMat({roughness:.58}),zahn:new T.MeshPhysicalMaterial({color:'#0b0706',roughness:.16,clearcoat:1,clearcoatRoughness:.08}),auge:new T.MeshPhysicalMaterial({color:'#050406',roughness:.05,clearcoat:1})}));
// Ansatz der Beine am Körper und Ruhestand der Füße (Körperkoordinaten, y vom Boden)
export const HUEFTE=[[.085,-.022,.105],[.112,-.024,.035],[.112,-.024,-.040],[.085,-.022,-.110]];
export const STAND=[[.46,.86],[.80,.36],[.78,-.24],[.52,-.84]];
const GR=[1.06,.96,.90,1.10],TG=.66;
const Y=V(0,1,0);
function kette(d,h,s,glieder){ // liefert Winkel je Glied; d = waagerechter Abstand, h = Höhe des Fußes gegen die Hüfte
  const l=glieder.map(i=>L[i]*s),dx=l[0]*Math.cos(-.10)+l[1]*Math.cos(.25),dy=l[0]*Math.sin(-.10)+l[1]*Math.sin(.25),X=d-dx,Yy=h-dy,D=Math.hypot(X,Yy),kn=glieder.slice(2).map(i=>KNICK[i-2]);
  const ende=k=>{let x=0,y=0;for(let j=0;j<kn.length;j++){x+=l[j+2]*Math.cos(-kn[j]*k);y+=l[j+2]*Math.sin(-kn[j]*k)}return[x,y]};let a=0,b=2.05;for(let i=0;i<22;i++){const m=(a+b)/2,[x,y]=ende(m);Math.hypot(x,y)>D?a=m:b=m}const k=(a+b)/2,[x,y]=ende(k),dr=Math.atan2(Yy,X)-Math.atan2(y,x);return[-.10,.25,...kn.map(q=>dr-q*k)]}
export class Spinne extends T.Group{
  constructor({art='gross',s=1}={}){super();this.scale.setScalar(s);this.art=art;const g=teile(art),M=MAT();const N=(geo,m,e,sch=true)=>{const q=new T.Mesh(geo,m);q.castShadow=sch;q.receiveShadow=true;q.frustumCulled=false;e.add(q);return q};
    this.leib=new T.Group();this.leib.position.set(0,.0,-.185);this.add(this.leib);N(g.c,M.haut,this);g.ch.forEach(h=>N(h,M.haar,this,false));N(g.l,M.haut,this.leib);g.lh.forEach((h,i)=>N(h,M.haar,this.leib,i===1));
    this.warzen=[];for(const x of[-1,1]){const w=new T.Group();w.position.set(.030*x,-.005,-.515);w.rotation.set(.25,Math.PI+x*-.22,0);let p=w;[[.050,.0165],[.040,.0145],[.042,.0115]].forEach(([l,r],i)=>{const m=N(new T.CapsuleGeometry(r,l,6,12).rotateX(Math.PI/2).translate(0,0,l/2),new T.MeshStandardMaterial({color:art==='jung'?'#5b3a26':'#3a2a22',roughness:.8}),p);const q=new T.Group();q.position.z=l;p.add(q);p=q;this.warzen.push(q)});this.leib.add(w)}
    this.kiefer=[-1,1].map(x=>{const k=new T.Group();k.position.set(.043*x,.004,.150);N(g.k,M.haut,k);g.kh.forEach(h=>N(h,M.haar,k,false));const z=new T.Group();z.position.set(-.004*x,-.056,.122);const kz=kralle(.105,.0150,M.zahn,.30);kz.castShadow=true;kz.rotation.set(Math.PI-.55,0,0);kz.scale.y=-1;kz.material=merk('zahnd',()=>{const m=M.zahn.clone();m.side=T.DoubleSide;return m});z.add(kz);k.add(z);k.zahn=z;this.add(k);return k});
    [[.0125,.094,.176,.0080],[.0235,.088,.170,.0062],[.0245,.085,.153,.0056],[.013,.0965,.152,.0045]].forEach(([x,y,z,r])=>{for(const q of[-1,1])N(new T.SphereGeometry(r,16,12),M.auge,this).position.set(x*q,y,z)});
    this.glied=L.map((_,i)=>bein(i,art).map((geo,j)=>{const m=new T.InstancedMesh(geo,j?M.haar:M.haut,i===5?8:10);m.frustumCulled=false;m.castShadow=j!==1;m.receiveShadow=true;this.add(m);return m}));this.krallen=new T.InstancedMesh(kralle(.024,.0042,M.zahn,.6).geometry,merk('zahnd',()=>M.zahn),20);this.krallen.frustumCulled=false;this.add(this.krallen);
    this.stehen(0)}
  // ziele: 8 Fußpunkte [links1..4, rechts1..4] und taster: 2 Punkte, beide im Raum des Elternobjekts
  setze({pos=[0,HOEHE*this.scale.x,0],gier=0,nick=0,roll=0,fuesse,taster,kiefer=0,zahn=0,leib=0,leibseit=0}){
    this.position.set(...pos);this.rotation.set(nick,gier,roll,'YXZ');this.updateMatrix();const inv=this.matrix.clone().invert(),o=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),S=V(),p=V(),nk=[0,0,0,0,0,0,0];
    const lege=(f,hu,s,gl,idx)=>{const z=V(...(f.isVector3?f.toArray():f)).applyMatrix4(inv),H=V(...hu),dx=z.x-H.x,dz=z.z-H.z,d=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz),w=kette(d,z.y-H.y+R[6][2]*s*.75,s,gl);p.copy(H);
      gl.forEach((i,j)=>{e.set(-w[j],yaw,0,'YXZ');q.setFromEuler(e);S.setScalar(s);o.compose(p,q,S);const n=i===5?idx:idx;for(const m of this.glied[i])m.setMatrixAt(n,o);if(i===6)for(const v of[0,1]){const kp=V((v-.5)*.022,-.002,L[6]+.004).multiplyScalar(s).applyQuaternion(q).add(p),o2=new T.Matrix4().compose(kp,q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(.5,0,0))),S);this.krallen.setMatrixAt(idx*2+v,o2)}
        p.add(V(0,0,L[i]*s).applyQuaternion(q))})};
    fuesse.forEach((f,i)=>{const re=i>3,k=i%4,h=HUEFTE[k];lege(f,[h[0]*(re?-1:1),h[1],h[2]],GR[k],[0,1,2,3,4,5,6],i)});
    taster.forEach((f,i)=>lege(f,[.052*(i?-1:1),-.022,.150],TG,[0,1,2,3,4,6],8+i));
    for(const g of this.glied)for(const m of g)m.instanceMatrix.needsUpdate=true;this.krallen.instanceMatrix.needsUpdate=true;
    this.kiefer.forEach((k,i)=>{k.rotation.set(-kiefer*.75,(i?1:-1)*kiefer*.12,0);k.zahn.rotation.x=-zahn*1.25});this.leib.rotation.set(leib,leibseit,0);return this}
  // Füße fest, Körper frei: basis {x,z,gier}; ab = Zusatzversatz je Fuß [dx,dy,dz] in Körperrichtung
  fuss(i,{x=0,z=0,gier=0},weit=1,boden=()=>0){const s=this.scale.x,k=i%4,sx=(i>3?-1:1)*STAND[k][0]*s*weit,sz=STAND[k][1]*s*weit,X=x+Math.cos(gier)*sx+Math.sin(gier)*sz,Z=z-Math.sin(gier)*sx+Math.cos(gier)*sz;return[X,boden(X,Z),Z]}
  tast(i,{x=0,z=0,gier=0},t=0,boden=()=>0){const s=this.scale.x,a=Math.max(0,Math.sin(t*3.1+i*2.4)),sx=(i?-1:1)*(.15+.02*Math.sin(t*2+i))*s,sz=(.52+.05*Math.sin(t*3.1+i*2.4+1.2))*s,X=x+Math.cos(gier)*sx+Math.sin(gier)*sz,Z=z-Math.sin(gier)*sx+Math.cos(gier)*sz;return[X,boden(X,Z)+a*.07*s,Z]}
  stehen(t,{x=0,z=0,gier=0,hoehe=1,weit=1,boden,versatz={},tasten={},fest={},...o}={}){const FE=(f,i)=>{const e=fest[i];return e?[0,1,2].map(j=>lerp(f[j],e[0][j],e[1]??1)):f};const b={x,z,gier},s=this.scale.x,B=boden||(()=>0),fu=[0,1,2,3,4,5,6,7].map(i=>{const f=this.fuss(i,b,weit,B),v=versatz[i];return FE(v?this.rel(f,v,gier):f,i)});
    return this.setze({pos:[x+.004*s*Math.sin(t*1.3),B(x,z)+(HOEHE*hoehe+.008*Math.sin(t*2.1))*s,z],gier,fuesse:fu,taster:[0,1].map(i=>{const f=this.tast(i,b,t,B),v=tasten[i];return FE(v?this.rel(f,v,gier):f,8+i)}),leib:.03*Math.sin(t*2.1+.6),...o})}
  rel(f,v,gier){const s=this.scale.x;return[f[0]+(Math.cos(gier)*v[0]+Math.sin(gier)*v[2])*s,f[1]+v[1]*s,f[2]+(-Math.sin(gier)*v[0]+Math.cos(gier)*v[2])*s]}
  // Lauf: bahn(s)->{x,z,gier}, s = Weg. Vier Füße stehen, vier schwingen; Füße haften am Boden
  laufen(weg,t,bahn=s=>({x:0,z:s,gier:0}),{schritt=.42,hub=.13,boden=()=>0,hoehe=1,weit=1,mix=1,fest={},...o}={}){const FE=(f,i)=>{const e=fest[i];return e?[0,1,2].map(j=>lerp(f[j],e[0][j],e[1]??1)):f};const s=this.scale.x,S=schritt*s,b=bahn(weg),OFF=[0,.5,.06,.56,.5,0,.56,.06],ST=.62;
    const fu=OFF.map((of,i)=>{const c=weg/S+of,n=Math.floor(c),f=c-n,P=m=>this.fuss(i,bahn((m+ST/2-of)*S),weit,boden);if(f<ST)return P(n);const u=(f-ST)/(1-ST),e=u*u*(3-2*u),A=P(n),B=P(n+1);return[lerp(A[0],B[0],e),lerp(A[1],B[1],e)+Math.sin(u*Math.PI)*hub*s,lerp(A[2],B[2],e)]}).map((f,i)=>{if(mix<1){const h=this.fuss(i,b,weit,boden);f=f.map((v,j)=>lerp(h[j],v,mix))}return FE(f,i)});
    const w=weg/S*2*Math.PI;return this.setze({pos:[b.x,boden(b.x,b.z)+(HOEHE*hoehe+.010*Math.sin(w*2))*s,b.z],gier:b.gier+.03*Math.sin(w),roll:.02*Math.sin(w),fuesse:fu,taster:[0,1].map(i=>FE(this.tast(i,b,t+weg*2,boden),8+i)),leib:.04*Math.sin(w*2+1),leibseit:.05*Math.sin(w),...o})}
}
