// Kleine SDF-Werkstatt: Formeln -> glatte Netze (Surface Nets). x rechts, y oben, z nach vorn. Meter.
import * as T from 'three';
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
export const smax=(a,b,k)=>-smin(-a,-b,k);
export const kugel=(x,y,z,c,r)=>Math.hypot(x-c[0],y-c[1],z-c[2])-r;
export const ellipsoid=(x,y,z,c,r)=>{const px=(x-c[0])/r[0],py=(y-c[1])/r[1],pz=(z-c[2])/r[2];const k0=Math.hypot(px,py,pz),k1=Math.hypot(px/r[0],py/r[1],pz/r[2]);return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1};
export const kapsel=(x,y,z,a,b,ra,rb=ra)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];let h=(px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz);h=h<0?0:h>1?1:h;return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(ra+(rb-ra)*h)};
export const quader=(x,y,z,c,h,r)=>{const qx=Math.abs(x-c[0])-h[0]+r,qy=Math.abs(y-c[1])-h[1]+r,qz=Math.abs(z-c[2])-h[2]+r;return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r};
const H=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647);n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295};
export const rausch=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let u=x-X,v=y-Y,w=z-Z;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const L=(a,b,t)=>a+(b-a)*t;return L(L(L(H(X,Y,Z),H(X+1,Y,Z),u),L(H(X,Y+1,Z),H(X+1,Y+1,Z),u),v),L(L(H(X,Y,Z+1),H(X+1,Y,Z+1),u),L(H(X,Y+1,Z+1),H(X+1,Y+1,Z+1),u),v),w)*2-1};
// f(x,y,z)->Abstand, box=[[minx,miny,minz],[maxx,maxy,maxz]], s=Zellgröße. Liefert indizierte BufferGeometry mit Normalen aus der Formel.
export function netz(f,box,s){
  const [mi,ma]=box,n=[0,1,2].map(i=>Math.ceil((ma[i]-mi[i])/s)+1),[nx,ny,nz]=n,d=new Float32Array(nx*ny*nz);
  const B=5,gr=s*B*.87*1.55;for(let k0=0;k0<nz;k0+=B)for(let j0=0;j0<ny;j0+=B)for(let i0=0;i0<nx;i0+=B){const m=f(mi[0]+(i0+2)*s,mi[1]+(j0+2)*s,mi[2]+(k0+2)*s),fern=Math.abs(m)>gr;
    for(let k=k0;k<Math.min(nz,k0+B);k++)for(let j=j0;j<Math.min(ny,j0+B);j++)for(let i=i0;i<Math.min(nx,i0+B);i++)d[i+nx*(j+ny*k)]=fern?m:f(mi[0]+i*s,mi[1]+j*s,mi[2]+k*s)}
  const id=new Int32Array(nx*ny*nz).fill(-1),P=[],I=[];const o=(i,j,k)=>i+nx*(j+ny*k);
  const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],v=new Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let m=0;for(let c=0;c<8;c++){v[c]=d[o(i+(c&1),j+((c>>1)&1),k+(c>>2))];if(v[c]<0)m|=1<<c}
    if(m===0||m===255)continue;let x=0,y=0,z=0,a=0;
    for(const [p,r] of E){if((v[p]<0)===(v[r]<0))continue;const t=v[p]/(v[p]-v[r]);x+=(p&1)+((r&1)-(p&1))*t;y+=((p>>1)&1)+(((r>>1)&1)-((p>>1)&1))*t;z+=(p>>2)+((r>>2)-(p>>2))*t;a++}
    id[o(i,j,k)]=P.length/3;P.push(mi[0]+(i+x/a)*s,mi[1]+(j+y/a)*s,mi[2]+(k+z/a)*s)}
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=d[o(i,j,k)]<0;
    const Q=(A,B,C,D,b)=>{if(A<0||B<0||C<0||D<0)return;b?I.push(A,B,C,A,C,D):I.push(A,C,B,A,D,C)};
    if(a!==d[o(i+1,j,k)]<0)Q(id[o(i,j-1,k-1)],id[o(i,j,k-1)],id[o(i,j,k)],id[o(i,j-1,k)],a);
    if(a!==d[o(i,j+1,k)]<0)Q(id[o(i-1,j,k-1)],id[o(i-1,j,k)],id[o(i,j,k)],id[o(i,j,k-1)],a);
    if(a!==d[o(i,j,k+1)]<0)Q(id[o(i-1,j-1,k)],id[o(i,j-1,k)],id[o(i,j,k)],id[o(i-1,j,k)],a)}
  const g=new T.BufferGeometry(),pos=new Float32Array(P),nor=new Float32Array(P.length),e=s*.6;
  for(let i=0;i<P.length;i+=3){const x=pos[i],y=pos[i+1],z=pos[i+2];let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;nor[i]=a;nor[i+1]=b;nor[i+2]=c;const h=f(x,y,z)*.8;if(Math.abs(h)<s){pos[i]-=a*h;pos[i+1]-=b*h;pos[i+2]-=c*h}}
  g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));g.setIndex(I);return g}
// Scheitelfarben: fn(x,y,z,nx,ny,nz)->T.Color oder [r,g,b] (linear)
export function faerben(g,fn){const p=g.attributes.position,n=g.attributes.normal,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const q=fn(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i));if(q.isColor)q.toArray(c,i*3);else c.set(q,i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return g}
