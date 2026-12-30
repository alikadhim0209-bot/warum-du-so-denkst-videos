// Bademantel im Sitzen: Der Schoß wird je Bild als glatte Fläche über die Oberschenkel gelegt, fällt seitlich neben den Beinen herunter und liegt hinten auf der Sitzfläche.
// Nur aus der Knochenlage gerechnet (kein Gedächtnis). Im Stehen, Gehen und Fegen (Oberschenkel hängen) bleibt das Netz unberührt.
import {T,V,lerp,clamp,stufe} from 'fakten3d';
const {sin,cos,abs,PI,hypot,atan2,sqrt,max,min}=Math,G=PI/180;
const NA=120,NR=34,YO=1.16,YV=1.09,YU=.53;// Spalten rundum, Reihen, oberer Rand, ab hier ganz Sitzform, Saum (Ruhelage, m)
const A1=36*G,A2=86*G,A3=128*G;// bis A1 Mitte bis Schenkelkamm, bis A2 Schenkelrundung, bis A3 Seitenbahn, dahinter Rücken
const RT=[[0,.128],[.18,.128],[.38,.120],[.60,.106],[.80,.090],[.95,.081],[1.3,.081]],tab=(L,u)=>{let i=0;while(i<L.length-2&&u>L[i+1][0])i++;return lerp(L[i][1],L[i+1][1],clamp((u-L[i][0])/(L[i+1][0]-L[i][0])))};
const RO=u=>.088-.010*stufe(.55,1,u),LUFT=.013;
export function sitzmantel(b,m){const o=m.teile.mantel,g0=o.geometry,P0=g0.attributes.position,N0=g0.attributes.normal,SI=g0.attributes.skinIndex,SW=g0.attributes.skinWeight,n=P0.count;
  const g=new T.BufferGeometry();for(const k in g0.attributes)g.setAttribute(k,g0.attributes[k]);g.setIndex(g0.index);const pa=new T.BufferAttribute(P0.array.slice(),3),na=new T.BufferAttribute(N0.array.slice(),3);g.setAttribute('position',pa);g.setAttribute('normal',na);for(const q of [o,...o.children])if(q.geometry===g0)q.geometry=g;
  // Ruheform des Schoßes als Radius über Winkel und Höhe
  const I=[];for(let i=0;i<n;i++)if(P0.getY(i)<YO&&abs(P0.getX(i))<.30)I.push(i);
  const nr=NR+1,ix=(c,r)=>((c%NA+NA)%NA)*nr+r,R=new Float32Array(NA*nr),Z=new Float32Array(NA*nr),ca=new Float32Array(I.length),ra=new Float32Array(I.length);
  I.forEach((i,k)=>{ca[k]=(atan2(P0.getX(i),P0.getZ(i))/(2*PI)*NA+NA)%NA;ra[k]=clamp((YO-P0.getY(i))/(YO-YU))*NR;const c=Math.round(ca[k]),r=Math.round(ra[k]),q=ix(c,r);R[q]+=hypot(P0.getX(i),P0.getZ(i));Z[q]++});
  for(let q=0;q<R.length;q++)if(Z[q])R[q]/=Z[q];
  for(let w=0;w<40;w++){let leer=0;const alt=R.slice(),az=Z.slice();for(let c=0;c<NA;c++)for(let r=0;r<nr;r++){const q=ix(c,r);if(az[q])continue;let s=0,k=0;for(const [dc,dr] of [[1,0],[-1,0],[0,1],[0,-1]]){if(r+dr<0||r+dr>NR)continue;const e=ix(c+dc,r+dr);if(az[e]){s+=alt[e];k++}}if(k){R[q]=s/k;Z[q]=1}else leer++}if(!leer)break}
  const glatt=(F,d,mal,fest)=>{const H=new Float32Array(F.length);for(let w=0;w<mal;w++){for(let c=0;c<NA;c++)for(let r=0;r<nr;r++){const f=fest?fest(r):.5,q=ix(c,r)*d,a=ix(c-1,r)*d,e=ix(c+1,r)*d,h=ix(c,max(0,r-1))*d,t=ix(c,min(NR,r+1))*d;for(let k=0;k<d;k++)H[q+k]=F[q+k]*(1-f)+f*(r===NR?(F[a+k]+F[e+k])/2:(F[a+k]+F[e+k]+F[h+k]+F[t+k])/4)}F.set(H)}};glatt(R,1,4);
  const RP=new Float32Array(NA*nr*3);for(let c=0;c<NA;c++)for(let r=0;r<nr;r++){const a=c/NA*2*PI,q=ix(c,r);RP[q*3]=R[q]*sin(a);RP[q*3+1]=lerp(YO,YU,r/NR);RP[q*3+2]=R[q]*cos(a)}
  // Dreibein je Gitterpunkt: rundum, nach unten, außen
  const beine=(F,B)=>{for(let c=0;c<NA;c++)for(let r=0;r<nr;r++){const l=ix(c-1,r)*3,e=ix(c+1,r)*3,h=ix(c,max(0,r-1))*3,t=ix(c,min(NR,r+1))*3,q=ix(c,r)*9;let ax=F[e]-F[l],ay=F[e+1]-F[l+1],az=F[e+2]-F[l+2],dx=F[t]-F[h],dy=F[t+1]-F[h+1],dz=F[t+2]-F[h+2];let w=hypot(ax,ay,az)||1;ax/=w;ay/=w;az/=w;let nx=dy*az-dz*ay,ny=dz*ax-dx*az,nz=dx*ay-dy*ax;w=hypot(nx,ny,nz);if(w<1e-9){nx=0;ny=1;nz=0}else{nx/=w;ny/=w;nz/=w}B[q]=ax;B[q+1]=ay;B[q+2]=az;B[q+3]=ay*nz-az*ny;B[q+4]=az*nx-ax*nz;B[q+5]=ax*ny-ay*nx;B[q+6]=nx;B[q+7]=ny;B[q+8]=nz}return B};
  const RB=beine(RP,new Float32Array(NA*nr*9)),F=new Float32Array(NA*nr*3),FB=new Float32Array(NA*nr*9);
  // je Netzpunkt: Gewichte im Gitter, Abstand von der glatten Fläche, Normale im Dreibein
  const ab=new Float32Array(I.length),nl=new Float32Array(I.length*3),mische=(B,d,k,off,aus,z)=>{const c=Math.floor(ca[k]),r=min(NR-1,Math.floor(ra[k])),fc=ca[k]-c,fr=ra[k]-r,q=[ix(c,r)*d+off,ix(c+1,r)*d+off,ix(c,r+1)*d+off,ix(c+1,r+1)*d+off],w=[(1-fc)*(1-fr),fc*(1-fr),(1-fc)*fr,fc*fr];for(let e=0;e<z;e++)aus[e]=B[q[0]+e]*w[0]+B[q[1]+e]*w[1]+B[q[2]+e]*w[2]+B[q[3]+e]*w[3];return aus};
  {const q=[0,0,0],B=new Float32Array(9);I.forEach((i,k)=>{mische(RP,3,k,0,q,3);mische(RB,9,k,0,B,9);const x=P0.getX(i)-q[0],y=P0.getY(i)-q[1],z=P0.getZ(i)-q[2];ab[k]=clamp(x*B[6]+y*B[7]+z*B[8],-.014,.024);for(let e=0;e<3;e++)nl[k*3+e]=N0.getX(i)*B[e*3]+N0.getY(i)*B[e*3+1]+N0.getZ(i)*B[e*3+2]});
    // Falten der Ruheform über das Netz glätten (Nachbarn je verschweißtem Punkt), sonst kreuzen sich eingerollte Stellen
    const nrV=new Map(),gr=new Int32Array(n).fill(-1);let ng=0;for(const i of I){const s=[P0.getX(i),P0.getY(i),P0.getZ(i)].map(x=>Math.round(x*2e4)).join();if(!nrV.has(s))nrV.set(s,ng++);gr[i]=nrV.get(s)}
    const nb=Array.from({length:ng},()=>new Set()),J=g0.index.array;for(let f=0;f<J.length;f+=3)for(let e=0;e<3;e++){const a=gr[J[f+e]],c=gr[J[f+(e+1)%3]];if(a>=0&&c>=0&&a!==c){nb[a].add(c);nb[c].add(a)}}const NB=nb.map(x=>[...x]);
    const weich=(d,lies,schreib,mal)=>{let A=new Float32Array(ng*d),H=new Float32Array(ng*d);const z=new Float32Array(ng);I.forEach((i,k)=>{const j=gr[i];z[j]++;lies(k).forEach((x,e)=>{A[j*d+e]+=x})});for(let j=0;j<ng;j++)for(let e=0;e<d;e++)A[j*d+e]/=z[j];for(let w=0;w<mal;w++){for(let j=0;j<ng;j++){const l=NB[j];for(let e=0;e<d;e++){let s=0;for(const c of l)s+=A[c*d+e];H[j*d+e]=l.length?A[j*d+e]*.4+.6*s/l.length:A[j*d+e]}}[A,H]=[H,A]}I.forEach((i,k)=>schreib(k,A.subarray(gr[i]*d,gr[i]*d+d)))};
    weich(2,k=>[cos(ca[k]/NA*2*PI),sin(ca[k]/NA*2*PI)],(k,x)=>{ca[k]=(atan2(x[1],x[0])/(2*PI)*NA+NA)%NA},30);weich(1,k=>[ab[k]],(k,x)=>{ab[k]=x[0]},14);weich(3,k=>[nl[k*3],nl[k*3+1],nl[k*3+2]],(k,x)=>{const l=hypot(...x)||1;for(let e=0;e<3;e++)nl[k*3+e]=x[e]/l},6);
    // Übereinanderliegende Bahnen (Überschlag, Futter, Taschen): die untere etwas tiefer, sonst scheint sie durch
    const H=new Float32Array(NA*nr).fill(-1),kk=(k,dc,dr)=>ix(Math.round(ca[k])+dc,clamp(Math.round(ra[k])+dr,0,NR)),tief=new Float32Array(I.length);I.forEach((i,k)=>{const j=kk(k,0,0);H[j]=max(H[j],ab[k])});I.forEach((i,k)=>{let h=ab[k];for(let c=-1;c<2;c++)for(let r=-1;r<2;r++)h=max(h,H[kk(k,c,r)]);tief[k]=stufe(.0008,.0035,h-ab[k])});weich(1,k=>[tief[k]],(k,x)=>{ab[k]=clamp(ab[k],-.005,.014)-.006*x[0]},10)}
  // Gürtelenden an Zwischengelenke hängen
  const knoten=m.gurt.children.slice(1).filter(h=>h.userData.r===undefined),kg=knoten.map(h=>h.scale.clone()),knot=f=>knoten.forEach((h,i)=>{h.scale.copy(kg[i]).multiplyScalar(f);h.updateMatrixWorld(true)});
  const enden=m.gurt.children.filter(h=>h.userData.r!==undefined).map(h=>{const z=new T.Group();z.position.copy(h.position);h.position.set(0,0,0);m.gurt.add(z);z.add(h);return z});
  // Innenseite: im Stehen wie bisher (hell), im Sitzen in Mantelfarbe, sonst steht am Knie ein heller Rand
  const futter=o.children.map(q=>q.material).filter(x=>x?.color).map(x=>[x,x.color.clone()]),FF=new T.Color("#1f5a3c");
  const U=m.schossU;let ruht=true,sig=0;const M=new T.Matrix4(),W=new T.Matrix4(),v=V();
  const rechne=()=>{m.updateMatrixWorld(true);const w=k=>m.k[k].getWorldPosition(V()),pl=w('os_l'),pr=w('os_r'),kl=w('us_l'),kr=w('us_r'),X=pl.clone().sub(pr).setY(0).normalize(),Y=V(0,1,0),ZF=X.clone().cross(Y),sk=m.scale.x;
    const tl=kl.clone().sub(pl),tr=kr.clone().sub(pr),L=tl.length();tl.normalize();tr.normalize();const auf=V().setFromMatrixColumn(m.k.huefte.matrixWorld,1).normalize().y;// kopfüber in der Tonne: keine Sitzform
    const s=stufe(-.80,-.25,min(tl.y,tr.y))*stufe(-.1,.35,min(tl.dot(ZF),tr.dot(ZF)))*stufe(.3,.65,auf);for(const [x,c] of futter)x.color.copy(c).lerp(FF,s);U.a.value*=1-s;U.w.value*=1-s;
    if(s<=0){if(!ruht){pa.array.set(P0.array);na.array.set(N0.array);pa.needsUpdate=na.needsUpdate=true;enden.forEach(z=>{z.quaternion.identity();z.scale.setScalar(1);z.updateMatrixWorld(true)});knot(1);ruht=true}return}ruht=false;
    // Lage der Schenkel: Punkt auf der Oberfläche, q = Spaltenlage, u = Weg am Schenkel, dazu Höhe h über der Achse
    const seat=m.sitz?.y??min(pl.y,pr.y)-.108,sag=(gap,u)=>.014+max(0,gap-.08)*(.25+.55*stufe(.2,1,u));
    const S=[[pr,tr,-1],[pl,tl,1]].map(([p,t,e])=>{const nn=Y.clone().addScaledVector(t,-t.y).normalize(),out=X.clone().multiplyScalar(e).addScaledVector(t,-e*X.dot(t));out.addScaledVector(nn,-out.dot(nn)).normalize();return{p,t,e,n:nn,o:out}});
    const hz=(pl.dot(ZF)+pr.dot(ZF))/2,mitte=pl.clone().add(pr).multiplyScalar(.5),mt=tl.clone().add(tr).normalize();
    const flaeche=(e,a,u,aus)=>{const T_=S[e>0?1:0],ro=RO(u/L)*sk+LUFT,r0=tab(RT,u/L)*sk+LUFT,psi=max(0,u-L)/r0,rt=r0*cos(psi),uu=min(u,L)+r0*sin(psi),c=T_.p.clone().addScaledVector(T_.t,uu);// über dem Knie rollt der Stoff nach unten
      if(a>=A1){const th=min(1,(a-A1)/(A2-A1))*PI/2;return aus.copy(c).addScaledVector(T_.o,ro*sin(th)).addScaledVector(T_.n,rt*cos(th)*1)}
      const O_=S[e>0?0:1],d=O_.p.clone().addScaledVector(O_.t,uu),mi=c.clone().add(d).multiplyScalar(.5),half=c.distanceTo(d)/2,x=a/A1;return aus.copy(mi).lerp(c,x).addScaledVector(T_.n,rt-(sag(half,u/L)+max(0,T_.t.y-.30)*uu*.62)*(.5+.5*cos(PI*x)))};
    const mb=m.k.bauch.matrixWorld.clone().multiply(W.makeTranslation(...m._r('bauch').negate())),mh=m.k.huefte.matrixWorld.clone().multiply(W.makeTranslation(...m._r('huefte').negate())),q1=V(),q2=V(),q3=V(),q4=V();
    const rumpfP=(q,aus)=>{q1.set(RP[q*3],RP[q*3+1],RP[q*3+2]);q2.copy(q1).applyMatrix4(mb);aus.copy(q1).applyMatrix4(mh);return aus.lerp(q2,stufe(.97,1.09,q1.y))};
    const ue=L+.115,A_=V(),B_=V(),C_=V(),D_=V();
    for(let c=0;c<NA;c++){let a=c/NA*2*PI;if(a>PI)a-=2*PI;const e=a<0?-1:1;a=abs(a);const T_=S[e>0?1:0],aq=min(a,A2),phi=stufe(72*G,A3,a)*PI/2,ruecken=stufe(98*G,138*G,a);
      let cr=-1,uc=0,vor=0;for(let r=0;r<nr;r++){rumpfP(ix(c,r),A_);const u=clamp(A_.clone().sub(T_.p).dot(T_.t),0,L*.9);flaeche(e,aq,u,B_);const h=A_.clone().sub(B_).dot(T_.n);if(h<0||r===NR){const f=r?clamp(vor/(vor-h+1e-6)):0;cr=max(0,r-1+f);if(r){rumpfP(ix(c,r-1),C_);C_.lerp(A_,f)}else C_.copy(A_);uc=clamp(C_.clone().sub(T_.p).dot(T_.t),0,L*.9);break}vor=h}
      for(let r=0;r<nr;r++){const q=ix(c,r)*3;if(r<=cr)rumpfP(q/3,A_);else{const f=(r-cr)/(NR-cr),D=lerp(ue-uc,.15,phi/(PI/2)),d=f*D;flaeche(e,aq,uc+d*cos(phi),A_);A_.addScaledVector(Y,-d*sin(phi));// Übergang aus dem Rumpf
          const ue_=1-stufe(0,.30,f);if(ue_>0&&f>0){D_.copy(C_).addScaledVector(T_.t,d*cos(phi)).addScaledVector(Y,-d*sin(phi));A_.lerp(D_,ue_*(1-ruecken))}
          if(ruecken>0){D_.copy(C_).addScaledVector(Y,-d);A_.lerp(D_,ruecken)}}
        F[q]=A_.x;F[q+1]=A_.y;F[q+2]=A_.z}}
    // Stoff legt sich weich, bleibt aber außen vor Schenkeln, Sitzfläche
    const druck=()=>{for(let c=0;c<NA;c++)for(let r=4;r<nr;r++){const q=ix(c,r)*3;A_.set(F[q],F[q+1],F[q+2]);for(const T_ of S){const d=A_.clone().sub(T_.p),u=d.dot(T_.t);if(u<.06||u>L+.10)continue;const x=d.dot(T_.o),y=d.dot(T_.n),ro=RO(u/L)*sk+LUFT*.8,rt=(y>0?tab(RT,u/L)*sk:.080*sk)+LUFT*.8,k=hypot(x/ro,y/rt);if(k<1&&k>.05){A_.addScaledVector(T_.o,x*(1/k-1)).addScaledVector(T_.n,y*(1/k-1))}}
        A_.y=max(A_.y,seat+.008+.065*stufe(.02,.24,A_.dot(ZF)-hz));/* nichts hängt tiefer als die Sitzfläche, auch nicht vor der Stufenkante */F[q]=A_.x;F[q+1]=A_.y;F[q+2]=A_.z}};
    druck();glatt(F,3,3,r=>r<3?0:.5);druck();glatt(F,3,1,r=>r<3?0:.4);druck();beine(F,FB);
    // Gürtelenden auf den Schoß legen
    enden.forEach((z,i)=>{const p=z.getWorldPosition(V()),c=z.position.x<.012?NA-2:2,dv=mt.clone().setY(0).normalize(),d0=p.dot(dv);let k=-.9;for(let r=6;r<nr;r++)for(const e of [c-1,c,c+1]){const q=ix(e,r)*3;A_.set(F[q],F[q+1],F[q+2]);const l=A_.dot(dv)-d0;if(l>.02&&l<.21)k=max(k,(A_.y+.012-p.y)/l)}
      {const f=max(.001,1-s*stufe(.62,.92,k));z.scale.setScalar(f);if(!i)knot(f)}// tief gebeugt steckt der Knoten in der Bauchfalte, die Enden verschwinden darin
      const d=dv.addScaledVector(Y,k).applyQuaternion(m.gurt.getWorldQuaternion(new T.Quaternion()).invert()).normalize();z.quaternion.identity().slerp(new T.Quaternion().setFromUnitVectors(V(0,-1,0),d),s);z.updateMatrixWorld(true)});
    m.skelett.update();const bm=m.skelett.boneMatrices,MW=o.matrixWorld,q=[0,0,0],B=new Float32Array(9),el=M.elements,nv=V(),nt=V();
    I.forEach((i,k)=>{const y=P0.getY(i),gw=s*stufe(YO-.01,YV,y);const j=i*3;if(gw<=0){for(let e=0;e<3;e++){pa.array[j+e]=P0.array[j+e];na.array[j+e]=N0.array[j+e]}return}
      el.fill(0);for(let c=0;c<4;c++){const w_=SW.getComponent(i,c);if(!w_)continue;const h=SI.getComponent(i,c)*16;for(let e=0;e<16;e++)el[e]+=bm[h+e]*w_}M.premultiply(MW);
      v.fromArray(P0.array,j).applyMatrix4(M);mische(F,3,k,0,q,3);mische(FB,9,k,0,B,9);const h=ab[k];v.set(lerp(v.x,q[0]+B[6]*h,gw),lerp(v.y,q[1]+B[7]*h,gw),lerp(v.z,q[2]+B[8]*h,gw));
      const l=nl,z=k*3;nt.set(l[z]*B[0]+l[z+1]*B[3]+l[z+2]*B[6],l[z]*B[1]+l[z+1]*B[4]+l[z+2]*B[7],l[z]*B[2]+l[z+1]*B[5]+l[z+2]*B[8]).normalize();nv.fromArray(N0.array,j).transformDirection(M).lerp(nt,gw);
      W.copy(M).invert();v.applyMatrix4(W);nv.transformDirection(W);pa.array[j]=v.x;pa.array[j+1]=v.y;pa.array[j+2]=v.z;na.array[j]=nv.x;na.array[j+1]=nv.y;na.array[j+2]=nv.z});pa.needsUpdate=na.needsUpdate=true};
  // einmal je Bild, kurz bevor die Bühne zeichnet
  const vor=b.s.onBeforeRender;b.s.onBeforeRender=function(...a){vor?.apply(this,a);if(!m.visible)return;let s=0;for(const k of ['huefte','bauch','os_l','os_r','us_l','us_r','brust']){const e=m.k[k].matrixWorld.elements;for(let i=0;i<16;i++)s=s*1.000731+e[i]*(1+i*.37)}if(s===sig&&!U.a.value)return;sig=s;rechne()}}
