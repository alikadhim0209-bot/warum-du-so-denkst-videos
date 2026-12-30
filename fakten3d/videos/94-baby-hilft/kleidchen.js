// Latzkleid: Der Latz mit Trägern kommt vom Baukasten, ab der Taille fällt ein eigener, glatter Rock. Stehend wird er aus Taille, Hüfte und Knien gerechnet, in Hocke und Sitz liegt er wie Stoff über Becken und Beinen und fällt an den Knien herab (lege)
import {T,V,lerp,clamp,stufe} from 'fakten3d';import {patch} from './patch.js';
const {PI,sin,cos,abs,exp,sqrt,pow}=Math;
const cordTex=()=>{const n=32,d=new Uint8Array(n*4*4);for(let y=0;y<4;y++)for(let x=0;x<n;x++){const h=pow(abs(sin(x/n*PI)),.6),i=(y*n+x)*4;d[i]=d[i+1]=d[i+2]=255*h;d[i+3]=255}const t=new T.DataTexture(d,n,4);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.repeat.set(92,1);t.anisotropy=8;t.needsUpdate=true;return t};
export function latzkleid(m,farbe,{taille=1.015}={}){
  for(const o of [m.teile.latzhose,...m.teile.latzhose.children])if(o.isMesh&&!Array.isArray(o.material))patch(o,'latzkleid94',`if(vTa.y<${(taille-.012).toFixed(3)})discard;`);
  for(const o of [m.teile.pullover,...m.teile.pullover.children])if(o.isMesh&&!Array.isArray(o.material))patch(o,'kurz94','if(vTa.y<.955&&abs(vTa.x)<.235)discard;');
  const NU=120,NV=30,NI=10,NZ=NV+NI+1,P=new Float32Array((NU+1)*NZ*3),U=[],I=[];for(let j=0;j<NZ;j++)for(let i=0;i<=NU;i++)U.push(i/NU,j/NV);for(let j=0;j<NZ-1;j++)for(let i=0;i<NU;i++){const a=j*(NU+1)+i;I.push(a,a+NU+1,a+1,a+1,a+NU+1,a+NU+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
  const c=new T.Color(farbe),mt=new T.MeshPhysicalMaterial({color:c,roughness:.95,bumpMap:cordTex(),bumpScale:.7,sheen:.3,sheenRoughness:.7,sheenColor:c.clone().lerp(new T.Color('#fff'),.45),side:T.DoubleSide});
  const uF={value:0};mt.onBeforeCompile=s=>{s.uniforms.uF=uF;s.vertexShader='varying vec2 vRo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRo=uv;');s.fragmentShader='uniform float uF;varying vec2 vRo;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n{float y=vRo.y;float na=exp(-pow((y-.045)/.004,2.))+exp(-pow((y-.945)/.004,2.));diffuseColor.rgb*=1.-.22*na*step(.45,fract(vRo.x*130.));float ri=vRo.x*92.,rs=1.-smoothstep(.25,.7,fwidth(ri));diffuseColor.rgb*=1.-uF*(.20*rs*pow(abs(cos(ri*3.14159)),6.)+.20*smoothstep(.45,.9,min(y,1.))*smoothstep(.3,-1.,sin(vRo.x*69.115)));if(y>1.001)diffuseColor.rgb*=mix(.97,.88,clamp((y-1.)*6.,0.,1.));}`)};mt.customProgramCacheKey=()=>'rock94b';
  const o=new T.Mesh(g,mt);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.name='rock';m.add(o);m.rock=o;
  const rest=n=>m._r(n),an=(n,p)=>m.k[n].localToWorld(p.clone().sub(rest(n)));const pW=V(0,taille,.038),pH=V(0,.79,.040);
  const inv=new T.Matrix4(),v=V();
  // Stoff über den Beinen: je Längsbahn der Schnitt durch Becken und Beine (Kugeln), darüber liegt der Stoff, ab der äußersten Stelle fällt er senkrecht
  const LANG=.62,LUFT=.023,NR=40,Q=new Float32Array((NU+1)*(NV+1)*3),Q2=new Float32Array(Q.length);
  const lege=(wL,{sk,W,H,Hu,ol,or,kl,kr,X,boden,inv})=>{const fl=m.k.fu_l.getWorldPosition(V()),fr=m.k.fu_r.getWorldPosition(V()),B=[],ku=(p,r)=>B.push([(p.x-W.x)/sk,(p.y-boden)/sk,(p.z-W.z)/sk,r+LUFT]);
    const Xw=X.clone().setY(0).normalize();for(const x of [-.035,0,.035]){ku(H.clone().addScaledVector(Xw,x*sk),.198);ku(H.clone().lerp(W,.5).addScaledVector(Xw,x*.4*sk),.196)}
    for(let k=-4;k<=4;k++){const q=k/4,l=(q+1)/2,sa=(1-q*q);for(let i=1;i<=14;i++){const u=i/14,ob=u<=.6,z=ob?u/.6:(u-.6)/.4*.78,p=ob?or.clone().lerp(kr,z).lerp(ol.clone().lerp(kl,z),l):kr.clone().lerp(fr,z).lerp(kl.clone().lerp(fl,z),l),r=ob?lerp(.094,.096,z):lerp(.096,.128,stufe(.15,.6,z));p.y-=.115*sa*(ob?z:1)*sk;ku(p,r)}}
    const hH=(H.y-boden)/sk,frei=.010+.25*stufe(.18,.31,hH),y0=(W.y-boden)/sk,rr=new Float32Array(NR+1),hh=new Float32Array(NR+1),hu=new Float32Array(NR+1);
    for(let i=0;i<=NU;i++){const k0=i*3;v.set(P[k0],P[k0+1],P[k0+2]).applyMatrix4(m.matrixWorld);let px=(v.x-W.x)/sk,pz=(v.z-W.z)/sk,py=(v.y-boden)/sk;const r0=Math.hypot(px,pz)||1e-4,dx=px/r0,dz=pz/r0;let rm=r0+.004;const K=[];
      for(const [x,y,z,R] of B){const a=x*dx+z*dz,q=x*dz-z*dx,e=R*R-q*q;if(e<=0)continue;const ro=sqrt(e);K.push(a,y,ro);if(a+ro>rm)rm=a+ro}
      rm=Math.min(rm,r0+LANG);for(let n=0;n<=NR;n++){const u=n/NR,r=lerp(r0,rm,1-(1-u)*(1-u));let h=-9;for(let c=0;c<K.length;c+=3){const e=K[c+2]**2-(r-K[c])**2;if(e>=-1e-6)h=Math.max(h,K[c+1]+sqrt(Math.max(0,e)))}rr[n]=r;hh[n]=n?h:py}
      // obere Hülle, dann weich auf den Schoß gesenkt
      const st=[0];for(let n=1;n<=NR;n++){if(hh[n]<-1)continue;while(st.length>1){const b=st[st.length-1],a=st[st.length-2];if((hh[b]-hh[a])*(rr[n]-rr[a])<=(hh[n]-hh[a])*(rr[b]-rr[a]))st.pop();else break}st.push(n)}
      for(let s=0;s<st.length-1;s++){const a=st[s],b=st[s+1];for(let n=a;n<=b;n++)hu[n]=lerp(hh[a],hh[b],(rr[n]-rr[a])/Math.max(1e-6,rr[b]-rr[a]))}for(let n=st[st.length-1];n<=NR;n++)hu[n]=hh[st[st.length-1]];
      const L=[[r0,py]];for(let n=1;n<=NR;n++)L.push([rr[n],hh[n]<-1?hu[n]:lerp(hu[n],hh[n],.6)]);
      const ye=L[NR][1],tief=Math.max(0,ye-frei);for(let n=1;n<=16;n++){const f=tief*n/16;L.push([rm+.02*f,ye-f])}
      const S=[0];for(let n=1;n<L.length;n++)S.push(S[n-1]+Math.hypot(L[n][0]-L[n-1][0],L[n][1]-L[n-1][1]));const G=Math.min(LANG,S[S.length-1]);let c=0;const w=i/NU*2*PI;
      for(let j=0;j<=NV;j++){const s=G*j/NV;while(c<L.length-2&&S[c+1]<s)c++;const u=clamp((s-S[c])/Math.max(1e-6,S[c+1]-S[c])),r=lerp(L[c][0],L[c+1][0],u),y=lerp(L[c][1],L[c+1][1],u),fa=stufe(-.10,.14,s-S[NR]),f=r+fa*(.004+.024*sin(w*11)+.012*sin(w*7+1)),k=(j*(NU+1)+i)*3;Q[k]=dx*f;Q[k+1]=y;Q[k+2]=dz*f}}
    // glätten: quer und längs, Taille bleibt fest
    for(let n=0;n<5;n++){for(let j=1;j<=NV;j++)for(let i=0;i<=NU;i++)for(let c=0;c<3;c++){const at=(jj,ii)=>Q[(jj*(NU+1)+(ii+NU)%NU)*3+c],q=at(j,i),la=j<NV?(at(j-1,i)+at(j+1,i))/2:q;Q2[(j*(NU+1)+i)*3+c]=.4*q+.3*la+.15*(at(j,i-1)+at(j,i+1))}Q.set(Q2.subarray((NU+1)*3),(NU+1)*3)}
    const ax=(Hu.x-W.x)/sk,ay=(Hu.y-boden)/sk,az=(Hu.z-W.z)/sk;
    for(let j=0;j<NZ;j++)for(let i=0;i<=NU;i++){const q=j>NV?(j-NV)/NI:0,jj=j>NV?NV*(1-.55*q):j,ja=Math.floor(jj),jb=Math.min(NV,ja+1),f=jj-ja,ka=(ja*(NU+1)+i)*3,kb=(jb*(NU+1)+i)*3,z=q?.03+.97*q*q:0,k=(j*(NU+1)+i)*3;
      const x=lerp(lerp(Q[ka],Q[kb],f),ax,z),y=Math.max(.004,lerp(lerp(Q[ka+1],Q[kb+1],f),ay,z)),c=lerp(lerp(Q[ka+2],Q[kb+2],f),az,z);v.set(W.x+x*sk,boden+y*sk,W.z+c*sk).applyMatrix4(inv);P[k]=lerp(P[k],v.x,wL);P[k+1]=lerp(P[k+1],v.y,wL);P[k+2]=lerp(P[k+2],v.z,wL)}};
  m.rockNeu=()=>{const sk=m.scale.x,W=an('bauch2',pW).lerp(an('brust1',pW),.4),H=an('huefte',pH),kl=m.k.us_l.getWorldPosition(V()),kr=m.k.us_r.getWorldPosition(V()),ol=m.k.os_l.getWorldPosition(V()),or=m.k.os_r.getWorldPosition(V());const Kn=kl.clone().add(kr).multiplyScalar(.5),Hu=ol.clone().add(or).multiplyScalar(.5),D=Kn.clone().sub(Hu),L=D.length();D.normalize();const bieg=clamp(1+D.dot(W.clone().sub(H).normalize()));// 0 = gerade, 1 = Knie quer vor dem Bauch
    const En=H.clone().lerp(Hu,.6).addScaledVector(D,L*(1.04+.10*bieg));En.y-=.06*sk*bieg;
    const X=V(1,0,0).applyQuaternion(m.k.huefte.getWorldQuaternion(new T.Quaternion())),KX=kl.clone().sub(kr),spr=abs(KX.dot(X))/2/sk;
    const Z0=V(0,0,1).applyQuaternion(m.k.huefte.getWorldQuaternion(new T.Quaternion())),bp=s=>{const a=(1-s)*(1-s),q=2*s*(1-s),e=s*s;return V(W.x*a+H.x*q+En.x*e,W.y*a+H.y*q+En.y*e,W.z*a+H.z*q+En.z*e)};inv.copy(m.matrixWorld).invert();const kd=KX.clone().addScaledVector(X,-KX.dot(X)).multiplyScalar(.5);
    const boden=m.position.y+.010;
    const wL=stufe(.12,.42,bieg);uF.value=wL;
    for(let j=0;j<NZ;j++){const inn=j>NV,qk=(j-NV)/NI,s=inn?1+lerp(-.035*qk,.17*sin(qk*PI/2),bieg):j/NV,eng=inn?lerp(Math.max(0,.97-pow((j-NV-1)/(NI-1),2)),Math.max(0,cos(qk*PI/2)),bieg):1;const C=bp(s),t=bp(s+.01).sub(bp(Math.max(-.001,s-.01))).normalize(),N=t.clone().cross(X).normalize();if(N.dot(Z0)<0&&bieg<.4)N.negate();const h=stufe(0,.36,s),e=stufe(.30,1,s),mid=exp(-(((s-.5)/.22)**2))*bieg;
      const a=lerp(lerp(.182,.240,h),spr+.118,e)+.012*sin(s*PI),vo=lerp(lerp(.214,.232,h),.118+.045*(1-bieg)+.096*bieg,e)-.05*mid,hi=lerp(lerp(.206,.205,h),.125+.050*(1-bieg),e);
      for(let i=0;i<=NU;i++){const w=i/NU*2*PI,cw=cos(w),sw=sin(w),fa=1+(.030*e*(.5+.5*sin(w*11))+.012*e*sin(w*5+1))*(1-.35*bieg);const ex=.86,cx=Math.sign(cw)*pow(abs(cw),ex)*a*fa*eng,cn=Math.sign(sw)*pow(abs(sw),ex)*(sw>0?vo:hi)*fa*eng;
        v.copy(C).addScaledVector(X,cx*sk).addScaledVector(N,cn*sk).addScaledVector(kd,clamp(cx/Math.max(.05,spr),-1.2,1.2)*e);if(v.y<boden)v.y=boden+(j/NZ)*.002;v.applyMatrix4(inv);const k=(j*(NU+1)+i)*3;P[k]=v.x;P[k+1]=v.y;P[k+2]=v.z}}
    if(wL>0)lege(wL,{sk,W,H,Hu,ol,or,kl,kr,X,boden,inv});
    g.attributes.position.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<NZ;j++){const a=j*(NU+1),b=a+NU,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}return m};
  // nur einmal je gezeichnetem Bild: die Bühne ruft updateMatrixWorld der Szene ohne Zwang auf
  const alt=m.updateMatrixWorld;let ks='';m.updateMatrixWorld=function(f){alt.call(this,f);if(m._imRock)return;let k='';for(const n of ['huefte','brust1','us_l','us_r']){const e=m.k[n].matrixWorld.elements;k+=e[12].toFixed(4)+e[13].toFixed(4)+e[14].toFixed(4)+e[8].toFixed(3)}if(k===ks)return;ks=k;m._imRock=1;m.rockNeu();m._imRock=0};
  // Strumpfhose: glatte Beine zwischen Rocksaum und Stiefel, an den Beinknochen befestigt
  for(const s of ['l','r'])for(const [a,c2,r0,r1] of [['os_','us_',.088,.068],['us_','fu_',.068,.036]]){const A=rest(a+s),B=rest(c2+s),d=B.clone().sub(A),l=d.length(),pr=[];for(let i=0;i<=20;i++){const u=i/20,r=a==='us_'?lerp(r0,.046,stufe(0,.26,u)):lerp(r0,r1,u)+.006*sin(u*PI);pr.push(new T.Vector2(r,-u*l))}for(let i=1;i<=6;i++)pr.push(new T.Vector2(r1*cos(i/6*PI/2),-l-r1*sin(i/6*PI/2)));const q=new T.Mesh(new T.LatheGeometry(pr.reverse(),24),strumpfMat());q.quaternion.setFromUnitVectors(V(0,-1,0),d.normalize());q.castShadow=q.receiveShadow=true;if(a==='us_')q.position.z=-.012;m.k[a+s].add(q)}
  return m}
let SM;const strumpfMat=()=>SM??=new T.MeshStandardMaterial({color:'#fff0cc',roughness:.95,bumpMap:cordTex(),bumpScale:.25,side:T.DoubleSide});
