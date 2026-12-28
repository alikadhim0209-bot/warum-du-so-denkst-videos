// 58 Piets Seesack: weicher Leinensack mit Falten und roter Kordel. Ursprung = Boden unter der Mitte
import {T,V,lerp,clamp,zufall} from 'fakten3d';
import * as W from 'welt';
import * as G from './gruen.js';
import {faden} from './dinge.js';
import {aufGeo} from '../../engine/marke.js';
const {sin,cos,abs,PI,exp,pow,max}=Math;
export const HALS=.565,ROTK='#b3211d';
export function sack(b,{spitze=false,eltern,saat=1}={}){const g=new T.Group();(eltern||b.s).add(g);const NA=72,NH=46,P=new Float32Array((NA+1)*(NH+1)*3),I=[];for(let j=0;j<NH;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i;I.push(a,a+NA+2,a+1,a,a+NA+1,a+NA+2)}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));const U=new Float32Array((NA+1)*(NH+1)*2);for(let j=0;j<=NH;j++)for(let i=0;i<=NA;i++){U[(j*(NA+1)+i)*2]=i/NA*1.2;U[(j*(NA+1)+i)*2+1]=j/NH*.8}ge.setAttribute('uv',new T.BufferAttribute(U,2));ge.setIndex(I);const mt=b.stoff('leinen',{farbe:'#cdb588'});mt.side=T.DoubleSide;const m=new T.Mesh(ge,mt);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m);
  const kg=new T.TorusGeometry(1,.0075,10,64),km=new T.MeshStandardMaterial({color:ROTK,roughness:.82});const ko=[0,1].map(i=>{const o=new T.Mesh(kg,km);o.castShadow=true;g.add(o);return o});
  const pro=(h,of)=>{// Radius in Höhe h (0..1 entlang der Länge)
    const k=[[0,.03],[.02,.155],[.06,.186],[.25,.198],[.5,.190],[.66,.168],[.76,.125],[.835,.055],[.86,.036],[.89,.050],[1,.092]],o=[[0,.03],[.02,.155],[.06,.186],[.25,.198],[.5,.194],[.66,.186],[.76,.176],[.835,.166],[.86,.163],[.89,.166],[1,.178]];const f=L=>{for(let i=1;i<L.length;i++)if(h<=L[i][0]){const [a,x]=L[i-1],[c,y]=L[i],u=(h-a)/(c-a);return lerp(x,y,u*u*(3-2*u))}return L.at(-1)[1]};return lerp(f(k),f(o),of)};
  const yy=(h,of)=>h<.035?0:(h-.035)/.965*lerp(.665,.640,of);
  g.hals=of=>yy(.86,of);
  // offen 0..1, druck: Delle von einer Hand [Winkel, Höhe, Tiefe]
  g.setze=({offen=0,druck=null,sack=0}={})=>{for(let j=0;j<=NH;j++){const h=j/NH,R=pro(h,offen),y=yy(h,offen)*(1-.05*sack),ra=clamp((h-.55)/.3)*(1-offen*.65);for(let i=0;i<=NA;i++){const a=i/NA*2*PI;let r=R;const w=a+saat;const kn=exp(-(((h-.42)/.22)**2));r*=1+.030*sin(w*2+h*5)+.035*kn*sin(w*3.0-h*11)+.020*sin(w*5+h*17+1.3)*(1-ra);r+=.012*ra*(1-.7*clamp((h-.84)*20)*clamp((.9-h)*20))*sin(w*13+2*sin(w*2))*(.7+.3*sin(w*5));r+=-.013*exp(-(((h-.60-.05*sin(w))/.045)**2))*(.6+.4*sin(w*3+1));r+=-.010*exp(-(((h-.27-.04*sin(w*1.3+1))/.04)**2))*(.5+.5*sin(w*2+2));if(h>.9)r+=.010*sin(w*7+1)*(h-.9)*10;
      if(druck){const da=Math.atan2(sin(a-druck[0]),cos(a-druck[0]));r-=druck[2]*exp(-((da/.38)**2)-(((y-druck[1])/.06)**2))}
      const le=.018*sin(h*3+saat);const k=(j*(NA+1)+i)*3;P[k]=cos(a)*r+le*h;P[k+1]=max(.002,y+.010*(h>.9?sin(w*7+2)*(h-.9)*8:0));P[k+2]=sin(a)*r*.94}}ge.attributes.position.needsUpdate=true;ge.computeVertexNormals();const nn=ge.attributes.normal;for(let j=0;j<=NH;j++){const a=j*(NA+1),e=a+NA;const x=nn.getX(a)+nn.getX(e),y=nn.getY(a)+nn.getY(e),z=nn.getZ(a)+nn.getZ(e),l=Math.hypot(x,y,z)||1;nn.setXYZ(a,x/l,y/l,z/l);nn.setXYZ(e,x/l,y/l,z/l)}
    const rk=pro(.86,offen)+.006;ko.forEach((o,i)=>{o.position.set(.018*sin(.86*3+saat)*.86,yy(.86,offen)+.012*i-.006,0);o.rotation.set(PI/2+.10*(i?1:-1),.06*i,0);o.scale.set(rk,rk*.94,1);o.visible=offen<.55||i===0});g.rk=rk};
  // Kordelenden: hängen vorn herab (lokal), Knoten und Quasten
  const en=[0,1].map(i=>{const f=faden(b,{mat:km,r:.0052,n:22,px:.0007});g.add(f);const q=new T.Mesh(new T.SphereGeometry(.0125,12,10),km);q.scale.y=1.5;g.add(q);return{f,q}});const kn=new T.Mesh(new T.SphereGeometry(.0145,16,12),km);g.add(kn);
  // enden: optional [V,V] = Ziele (lokal), sonst Schwerkraft
  g.kordel=(offen=0,{enden=null,t=0,w=.35}={})=>{const y=yy(.86,offen),r=g.rk,A=V(sin(w)*r,y+.002,cos(w)*r*.94);kn.position.copy(A);kn.visible=offen<.5;en.forEach(({f,q},i)=>{const s=i?1:-1;const E=enden?enden[i]:V(sin(w+s*.10)*(r+.105)+s*.012,y-.215-.02*i,cos(w+s*.10)*(r+.10));const M=A.clone().lerp(E,.4);if(enden)M.y-=.01;else{M.x=sin(w+s*.08)*(r+.045);M.z=cos(w+s*.08)*(r+.05);M.y=y-.035}const k=new T.QuadraticBezierCurve3(A,M,E);f.setz(u=>k.getPoint(u));q.position.copy(E);q.visible=!enden})};
  if(spitze){const K=new T.Group();g.add(K);const B=new W.Bauer(b,3),Bl=new G.Blatt();G.wedel(B,Bl,V(0,0,0),.5,1.25,.20,{hang:.8,n:10,farbe:'#5f9a34',bi:.004});G.wedel(B,Bl,V(.01,0,0),2.7,1.30,.15,{hang:.6,n:9,farbe:'#6fa83c',bi:.004});Bl.ab(B);K.add(B.ende());K.position.set(.012,.565,0);g.spitze=K}
  g.setze();g.kordel(0);
  // Kanal-Zeichen (Regel 21): Schablonendruck auf dem Bauch, unter der Kordel
  aufGeo(m,'ali-clips',{breite:.28,stil:'schablone',pos:[.004,.155,0],tiefe:.16});return g}

// Der leere Sack, über einen Unterarm gelegt: flacher Schlauch, vorn hängt der Boden mit dem Zeichen, hinten die Öffnung mit der Kordel
export function leersack(b,{r=.052,vorn=.40,hinten=.20,breit=.33}={}){const g=new T.Group();b.s.add(g);const NA=88,NV=64,th=.008,R=r+th,LG=vorn+PI*R+hinten,P=[],U=[],I=[];
  for(let j=0;j<=NV;j++){const l=j/NV*LG;let y,z,ny,nz;if(l<vorn){y=l-vorn;z=R;ny=0;nz=1}else if(l<vorn+PI*R){const a=(l-vorn)/R;y=R*sin(a);z=R*cos(a);ny=sin(a);nz=cos(a)}else{y=-(l-vorn-PI*R);z=-R;ny=0;nz=-1}
    const tief=clamp(-y/vorn),saum=clamp(Math.min(l,LG-l)/.016),w=breit*lerp(.80,1.0,pow(tief,.7))*(.965+.035*Math.sqrt(saum));
    for(let i=0;i<=NA;i++){const a=i/NA*2*PI,c=cos(a),s=sin(a),x=Math.sign(c)*pow(abs(c),.45)*w/2,d=Math.sign(s)*pow(abs(s),.6)*th*(.12+.88*Math.sqrt(saum));const f=(.015*sin(x*33+.9+y*2.6)+.007*sin(x*66-y*7+.4))*lerp(1,.62,tief)*(nz>=0?1:.6)+.014*sin(clamp(tief)*PI)*(nz>0?1:0)-(nz>=0?.030*pow(abs(2*x/breit),2.4)*tief:0);const o=d+f;P.push(x+.010*sin(y*9),y+ny*o-.012*tief*cos(x*17+.5)-.006*tief*sin(x*41),z+nz*o);U.push(i/NA*breit*2,l)}}
  for(let j=0;j<NV;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i;I.push(a,a+NA+2,a+1,a,a+NA+1,a+NA+2)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();const mt=b.stoff('leinen',{farbe:'#cdb588'});mt.side=T.DoubleSide;const m=new T.Mesh(ge,mt);m.castShadow=m.receiveShadow=true;g.add(m);
  const KO=new T.Group();g.add(KO);const km=new T.MeshStandardMaterial({color:ROTK,roughness:.82});[[.122,.17],[.112,.215]].forEach(([x,l],i)=>{const k=new T.CatmullRomCurve3([V(x-.01,-.02,-R-.012),V(x,R+.012,0),V(x+.004,-.01,R+.022),V(x+.006+.01*i,-l*.6,R+.026),V(x+.004+.014*i,-l,R+.024)]);const o=new T.Mesh(new T.TubeGeometry(k,40,.0050,8),km);o.castShadow=true;KO.add(o);const q=new T.Mesh(new T.SphereGeometry(.0125,12,10),km);q.scale.y=1.5;q.position.set(x+.004+.014*i,-l-.012,R+.024);q.castShadow=true;KO.add(q)});
  aufGeo(m,'ali-clips',{breite:.28,stil:'schablone',pos:[-.012,-vorn+.155,0],tiefe:.12});
  const Q=ge.attributes.position,P0=Float32Array.from(P);
  // E = Ellbogen, H = Handgelenk (Welt), pend = Pendelwinkel
  g.haenge=(E,H,pend=0,u=.66)=>{const a=E.clone().sub(H),st=Math.atan2(a.y,Math.hypot(a.x,a.z));a.y=0;a.normalize();const z=a.clone().cross(V(0,1,0));g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(a,V(0,1,0),z)).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),pend));/* oben folgt der Stoff der Schräge des Arms, unten hängt er lotrecht */const k=Math.tan(st);for(let i=0;i<Q.count;i++){const y=P0[i*3+1],f=clamp(1+y/(vorn*.55));Q.setY(i,y+P0[i*3]*k*(.12+.88*f*f*(3-2*f)))}Q.needsUpdate=true;KO.position.y=.115*k;g.position.copy(H).lerp(E,u)};return g}
