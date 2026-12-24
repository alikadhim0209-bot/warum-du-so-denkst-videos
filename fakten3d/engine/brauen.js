// Augenbrauen aus Härchen: Büschelkarten, die auf der Gesichtshaut wurzeln und jeder Mimik folgen (wie der Bart), dazu ein weicher Farbgrund.
// Einbau durch mensch.js: brauenBauen(m,o) -> m.teile.brauen, m.teile.brauengrund. o.brauen 1–12 wählt die Form (BRAUEN), o.brauenfarbe die Farbe.
import * as T from 'three';
import {kopfDaten,wurzeln,Karten,schale,schaleMat,haarMat} from './haare.js';
const {clamp,lerp}=T.MathUtils,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},zf=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
const cache=new Map(),merk=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
// Form in Ruhekoordinaten (dm): innen/aussen = |x| der Enden, dick = halbe Höhe an der stärksten Stelle, bogen = Höhe des Bogens, hoch = Lage, dicht = Härchen, fall = wie weit das äußere Ende abfällt
export const BRAUEN={
 1:{innen:.105,aussen:.563,dick:.027,bogen:.036,hoch:.000,dicht:.85,fall:.062},
 2:{innen:.100,aussen:.568,dick:.032,bogen:.040,hoch:.002,dicht:.95,fall:.066},
 3:{innen:.110,aussen:.553,dick:.023,bogen:.048,hoch:.010,dicht:.80,fall:.070},
 4:{innen:.100,aussen:.548,dick:.030,bogen:.022,hoch:-.004,dicht:.9,fall:.040},
 5:{innen:.110,aussen:.558,dick:.034,bogen:.044,hoch:.004,dicht:1.1,fall:.060},
 6:{innen:.120,aussen:.538,dick:.022,bogen:.030,hoch:.004,dicht:.7,fall:.050},
 7:{innen:.095,aussen:.578,dick:.036,bogen:.030,hoch:.000,dicht:.95,fall:.058},
 8:{innen:.080,aussen:.578,dick:.045,bogen:.030,hoch:-.002,dicht:1.2,fall:.060},
 9:{innen:.070,aussen:.578,dick:.050,bogen:.026,hoch:-.002,dicht:1.3,fall:.058},
 10:{innen:.095,aussen:.568,dick:.040,bogen:.022,hoch:-.004,dicht:1.0,fall:.048},
 11:{innen:.090,aussen:.583,dick:.042,bogen:.038,hoch:.002,dicht:1.05,fall:.066},
 12:{innen:.095,aussen:.572,dick:.033,bogen:.028,hoch:-.002,dicht:1.0,fall:.054}};
const lage=(S,x)=>{const u=(Math.abs(x)-S.innen)/(S.aussen-S.innen),y=7.388+S.hoch+S.bogen*Math.sin(Math.min(1,Math.max(0,u)/.62)*Math.PI/2)-S.fall*ss(.55,1.05,u)**1.2,d=S.dick*(.62+.38*ss(-.02,.22,u))*(1-.66*ss(.45,1.0,u));return[u,y,d]};
export function brauenBauen(m,o){const nr=o.brauen??(o.w||o.alter<13?1:12),kind=ss(15,7,o.alter),S={...(BRAUEN[nr]||BRAUEN[1])},alt=ss(55,80,o.alter),_d=S.dick*=(o.w?.90:.92)*(1-.16*kind),H=kopfDaten(m),G=m.gesicht.geometry,R=G.attributes.ruhe.array;
  const hf=new T.Color(o.haarfarbe),l=.2126*hf.r+.7152*hf.g+.0722*hf.b,f=o.brauenfarbe?new T.Color(o.brauenfarbe):hf.clone().lerp(new T.Color('#2a1a12'),lerp(.30,.10,ss(.05,.45,l))).multiplyScalar(lerp(1.70,.92,ss(.02,.45,l))).multiply(new T.Color(1,lerp(1,.93,ss(.1,.5,l)),lerp(1,.85,ss(.1,.5,l))));
  const tri=merk('btri',()=>{const ix=G.index.array.subarray(0,G.index.teil[0]),t=[];for(let i=0;i<ix.length;i+=3){let ok=1;for(let c=0;c<3;c++){const v=ix[i+c]*3,x=Math.abs(R[v]),y=R[v+1];if(x<.02||x>.70||y<7.27||y>7.56||R[v+2]<.9)ok=0}if(ok)t.push(ix[i],ix[i+1],ix[i+2])}return Uint32Array.from(t)});
  const deck=(x,y)=>{const [u,c,d]=lage(S,x);return ss(-.06,.10,u)*ss(1.06,.80,u)*ss(1.25,.35,Math.abs(y-c)/d)};
  schale(m,'brauengrund',tri,deck,schaleMat(f.clone().multiplyScalar(.9),{dichte:.62*Math.min(1.1,S.dicht)*(1-.40*kind)*(1-.3*alt)}));m.teile.brauengrund.renderOrder=1;
  const g0=merk('brauen'+nr+[kind.toFixed(2),alt.toFixed(2)]+(m.form.nr??=1e6+cache.size),()=>{const K=new Karten();K.glatt=.1;const N=Math.round(7600*S.dicht*(1-.25*kind));
    const W=wurzeln(m,H,tri,N,91,r=>{const [u,c,d]=lage(S,r.ru[0]);if(u<-.03||u>.965)return false;const v=(r.ru[1]-c)/d;r.u=u;r.v=v;r.ein=ss(-.05,.12,u);return Math.abs(v)<1.15-.75*zf(r.i,3)**1.5&&zf(r.i,4)<(.22+.78*ss(-.05,.22,u))*(1-.80*ss(.72,.97,u))});
    W.forEach((r,j)=>{const s=r.ru[0]<0?-1:1,u=clamp(r.u,0,1),w0=lerp(1.25,.30,ss(0,.30,u))-.86*ss(.35,.95,u)-r.v*.34*ss(.05,.3,u)+(zf(r.i,5)-.5)*(.42+.5*alt)*(1-.6*ss(.6,1,u)),L=(.0066+.0034*Math.sin(Math.PI*Math.min(1,u*.9+.12)))*(.70+.55*zf(r.i,6))*(1-.26*kind)*(1+.35*alt*zf(r.i,16)),Q=2,ds=L/Q;
      const e=[Math.cos(w0)*s,Math.sin(w0),0],n=r.n,k=e[0]*n[0]+e[1]*n[1];let d=[e[0]-k*n[0],e[1]-k*n[1],-k*n[2]],p=r.p.map((x,c)=>x+n[c]*.0008);const P=[p],NN=[n],hub=.0010+.0014*zf(r.i,7)*(1+alt);
      for(let i=1;i<=Q;i++){const t=i/Q;d=[d[0]-n[0]*ds/.09,d[1]-.05*t-n[1]*ds/.09,d[2]-n[2]*ds/.09];const h=Math.hypot(...d);d=d.map(x=>x/h);p=p.map((x,c)=>x+d[c]*ds);P.push(p.map((x,c)=>x+n[c]*hub*ss(0,.6,t)));NN.push(n)}
      K.band(P,NN,t=>(.00062+.00016*ss(.024,.042,S.dick))*(1-.86*ss(.25,1,t))*(.7+.6*zf(r.i,9)),7,{id:zf(r.i,11),lage:.45+.55*zf(r.i,12),rund:.12,rolle:(zf(r.i,13)-.5)*.2,v0:.30*zf(r.i,14),r,ao0:.8})});
    return{g:K.fertig(H,{kopfNur:true}),W:K.wurzel}});
  const g=new T.BufferGeometry();for(const n in g0.g.attributes)g.setAttribute(n,g0.g.attributes[n]);g.setIndex(g0.g.index);const p0=g0.g.attributes.position.array,pa=new T.BufferAttribute(p0.slice(),3);g.setAttribute('position',pa);
  const s=m.netzTeil('brauen',g,haarMat(f,{durch:0,glanz:.45,graue:Math.min(.8,(o.graue||0)*.7),wurzelDunkel:.05,ansatz:.15,fern:.16}),{amKopf:true}),F=m.form.fein,ga=G.attributes.position,Wz=g0.W;
  const rechne=()=>{const p=ga.array,a=pa.array;let l=null,x=0,y=0,z=0;for(let i=0;i<Wz.length;i++){const r=Wz[i];if(r!==l){l=r;x=y=z=0;for(let c=0;c<3;c++){const v=r.ecke[c]*3,w=r.gew[c];x+=(p[v]-F[v])*w;y+=(p[v+1]-F[v+1])*w;z+=(p[v+2]-F[v+2])*w}}a[i*3]=p0[i*3]+x;a[i*3+1]=p0[i*3+1]+y;a[i*3+2]=p0[i*3+2]+z}pa.needsUpdate=true};
  s.material.polygonOffset=true;s.material.polygonOffsetFactor=-6;s.material.polygonOffsetUnits=-12;s.castShadow=false;s.receiveShadow=true;m.mitMimik.push({mesh:s,rechne});return s}
