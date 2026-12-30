// Daumen- und Zeigefingerkuppe an einen Punkt
import {T,V} from 'fakten3d';
export function kneif(m,n,Z,op,w={}){const h=Z.clone().addScaledVector(op.finger.clone().normalize(),-.13*m.scale.x);for(let i=0;i<5;i++){m.hand(n,h,op);m.finger(n,.5,{zei:.42,mit:.52,rin:.75,kle:.8,dau:.35,...w});m.updateMatrixWorld(true);if(i<4){const sp=(a,c)=>{const A=m.k[a+'3_'+n].getWorldPosition(V()),B=m.k[a+'2_'+n].getWorldPosition(V());return A.clone().add(A.clone().sub(B).setLength(.018*m.scale.x))};h.add(Z.clone().sub(sp('zei').add(sp('dau')).multiplyScalar(.5)))}}return h}

// Zettel klemmen: Hand steht schon (m.hand). Finger gestreckt HINTER dem Blatt, Daumen davor. Liefert die Lage des Blattes und setzt sie
export function klemm(m,n,z,{f=.10,dau,hoch=.098,seit=0,roll=.22,welle=.08,t=0,halb=.107,setze=true}={}){
  const fi=d=>{m.finger(n,f,{zei:f,mit:f,rin:f+.02,kle:f+.05,dau:d,spreiz:.05});m.updateMatrixWorld(true)},sp=a=>{const A=m.k[a+'3_'+n].getWorldPosition(V()),B=m.k[a+'2_'+n].getWorldPosition(V());return A.clone().add(A.clone().sub(B).setLength(.020*m.scale.x))};
  const h0=m.handpunkt(n,0,0),N=m.handpunkt(n,0,1).sub(h0).normalize(),F=m.handpunkt(n,1,0).sub(h0).normalize();fi(.3);
  let e=-9;for(const a of ['zei','mit','rin','kle'])e=Math.max(e,sp(a).sub(h0).dot(N),m.k[a+'2_'+n].getWorldPosition(V()).sub(h0).dot(N));e+=.013;
  let best=.3,g=9;if(dau===undefined){for(let i=0;i<=22;i++){const d=-.6+i*.09;fi(d);const q=Math.abs(sp('dau').sub(h0).dot(N)-e-.011);if(q<g){g=q;best=d}}}else best=dau;fi(best);
  const Q=sp('mit').add(sp('zei')).multiplyScalar(.5),X=F.clone().cross(N),k=z.scale.y;const P=Q.clone().addScaledVector(N,e-Q.clone().sub(h0).dot(N)).addScaledVector(F,halb*k-hoch).addScaledVector(X,seit);
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X,F,N));if(setze){z.position.copy(P);z.quaternion.copy(q);z.form({roll,welle,t});z.updateMatrixWorld(true)}return{P,q,N,F,X}}
