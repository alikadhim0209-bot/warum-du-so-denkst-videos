// Halme auf einer Fläche (Fell), übernommen aus 67-phantom-fahrer/tier.js
import {T,V,clamp,zufall} from 'fakten3d';
export function halme(g,o){const p=g.attributes.position,nn=g.attributes.normal,I=g.index.array,nt=I.length/3,cum=new Float32Array(nt),a=V(),b=V(),c=V();let S=0;
  for(let i=0;i<nt;i++){a.fromBufferAttribute(p,I[i*3]);b.fromBufferAttribute(p,I[i*3+1]).sub(a);c.fromBufferAttribute(p,I[i*3+2]).sub(a);let w=b.cross(c).length();if(o.dichte){w*=o.dichte(a.x,a.y,a.z)}S+=w;cum[i]=S}
  const P=[],N=[],CO=[],SI=[],SW=[],X=[],si=g.attributes.skinIndex,sw=g.attributes.skinWeight,d=V(),n=V(),q=V(),r=V(),e=V();let zaehl=0;
  for(let i=0;i<o.n;i++){const t=(i+zufall(i,1))/o.n*S;let lo=0,hi=nt-1;while(lo<hi){const m=(lo+hi)>>1;cum[m]<t?lo=m+1:hi=m}
    let u=zufall(i,2),v=zufall(i,3);if(u+v>1){u=1-u;v=1-v}const w=1-u-v,A=I[lo*3],B=I[lo*3+1],D=I[lo*3+2];
    a.fromBufferAttribute(p,A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(p,B),u).addScaledVector(b.fromBufferAttribute(p,D),v);n.fromBufferAttribute(nn,A).multiplyScalar(w).addScaledVector(b.fromBufferAttribute(nn,B),u).addScaledVector(b.fromBufferAttribute(nn,D),v).normalize();
    let l=o.l(a.x,a.y,a.z,n.x,n.y,n.z);if(!(l>.0004))continue;l*=.7+.6*zufall(i,4);const k=o.kamm(a.x,a.y,a.z,n.x,n.y,n.z);d.set(...k);d.addScaledVector(n,-d.dot(n));if(d.lengthSq()>1e-8)d.normalize();
    const wi=o.wirr??.35;d.addScaledVector(n,o.steh??.6);d.x+=(zufall(i,5)-.5)*wi;d.y+=(zufall(i,6)-.5)*wi;d.z+=(zufall(i,7)-.5)*wi;d.normalize();
    q.crossVectors(d,n);if(q.lengthSq()<1e-6)q.set(1,0,0);q.normalize();if(!o.flach){r.crossVectors(q,d);const f=(zufall(i,8)-.5)*2.2;q.multiplyScalar(Math.cos(f)).addScaledVector(r,Math.sin(f))}
    const br=(typeof o.breit==='function'?o.breit(a.x,a.y,a.z):o.breit)*(.7+.6*zufall(i,9)),kr=o.krumm??.35,co=o.farbe(a.x,a.y,a.z,n.x,n.y,n.z,i),h=.82+.36*zufall(i,10);a.addScaledVector(n,-(o.tief??.001));
    const base=P.length/3;const form=o.feder?[[0,.55],[.5,1],[.85,.75]]:[[0,1],[.55,.8]];
    for(const [s,bb] of form){for(const g1 of [-1,1]){e.copy(a).addScaledVector(d,l*s).addScaledVector(n,-kr*l*s*s).addScaledVector(q,g1*br*.5*bb);P.push(e.x,e.y,e.z);const ab=(o.wurzel??.55)+(1-(o.wurzel??.55))*s;CO.push(co[0]*h*ab,co[1]*h*ab,co[2]*h*ab)}}
    e.copy(a).addScaledVector(d,l).addScaledVector(n,-kr*l);P.push(e.x,e.y,e.z);const sp=o.spitze??1.12;CO.push(co[0]*h*sp,co[1]*h*sp,co[2]*h*sp);
    const m=form.length*2+1;for(let j=0;j<m;j++){N.push(n.x,n.y,n.z);if(si){const M=w>u&&w>v?A:u>v?B:D;for(let z=0;z<4;z++){SI.push(si.array[M*4+z]);SW.push(sw.array[M*4+z])}}}
    for(let j=0;j<form.length-1;j++){const f=base+j*2;X.push(f,f+1,f+2,f+1,f+3,f+2)}X.push(base+m-3,base+m-2,base+m-1);zaehl++}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(N,3));G.setAttribute('color',new T.Float32BufferAttribute(CO,3));if(si){G.setAttribute('skinIndex',new T.Uint16BufferAttribute(SI,4));G.setAttribute('skinWeight',new T.Float32BufferAttribute(SW,4))}G.setIndex(X);return G}
export const fellMat=(x={})=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide,...x});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'))};return m};
