// Hinterhofgarten an einem grauen Herbsttag. Wäscheleine läuft quer (x) bei z=0, Lattenzaun trennt bei x=ZX in die Tiefe, rechts der Nachbar mit Vordach.
import {T,V,lerp,clamp,zufall,malTex,stufe} from 'fakten3d';
import * as W from 'welt';
import {vorTon} from '/engine/licht.js';
import {rauschTex} from '/engine/stoffe.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
export const LEINE={x0:-4.3,x1:2.6,y0:2.02,y1:2.50,z:0},ZX=.40,SX=.05;// SX: hier hängt die Socke
export const leineY=(x,t=0,last=0)=>{const u=clamp((x-LEINE.x0)/(LEINE.x1-LEINE.x0));return lerp(LEINE.y0,LEINE.y1,u)-(.60+last)*4*u*(1-u)-.012*sin(t*2.1+x*1.3)*sin(PI*u)};
export const leineZ=(x,t=0)=>{const u=clamp((x-LEINE.x0)/(LEINE.x1-LEINE.x0));return LEINE.z+.022*sin(t*1.5+x*.8)*sin(PI*u)};
// ---------- Himmel: Wolkendecke mit Dunkelwert
const HFS=v=>`uniform vec3 hO,hU,dO,dU;uniform sampler2D w;uniform float zt,dk,bl;varying vec3 p;
float N(vec2 q){return texture2D(w,q).r*.58+texture2D(w,q*2.3+.31).g*.27+texture2D(w,q*5.7+.7).b*.11+texture2D(w,q*13.1).a*.04;}
void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec2 q=d.xz/(h+.22)*.17+vec2(zt*.0045,.13-zt*.0016);
 ${v?`// Wolkenbauch: Strahl durch eine Schicht, Dichte aus dem Rauschen, Licht von oben
 float a=0.,li=0.;for(int i=0;i<9;i++){float f=(float(i)+.5)/9.;vec2 r=q*(1.+f*.34);float n=N(r)+.30*N(r*3.1+zt*.003)-.15;float e=smoothstep(.40+.22*f-.16*dk,.70+.12*f-.10*dk,n);float g=e*(1.-a);li+=g*(f*1.05+.10);a+=g*.62;}
 float n=clamp(li*1.02,0.,1.),dn=a;`:`float n0=N(q),n1=N(q+vec2(.012,-.02));float dn=smoothstep(.30-.14*dk,.72-.10*dk,n0);float n=clamp(.55+(n0-n1)*4.5-.35*(dn-.5),0.,1.);`}
 vec3 hell=mix(hU,hO,smoothstep(0.,.6,h)),dun=mix(dU,dO,smoothstep(0.,.5,h));vec3 c=mix(hell*mix(.80,1.06,n),dun*mix(.62,1.75,n*n),clamp(dk*1.0,0.,1.));c=mix(c,c*mix(.86,.62,dk),dn*(1.-n)*.8);
 c=mix(c,mix(hU,dU*2.1,dk),smoothstep(.16,.0,d.y)*.75);
 float b=exp(-dot(d-normalize(vec3(-.35,.42,-1.)),d-normalize(vec3(-.35,.42,-1.)))*5.);c+=bl*vec3(.75,.85,1.)*(b*.9*(.35+n)+.10);
 gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
}`;
function himmel(b,vol){const c=x=>({value:new T.Color(x)});const U={hO:c('#a9b7c2'),hU:c('#d9dedf'),dO:c('#46535f'),dU:c('#6f7c86'),w:{value:rauschTex()},zt:{value:0},dk:{value:0},bl:{value:0}};const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,defines:{FLACH:''},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:HFS(vol)});const k=new T.Mesh(new T.SphereGeometry(180,48,24),m);k.frustumCulled=false;k.renderOrder=-10;b.s.add(k);return U}
// ---------- Tuch: hängt an der Leine, Böe hebt den Saum, Falten ab den Klammern. form(v) = [links,rechts] 0..1 je Zeile
export function tuch(b,{x,b:w,h,mat,klammern=[.06,.94],saat=1,form,schwer=1,leine=true,y0,z0=0,nx=26,ny=22}){const g=new T.PlaneGeometry(1,1,nx,ny),m=b.netz(g,mat);m.frustumCulled=false;const p=g.attributes.position,uv=g.attributes.uv;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const n=j*(nx+1)+i,[a,c]=form?form(j/ny):[0,1];uv.setXY(n,lerp(a,c,i/nx),1-j/ny)}
  const nk=klammern.length;
  m.setze=(t,wind=.5,nass=.5,last=0)=>{const sch=1-.45*nass;for(let i=0;i<=nx;i++)for(let pass=0;pass<1;pass++){let y=0,z=0,L=0;for(let j=0;j<=ny;j++){const v=j/ny,[a,c]=form?form(v):[0,1],u=lerp(a,c,i/nx),X=x+(u-.5)*w,n=j*(nx+1)+i;
      // Durchhang zwischen den Klammern
      let ds=1;for(const k of klammern)ds=Math.min(ds,Math.abs(u-k));const hang=.035*h*Math.min(1,ds*nk*1.2)**1.3;
      if(j){const boe=wind*sch*(.55+.45*sin(t*1.9+saat+u*1.6))*(.75+.25*sin(t*.63+saat*2)),th=boe*(.95*v**.85)+.14*wind*sch*sin(t*5.2-v*5+u*4+saat)*v+.04*sin(t*1.3-v*2.4+saat+u*2)*v;y-=cos(th)*h/ny;z-=sin(th)*h/ny}
      const fa=(.020+.012*nass)*w*(sin(u*PI*2*(nk*1.0)+saat+.7*v)*.6+sin(u*23+saat*3+1.6*v)*.28+.22*sin(u*41-v*3+saat))*(.35+.65*v)*(1-.3*wind);
      const Y=(y0??leineY(X,t,last)),Z=(y0!==undefined?z0:leineZ(X,t)+z0);p.setXYZ(n,X+.018*sin(v*4+t*1.7+saat)*wind*v,Y+.012-hang*(1-v*.75)+y,Z+z+fa)}}p.needsUpdate=true;g.computeVertexNormals()};
  m.klammern=klammern.map(k=>x+(k-.5)*w);m.unten=(u,t)=>{const n=ny*(nx+1)+Math.round(u*nx);return V(p.getX(n),p.getY(n),p.getZ(n))};return m}
const tuchMat=(b,farbe,mal,wdh=[3,3])=>{const m=b.stoff('leinen',{wdh,farbe:mal?'#ffffff':farbe,side:T.DoubleSide,rau:.92});if(mal){m.map=mal;m.map.repeat.set(1,1)}m.shadowSide=T.DoubleSide;return m};
const streifen=(key,g0,L)=>malTex('n52-'+key,512,512,(g,w,h)=>{g.fillStyle=g0;g.fillRect(0,0,w,h);for(const [y,d,f] of L){g.fillStyle=f;g.fillRect(0,y*h,w,d*h)}for(let i=0;i<2600;i++){g.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(40,30,20,.05)';g.fillRect(zufall(i,1)*w,zufall(i,2)*h,2,2)}});
const karo=(key,g0,f)=>malTex('n52-'+key,512,512,(g,w,h)=>{g.fillStyle=g0;g.fillRect(0,0,w,h);g.fillStyle=f;g.globalAlpha=.55;for(let i=0;i<8;i++){g.fillRect(i*w/8,0,w/16,h);g.fillRect(0,i*h/8,w,h/16)}g.globalAlpha=1});
// Umriss eines umgekehrt aufgehängten Hemdes: Saum oben, Ärmel unten
const hemdForm=v=>{const l=v<.66?.27-.02*v:v<.70?lerp(.257,.02,(v-.66)/.04):v<.90?lerp(.02,.16,(v-.70)/.20):lerp(.16,.36,(v-.90)/.10);return[l,1-l]};
// Wäscheklammer
function klammern(b,liste,{saat=1}={}){const M=[];const holz=b.stoff('holz',{meter:.25,farbe:'#d9b98a'}),me=b.mat('#b9bcc0',{metall:1,rau:.3});const a=b.viele(liste.length*2,(()=>{const g=new T.BoxGeometry(.0115,.074,.0062,1,4,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)*(y<-.03?.7:1));p.setX(i,p.getX(i)*(y>.03?.85:1))}g.computeVertexNormals();return g})(),holz,()=>null),f=b.viele(liste.length,new T.TorusGeometry(.0052,.0014,6,14),me,()=>null);const O=new T.Object3D();
  const setz=(t,last=0)=>{liste.forEach((k,i)=>{const X=typeof k==='number'?k:k.x,y=(k.y??leineY(X,t,last)),z=(k.z??leineZ(X,t)),n=.10*sin(t*2.2+i*1.7)+(zufall(i,saat)-.5)*.2;for(const s of [0,1]){const e=s?1:-1;O.position.set(X,y+.004,z+e*.0062);O.rotation.set(e*.085,0,n);O.scale.set(1,1,1);O.updateMatrix();a.setMatrixAt(i*2+s,O.matrix)}O.position.set(X,y+.004,z);O.rotation.set(0,PI/2,0);O.scale.set(1,1,2.6);O.updateMatrix();f.setMatrixAt(i,O.matrix)});a.instanceMatrix.needsUpdate=f.instanceMatrix.needsUpdate=true};a.setze=f.setze=()=>{};return setz}
const blattGeo=(s)=>{const sh=new T.Shape(),n=5;const P=[];for(let i=0;i<=40;i++){const a=i/40*2*PI,r=.32+.18*Math.abs(cos(a*2.5))+(s?.10*Math.abs(sin(a*7)):0);P.push([sin(a)*r*.9,cos(a)*r])}sh.setFromPoints(P.map(p=>new T.Vector2(...p)));const g=new T.ShapeGeometry(sh);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x,.22*(x*x+y*y)-.05*x,y)}g.computeVertexNormals();return g};
export const LAUB=['#c4701c','#d88f22','#a8451a','#8a4a22','#dba93a','#93331a','#6d5130'];
export const korbBau=(b,eltern)=>{const g=new T.Group();(eltern||b).add(g);const M=[b.mat('#a8763f',{rau:.75}),b.mat('#8a5c2f',{rau:.8}),b.mat('#c2935a',{rau:.72})];const RX=.27,RZ=.19,H=.25;const n=22;for(let j=0;j<13;j++){const y=.012+j*H/13,k=1+.20*y/H,P=[];for(let i=0;i<n*2;i++){const a=i/(n*2)*2*PI,e=((i+j)%2?1:-1)*.0058;P.push(V(cos(a)*(RX*k*.86+e),y,sin(a)*(RZ*k*.86+e)))}const m=b.rohr(P,.0088,M[j%3],{seg:100,zu:true,eltern:g})}
  for(let i=0;i<n;i++){const a=i/n*2*PI;b.rohr([V(cos(a)*RX*.86,0,sin(a)*RZ*.86),V(cos(a)*RX*1.05,H+.015,sin(a)*RZ*1.05)],.0065,M[1],{seg:4,eltern:g})}
  for(const [y,q] of [[H+.012,0],[H+.026,.4]]){const P=[];for(let i=0;i<44;i++){const a=i/44*2*PI;P.push(V(cos(a)*RX*1.05+.004*sin(a*11+q*7),y+.004*cos(a*11+q),sin(a)*RZ*1.05+.004*sin(a*9)))}b.rohr(P,.0115,M[q?2:0],{seg:110,zu:true,eltern:g})}
  for(const s of [-1,1])b.rohr([V(s*RX*1.03,H,-.055),V(s*(RX*1.03+.03),H+.055,-.045),V(s*(RX*1.03+.04),H+.075,0),V(s*(RX*1.03+.03),H+.055,.045),V(s*RX*1.03,H,.055)],.0105,M[0],{seg:26,eltern:g});
  b.netz(new T.CylinderGeometry(1,1,.012,30).scale(RX*.84,1,RZ*.84),M[1],[0,.008,0],null,g);g.userData.H=H;return g};
// ---------- Kulisse
const kulisse=W.ort((B,o,b)=>{const dunkelHolz='altholz:#9a8a74';
  // Zaun in die Tiefe und hinten quer
  W.zaun(B,{l:6.0,h:.96,pos:[ZX,0,-1.7],rot:PI/2,stoff:'altholz:#cfc7b6'});W.zaun(B,{l:5.4,h:.96,pos:[-2.1,0,-4.75],stoff:'altholz:#cfc7b6'});
  // Pfosten der Leine
  for(const [x,h] of [[LEINE.x0-.03,2.14],[LEINE.x1+.035,2.62]]){B.zyl(.045,h,'altholz:#8a7a64',[x,0,0],null,{oben:.040,seg:14});B.rohr([[x,h-.12,0],[x+(x<0?.05:-.05),h-.11,.0],[x+(x<0?.055:-.055),h-.13,0]],.005,'eisen:#4a4e52',{seg:10});B.zyl(.052,.02,'eisen:#4a4e52',[x,h-.13,0],null,{seg:16})}
  // Trittplatten, versetzt und verschieden
  for(let i=0;i<9;i++){const x=-.35+.5*B.zf(-.25,.25)-i*.05,z=1.9-i*.62;B.in([x,-.018,z],[0,B.zf(-.3,.3),0],1,()=>B.polster(B.zf(.38,.5),.045,B.zf(.34,.44),'stein:#a8a49a',null,null,{r:.02,bauch:.02,n:4}))}
  // Haus des Nachbarn mit Vordach
  B.in([3.45,0,-4.6],[0,-.62,0],1,()=>{W.wand(B,5.2,3.4,'putz:#cdbfa4',[{x:-.55,y:.16,w:1.0,h:2.1},{x:1.35,y:.95,w:1.1,h:1.2}],{pos:[0,0,0],dicke:.2,laibung:'putz:#e9e2d2'});B.q(1.0,2.08,.05,'holz:#4d6a56',[-.55,.16,-.12],null,{r:.01});for(const y of [.35,1.15])B.q(.62,.6,.02,'holz:#587862',[-.55,y,-.09],null,{r:.01});B.kug(.03,'metall:#b9a070',[-.18,1.15,-.07],{seg:12});B.in([1.35,.95,-.05],null,1,()=>{B.scheibe(1.04,1.14,[0,.03,-.06]);for(const s of [-1,1])B.q(.07,1.2,.06,'seide:#f1ece0',[s*.515,0,0]);B.q(1.1,.07,.06,'seide:#f1ece0',[0,0,0]);B.q(1.1,.07,.06,'seide:#f1ece0',[0,1.13,0]);B.q(.05,1.2,.05,'seide:#f1ece0',[0,0,0]);B.q(1.3,.06,.22,'stein:#cfc8ba',[0,-.05,.12])});
    B.q(2.1,.16,1.35,'stein:#b5afa2',[-.55,0,.72],null,{r:.02});B.q(1.4,.07,.4,'stein:#a8a295',[-.55,0,1.55],null,{r:.02});
    // Vordach
    for(const s of [-1,1]){B.q(.10,2.42,.10,dunkelHolz,[-.55+s*.95,.16,1.24],null,{r:.012});B.stab([-.55+s*.95,2.1,1.24],[-.55+s*.55,2.55,1.24],.03,dunkelHolz,{seg:6})}B.q(2.15,.12,.10,dunkelHolz,[-.55,2.56,1.24],null,{r:.012});
    B.in([-.55,3.02,.02],[.30,0,0],1,()=>{for(let i=0;i<5;i++)B.q(.07,.09,1.55,dunkelHolz,[-.95+i*.475,-.10,.72]);B.q(2.45,.03,1.62,dunkelHolz,[0,-.01,.76]);for(let r=0;r<7;r++)for(let i=0;i<11;i++)B.in([-1.12+i*.224+(r%2)*.0,.022+.004*zufall(i,r),.10+r*.235],[-.06,0,B.zf(-.02,.02)],1,()=>B.dreh([[.115,0],[.115,.262]],'dach:#8f4d38',[0,-.06,-.13],[PI/2,0,0],{von:PI*.5,weite:PI,seg:7}))});B.stab([-1.75,2.62,1.60],[.65,2.60,1.60],.05,'metall:#8f8d86',{seg:10});B.stab([.60,.1,1.58],[.60,2.6,1.58],.03,'metall:#8f8d86',{seg:9});
    B.in([-1.35,.16,.35],null,1,()=>{B.dreh([[.13,0],[.17,.28],[.18,.29],[.155,.27]],'matt:#a4603c',null,null,{seg:20});W.busch(B,{pos:[0,.2,0],hoehe:.5,dicht:14,farbe:'#6a7a3f'})});B.q(.62,.03,.42,'pluesch:#5a4a3a',[-.55,.165,.55]);
    B.q(5.4,.35,.4,'stein:#8f897c',[0,-.2,.0]);B.in([0,3.4,.35],[.62,0,0],1,()=>B.fl(5.6,2.6,'dach:#7a4636',[0,0,-1.25],[-PI/2,0,0]))});
  // Schuppen links hinten
  B.in([-3.2,0,-3.7],[0,.5,0],1,()=>{for(let i=0;i<13;i++)B.q(.135,2.0+.02*zufall(i,4),.03,'altholz:#8f7d63',[-.84+i*.14,.05,0],[0,0,B.zf(-.006,.006)],{r:.004,streu:.14});B.q(.8,1.75,.03,'altholz:#7d8f86',[.2,.08,.03],null,{r:.006});for(const y of [.35,1.45])B.q(.74,.09,.03,'altholz:#6d7f76',[.2,y,.05]);B.in([0,2.02,.12],[.25,0,0],1,()=>B.q(2.1,.05,1.6,'dach:#5b5a55',[0,0,-.62]));B.q(.03,1.95,1.5,'altholz:#8f7d63',[.92,.05,-.75]);B.stab([-.6,0,.12],[-.52,1.5,.05],.014,'altholz:#a88a5a',{seg:8});B.form([[-.1,0],[.1,0],[.08,.24],[-.08,.24]],.01,'eisen:#5a5f62',[-.6,0,.12],[-.05,0,0])});
  W.tonne&&B.in([-1.72,0,-3.9],null,1,()=>{B.dreh([[0,0],[.26,0],[.30,.42],[.27,.84],[.25,.84],[.25,.74],[0,.74]],'altholz:#8a6f4e',null,null,{seg:22});for(const y of [.16,.62])B.dreh([[.297,y],[.303,y+.05]],'eisen:#4a4e52',null,null,{seg:24})});
  // Büsche und Beet entlang des hinteren Zauns
  for(let i=0;i<5;i++)W.busch(B,{pos:[-4.2+i*1.05+B.zf(-.2,.2),0,-5.3-B.zf(0,.5)],hoehe:B.zf(.9,1.5),breit:B.zf(1,1.5),dicht:14,farbe:['#6f7a36','#8a6a2c','#5f7038','#9a5a28','#6a6f34'][i]});
  for(let i=0;i<4;i++)W.busch(B,{pos:[1.35+i*.75,0,-2.2-i*.55+B.zf(-.1,.1)],hoehe:B.zf(.45,.7),dicht:12,farbe:['#7a8040','#6a7238','#8a7a3a','#5f6a36'][i]});
  // Häuserreihe hinten
  [[-9.6,-17,8,2,'#b9a58c','#6b4a3c'],[-1.4,-19,8.4,2,'#a9a79c','#5c4f49'],[7.4,-18,8,2,'#b4988a','#6d4438']].forEach(([x,z,w,st,f,d],i)=>B.fern(Q=>Q.in([x,0,z],[0,(i-1)*-.12,0],1,()=>W.haus(Q,{b:w,stock:st-1,eg:3,hs:2.8,art:i===1?'backstein':'altbau',farbe:f,dachfarbe:d,detail:0,tiefe:6,nr:3+i*2}))));
  W.baum(B,{art:'ahorn',hoehe:6.6,saat:4,farbe:'#c07a26',dichte:.55,pos:[-3.9,0,-7.4]});W.baum(B,{art:'kahl',hoehe:5.2,saat:7,pos:[4.8,0,-9.5]});
  return{plaetze:{}}},{});
export function hof(b,{vol=false,sockeKlammer=true,klein=false,gras=2600,waesche=true}={}){const r={};
  b.umgebung('park',{staerke:.5});const U=r.U=himmel(b,vol);b.s.fog=new T.FogExp2('#c3cacc',.022);
  b.licht({sonne:[-2.6,6.0,3.6],farbe:'#f3f1ea',staerke:1.55,umgebung:.72,weite:3.2,ziel:[-.1,.9,0],weich:9,kante:.55,kantenfarbe:'#cfdcea'});b.aufheller(.55,'#e8ecf0');
  r.k=kulisse(b,{licht:false});
  const H=(x,z)=>.035*W.fbm?0:0;const uneben=(x,z)=>.028*sin(x*1.3+z*.7)+.02*sin(x*2.9-z*2.1)-.03;
  W.gelaende(b,{weite:26,tiefe:26,n:70,stoff:'wiese:#a9a878',mitte:[0,0,-6],h:(x,z)=>uneben(x,z),ton:(x,z)=>{const pf=Math.exp(-((x+.45+.08*(1.9-z)*.2)**2)/.10)*(z>-4.5&&z<2.6?1:0);return lerp(.95,.62,pf)*(1-.18*zufall(Math.round(x*3),Math.round(z*3)))}});
  if(gras)W.gras(b,{weite:5.6,tiefe:4.4,mitte:[0,-.025,-1.2],hoehe:.10,anzahl:gras,farbe:['#3b4a20','#8f9650'],aus:(x,z)=>Math.abs(x+.42)<.24&&z<2.1||Math.abs(x-ZX)<.05,blick:[0,0],saat:3});
  // Laub am Boden, treibendes Laub
  const LM=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.8}),farb=(M,s)=>{const c=new T.Color();for(let i=0;i<M.count;i++)M.setColorAt(i,c.set(LAUB[Math.floor(zufall(i,s)*LAUB.length)]).multiplyScalar(lerp(.55,1,zufall(i,s+1))))};
  const L=b.viele(klein?90:260,blattGeo(1),LM,i=>{const x=(zufall(i,41)-.5)*8-.4,z=1.9-zufall(i,42)*6.6;return{p:[x,uneben(x,z)+.035+.03*zufall(i,43),z],r:[(zufall(i,44)-.5)*.9,zufall(i,45)*6.3,(zufall(i,46)-.5)*.9],s:.07+.05*zufall(i,47)}});farb(L,48);
  const FL=b.viele(14,blattGeo(1),LM,(i,t)=>{const D=5.5+2*zufall(i,61),u=((t/D+zufall(i,62))%1+1)%1,x0=-4+5*zufall(i,63),z=.5-4.5*zufall(i,64),wi=r._w||.5;return{p:[x0+u*D*(.55+wi*.8),3.4*(1-u)*(1-.2*u)+.12*sin(t*3+i)+.02,z+.25*sin(t*1.7+i*2)],r:[t*(2+zufall(i,65)*2),t*1.7+i,t*2.3+i],s:.075+.04*zufall(i,66)}});farb(FL,67);
  // Leine
  const N=60,LG=new T.BufferGeometry(),R=6,PO=new Float32Array((N+1)*R*3),NO=new Float32Array((N+1)*R*3),IX=[];for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*R+j,c=i*R+(j+1)%R;IX.push(a,a+R,c,c,a+R,c+R)}LG.setAttribute('position',new T.BufferAttribute(PO,3));LG.setAttribute('normal',new T.BufferAttribute(NO,3));LG.setIndex(IX);const LE=b.netz(LG,b.mat('#e9e4d6',{rau:.7}));LE.frustumCulled=false;
  // Wäsche
  r.tuecher=[];if(waesche){const T1=(o)=>{const m=tuch(b,o);r.tuecher.push(m);return m};
    T1({x:-1.17,b:.46,h:.74,mat:tuchMat(b,'#fff',streifen('hand','#5f8aa0',[[.80,.03,'#e9e4d6'],[.86,.05,'#e9e4d6'],[.10,.03,'#e9e4d6']])),saat:2});
    T1({x:-1.82,b:.80,h:.74,mat:tuchMat(b,'#d9c9a6'),saat:5,form:hemdForm,klammern:[.30,.70]});
    T1({x:-2.95,b:1.30,h:1.45,mat:tuchMat(b,'#e6e6e0'),saat:8,klammern:[.03,.5,.97],nx:34,ny:26});
    // zweite Leine dahinter
    T1({x:-.35,b:.62,h:.62,mat:tuchMat(b,'#fff',karo('karo','#efe7d6','#b5483a')),saat:11,y0:1.93,z0:-2.7});T1({x:-1.35,b:1.05,h:1.25,mat:tuchMat(b,'#fff',streifen('bett','#dfe3e2',Array.from({length:9},(_,i)=>[i/9+.02,.022,'#7f97a3']))),saat:13,y0:1.95,z0:-2.7,klammern:[.04,.5,.96]});T1({x:-2.45,b:.74,h:.72,mat:tuchMat(b,'#7d9a72'),saat:17,y0:1.96,z0:-2.7,form:hemdForm,klammern:[.3,.7]});
    b.rohr([V(-4.2,2.1,-2.7),V(-2,1.94,-2.7),V(-.6,1.93,-2.7),V(ZX+.0,2.02,-2.7)],.0028,b.mat('#e9e4d6',{rau:.7}),{seg:30});b.netz(new T.CylinderGeometry(.04,.045,2.1,14),b.stoff('altholz',{meter:true,farbe:'#8a7a64',hell:1.5}),[ZX+.03,1.05,-2.7])}
  const kl=[];r.tuecher.forEach((m,i)=>m.klammern.forEach(x=>kl.push(i<3?x:{x,y:i===4?1.95:i===5?1.96:1.93,z:-2.7})));if(sockeKlammer){kl.push(SX-.018,SX+.022)}kl.push(-.62,-.40,-.27,.27);r.klemm=klammern(b,kl);
  // Tropfen, die vom Saum fallen
  const TG=new T.SphereGeometry(1,10,8);{const p=TG.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>0){p.setY(i,y*1.7);const k=1-.75*y;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}TG.computeVertexNormals()}
  const WM=r.wasserMat=new T.MeshPhysicalMaterial({color:'#bcd6e2',roughness:.04,metalness:0,transparent:true,opacity:.72,envMapIntensity:2.2,clearcoat:1});r.tropfGeo=TG;
  const quellen=[];r.tuecher.slice(0,3).forEach((m,i)=>{for(let k=0;k<(i===2?6:3);k++)quellen.push([m,.08+.84*zufall(k,i+70)])});r.quellen=quellen;r.nass=1;
  const TR=b.viele(quellen.length*2,TG,WM,(i,t)=>{const q=quellen[i%quellen.length],D=.9+.8*zufall(i,81),u=((t/D+zufall(i,82))%1+1)%1*D,k=Math.floor(t/D+zufall(i,82));if(zufall(i*7+k,83)>r.nass)return null;const p=q[0].unten(q[1],t),h=.25;if(u<h){const s=.0055*(u/h);return{p:[p.x,p.y-.004-.004*u/h,p.z],s:[s,s*1.2,s]}}const f=u-h,y=p.y-.008-4.905*f*f;if(y<.02)return null;const s=.0052;return{p:[p.x,y,p.z],s:[s*.85,s*(1.2+f*1.6),s*.85]}},{schatten:false});
  // Regen, Pfützen: erst wenn gebraucht
  r.setze=(t,{dunkel=.2,wind=.5,nass=.5,last=0,blitz=0,zt=t,tropf=nass}={})=>{r._w=wind;r.nass=tropf;U.dk.value=dunkel;U.zt.value=zt;U.bl.value=blitz;b.sonne.intensity=(1.55*.95)*(1-.62*dunkel)+blitz*1.3;b.sonne.color.set('#f6f0e2').lerp(new T.Color('#b9c8da'),dunkel);b.s.environmentIntensity=.72*(1-.42*dunkel);b.s.fog.color.set('#c9cfcf').lerp(new T.Color('#66727c'),dunkel);
    for(let i=0;i<=N;i++){const x=lerp(LEINE.x0,LEINE.x1,i/N),y=leineY(x,t,last),z=leineZ(x,t);for(let j=0;j<R;j++){const a=j/R*2*PI,n=(i*R+j)*3;NO[n+1]=cos(a);NO[n+2]=sin(a);PO[n]=x;PO[n+1]=y+cos(a)*.0032;PO[n+2]=z+sin(a)*.0032}}LG.attributes.position.needsUpdate=true;LG.attributes.normal.needsUpdate=true;
    r.tuecher.forEach((m,i)=>m.setze(t+i*.37,wind*(i>2?.8:1),nass,last));r.klemm(t,last)};
  r.uneben=uneben;return r}
