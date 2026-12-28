// Der sehr hohe schwarze Filzhut des Sergeanten mit weißer Feder. Ursprung = Mitte des Schweißbands; sitzt auf m.kopf oder liegt in Händen
import {T,V,lerp,clamp,zufall} from 'fakten3d';
const {PI,sin,cos,abs,exp}=Math;
export const HUTH=.36;
export function hut(b){const g=new T.Group(),mt=b.stoff('textil',{farbe:'#1d1c20',meter:.10});mt.side=T.DoubleSide;mt.roughness=1;
  const N=72,PR=[[.001,HUTH-.012],[.050,HUTH],[.082,HUTH-.006],[.094,HUTH-.026],[.090,.25],[.090,.16],[.096,.07],[.1005,.010],[.112,-.004],[.150,-.006],[.186,.004],[.190,.010],[.186,.013],[.150,.004],[.112,.006]],M=PR.length*4,P=[],I=[],U=[];
  const at=u=>{const f=u*(PR.length-1),i=Math.min(PR.length-2,Math.floor(f)),k=f-i,q=j=>PR[clamp(j,0,PR.length-1)|0];return[0,1].map(e=>{const a=q(i-1)[e],c=q(i)[e],d=q(i+1)[e],h=q(i+2)[e];return .5*(2*c+(d-a)*k+(2*a-5*c+4*d-h)*k*k+(3*c-a-3*d+h)*k*k*k)})};
  for(let j=0;j<=M;j++){const [r0,y0]=at(j/M),kr=clamp((r0-.104)/.08);for(let i=0;i<=N;i++){const a=i/N*2*PI,s=sin(a),c=cos(a);let r=Math.max(.0005,r0)*(1+.010*sin(a*2+y0*9)+.006*sin(a*5+y0*31)),y=y0;/* Krempe seitlich hochgeschlagen */const auf=Math.pow(abs(c),1.6)*kr;y+=.085*auf*kr;r-=.050*auf*kr;P.push(c*r*.92,y,s*r*1.10);U.push(i/N*.62,y0+r0)}}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;I.push(a,a+1,a+N+1,a+1,a+N+2,a+N+1)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();const h=new T.Mesh(ge,mt);h.castShadow=h.receiveShadow=true;g.add(h);
  // Band mit kleiner Messingschnalle
  const bg=new T.CylinderGeometry(.0965,.1012,.034,64,1,true),bm=new T.MeshStandardMaterial({color:'#5d7690',roughness:.8,side:T.DoubleSide}),bd=new T.Mesh(bg,bm);bd.scale.set(.935,1,1.115);bd.position.y=.030;bd.castShadow=true;g.add(bd);
  const sch=new T.Mesh(new T.TorusGeometry(.017,.0035,8,4),new T.MeshStandardMaterial({color:'#b48b40',metalness:.75,roughness:.35}));sch.rotation.z=PI/4;sch.position.set(0,.031,.1135);g.add(sch);
  // Feder: gebogener Kiel, viele feine Fahnenstrahlen
  const NB=58,fp=new Float32Array(NB*2*4*3),fi=[],fc=new Float32Array(NB*2*4*3);for(let k=0;k<NB*2;k++){const o=k*4;fi.push(o,o+1,o+2,o+1,o+3,o+2);const w=.86+.14*zufall(k,4);for(let q=0;q<4;q++)fc.set([w,w*.985,w*.95],(o+q)*3)}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(fp,3));fg.setAttribute('color',new T.BufferAttribute(fc,3));fg.setIndex(fi);const fm=new T.Mesh(fg,new T.MeshStandardMaterial({color:'#f4f0e6',roughness:.95,vertexColors:true,side:T.DoubleSide}));fm.castShadow=true;fm.frustumCulled=false;g.add(fm);
  const kp=new T.CatmullRomCurve3([V(0,0,0),V(0,.1,0),V(0,.2,0),V(0,.3,0)]);const kiel=new T.Mesh(new T.CylinderGeometry(.0012,.0026,1,8),new T.MeshStandardMaterial({color:'#e9e2cf',roughness:.7}));g.add(kiel);
  // w = Ausschlag der Feder nach hinten/vorn, z = seitlich
  g.feder=(w=0,z=0)=>{const A=V(.088,.035,-.020);const S=[A,V(.100,.17,-.035+.02*w),V(.103+.25*z*.3,.32,-.075+.09*w),V(.100+.28*z,.435,-.155+.17*w),V(.095+.36*z,.475-.03*abs(w),-.265+.24*w)];kp.points=S;for(let k=0;k<NB;k++){const u=.14+.86*k/(NB-1),p=kp.getPoint(u),q=kp.getPoint(Math.min(1,u+.02)),r=kp.getPoint(Math.max(0,u-.02)),t=q.sub(r).normalize(),sn=V(1,0,.15).normalize(),n=t.clone().cross(sn).normalize(),br=.050*Math.pow(sin(PI*clamp(.10+.88*u)),.7);for(const s of [0,1]){const o=(k*2+s)*12,d=n.clone().multiplyScalar(s?1:-1),l=br*(.86+.28*zufall(k*2+s,7)),e=p.clone().addScaledVector(d,l).addScaledVector(t,l*.72).addScaledVector(sn,(zufall(k,9)-.5)*.022);const h=t.clone().multiplyScalar(.0052);fp.set([p.x-h.x,p.y-h.y,p.z-h.z,p.x+h.x,p.y+h.y,p.z+h.z],o);fp.set([e.x-h.x*.35,e.y-h.y*.35,e.z-h.z*.35,e.x+h.x*.5,e.y+h.y*.5,e.z+h.z*.5],o+6)}}fg.attributes.position.needsUpdate=true;fg.computeVertexNormals();const a=kp.getPoint(0),c=kp.getPoint(.45);kiel.position.copy(a).lerp(c,.5);kiel.scale.y=a.distanceTo(c);kiel.quaternion.setFromUnitVectors(V(0,1,0),c.sub(a).normalize())};g.feder();
  // auf den Kopf einer Figur setzen
  g.auf=(m,{y=.066,z=-.006,kipp=-.10,s=1,roll=0}={})=>{if(g.parent!==m.kopf){m.kopf.add(g)}g.position.set(0,y,z);g.rotation.set(kipp,0,roll);g.scale.setScalar(s)};
  g.raum=()=>{if(g.parent!==b.s)b.s.add(g)};return g}
