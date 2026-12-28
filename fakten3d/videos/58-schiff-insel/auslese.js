// 58 Rechenzeit: Bäume und Büsche, die weder im Bild noch im Schattenfeld der Sonne stehen, für dieses Bild weglassen. Ändert keinen Bildpunkt.
import {T,V} from 'fakten3d';
export function auslese(b,gruppen){const L=[];for(const g of gruppen)g?.traverse(o=>{if(o.isInstancedMesh&&o.count>1&&!L.some(l=>l.o===o)){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();L.push({o,n:o.count,M:o.instanceMatrix.array.slice(),F:o.instanceColor?.array.slice()})}});
  const fr=new T.Frustum(),P=new T.Matrix4(),m=new T.Matrix4(),w=new T.Matrix4(),k=new T.Sphere(),z=V(),p=V(),q=V();
  (b.weltTicks||(b.weltTicks=[])).push(()=>{const c=b.cam;b.s.updateMatrixWorld(true);c.updateMatrixWorld();fr.setFromProjectionMatrix(P.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
    const s=b.sonne,sc=s&&s.castShadow?s.shadow.camera:null;let W=0;if(sc){s.getWorldPosition(p);s.target.getWorldPosition(q);z.copy(q).sub(p).normalize();W=sc.right*1.05}
    for(const {o,n,M,F} of L){const A=o.instanceMatrix.array,C=o.instanceColor?.array,g=o.geometry.boundingSphere;let j=0;for(let i=0;i<n;i++){m.fromArray(M,i*16);w.multiplyMatrices(o.matrixWorld,m);k.copy(g).applyMatrix4(w);k.radius=k.radius*1.15+.3;let da=fr.intersectsSphere(k);if(!da&&sc&&o.castShadow){q.copy(k.center).sub(p);const t=q.dot(z);da=q.lengthSq()-t*t<(W*1.4143+k.radius)**2}
        if(da){if(j!==i||A[j*16]!==M[i*16]||A[j*16+12]!==M[i*16+12]||A[j*16+14]!==M[i*16+14])for(let e=0;e<16;e++)A[j*16+e]=M[i*16+e];if(C)for(let e=0;e<3;e++)C[j*3+e]=F[i*3+e];j++}}
      o.count=j;o.visible=j>0;o.instanceMatrix.needsUpdate=true;if(C)o.instanceColor.needsUpdate=true;for(const v of o.children)if(v.name==='vorlauf')v.count=j}})}
