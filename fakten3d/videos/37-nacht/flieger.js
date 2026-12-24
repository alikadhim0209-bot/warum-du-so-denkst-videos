// Neutral weißer Passagierjet (zweistrahlig, ohne Logo), Nase +x. Bauweise wie in videos/30-aschenbecher.
import {T,V,lerp,clamp,malTex} from 'fakten3d';
const PI=Math.PI;
function rumpfTex(){return malTex('n37-rumpf',4096,1024,(g,w,h)=>{g.fillStyle='#f4f5f4';g.fillRect(0,0,w,h);const Y=v=>h*(1-v);g.fillStyle='#cfd4d8';g.fillRect(0,Y(.12),w,h);g.fillRect(0,0,w,Y(.88));g.strokeStyle='rgba(60,60,70,.13)';g.lineWidth=2;for(let i=1;i<26;i++){g.beginPath();g.moveTo(w*i/26,0);g.lineTo(w*i/26,h);g.stroke()}
  for(const s of [0,1]){const vv=a=>s?1-a:a;for(let i=0;i<62;i++){const x=w*(.145+i*.0103);if(Math.abs(x/w-.48)<.012)continue;for(const [bw,bh,f] of [[15,21,'#d6d8d8'],[10,16,'#26313c']]){g.fillStyle=f;g.beginPath();g.roundRect(x-bw/2,Y(vv(.285))-bh/2,bw,bh,5);g.fill()}}for(const x of [.107,.80]){g.strokeStyle='rgba(50,50,50,.5)';g.lineWidth=4;g.strokeRect(w*x-20,Y(vv(.262))-52,40,104)}
    g.fillStyle='#161d24';for(const [x0,x1,a,b2] of [[.022,.031,.40,.485],[.0325,.042,.36,.44],[.0435,.051,.35,.405]]){g.beginPath();g.moveTo(w*x0,Y(vv(a+.012)));g.lineTo(w*x1,Y(vv(a)));g.lineTo(w*x1,Y(vv(b2)));g.lineTo(w*x0,Y(vv(b2-.004)));g.fill()}}})}
const loft=(ringe,zu=true)=>{const n=ringe[0].length,P=[],U=[],I=[];ringe.forEach((r,i)=>r.forEach((p,j)=>{P.push(...p.slice(0,3));U.push(p[3]??i/(ringe.length-1),p[4]??j/(n-1))}));for(let i=0;i<ringe.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j,c=a+n;I.push(a,c,a+1,a+1,c,c+1)}if(zu)for(const i of [0,ringe.length-1])for(let j=1;j<n-2;j++){const a=i*n;i?I.push(a,a+j,a+j+1):I.push(a,a+j+1,a+j)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
const PROFIL=[[1,0],[.8,.028],[.6,.052],[.4,.066],[.25,.066],[.12,.052],[.04,.031],[0,0],[.04,-.022],[.12,-.034],[.25,-.040],[.4,-.040],[.6,-.030],[.8,-.014],[1,0]];
// Schnitte [Vorderkante x,y,z, Tiefe, Dicke]; hoch=true: Seitenleitwerk
const fluegel=(S,hoch)=>loft(S.map(([x,y,z,c,d=1.7])=>PROFIL.map(([a,h])=>hoch?[x-a*c,y,z+h*c*d]:[x-a*c,y+h*c*d,z])));
export function jet(b,art='neu',e){const alt=art==='alt',L=alt?45:37,R=alt?1.88:1.95,g=new T.Group(),N=70,M=48,ri=[];
  for(let i=0;i<=N;i++){const q=i/N,s=q<.4?.16*(q/.4)**2:.16+.84*(q-.4)/.6;const n=clamp(s/.13),h=clamp((s-.63)/.37);let r=R*Math.pow(1-(1-n)**2.1,.60)*(1-.93*h**1.65);const cy=-R*.24*(1-n)**2+R*.62*h**1.7;ri.push(Array.from({length:M+1},(_,j)=>{const a=j/M*2*PI;return[L/2-s*L,cy-Math.cos(a)*r*1.04,Math.sin(a)*r,s,j/M]}))}
  b.netz(loft(ri),new T.MeshPhysicalMaterial({map:rumpfTex(),roughness:.36,metalness:.05,clearcoat:.6,clearcoatRoughness:.2,side:T.DoubleSide}),null,null,g);
  const al=b.mat(alt?'#c3c6c6':'#dfe3e5',{metall:alt?.55:.2,rau:.38,side:T.DoubleSide}),fa=b.mat(alt?'#8a4a2b':'#dfe4e8',{rau:.4,lack:.5,side:T.DoubleSide}),du=b.mat('#23262a',{rau:.5,metall:.5}),me=b.mat('#9a9ea1',{metall:.9,rau:.3});
  const F=alt?[[8.2,-1.05,1.2,11.2],[1.9,-.55,8.4,6.4],[-8.2,.45,21.6,2.7]]:[[4.6,-1.15,1.2,8.2],[1.3,-.6,6.2,4.6],[-4.9,.35,17,1.5]];
  for(const s of [1,-1]){const sp=S=>S.map(([x,y,z,c,d])=>[x,y,z*s,c,d]);b.netz(fluegel(sp(F)),al,null,null,g);const T0=-L/2;b.netz(fluegel(sp([[T0+6.3,1.1,.4,4.6],[T0+2.2,1.5,alt?6.6:6,1.9]])),al,null,null,g)}
  const T0=-L/2;b.netz(fluegel([[T0+10,1.3,0,7.5,1],[T0+7.2,2.6,0,6,1],[T0+2.6,alt?8.6:8,0,2.7,1]],true),fa,null,null,g);
  const vk=z=>{const i=z<F[1][2]?0:1,u=(z-F[i][2])/(F[i+1][2]-F[i][2]);return[lerp(F[i][0],F[i+1][0],u),lerp(F[i][1],F[i+1][1],u)]};
  for(const s of [1,-1])for(const z of alt?[8.6,14.6]:[5.9]){const [x,y]=vk(z),r=alt?.72:1.15,l=alt?4.6:4,yy=y-(alt?1.35:1.45),x1=x+(alt?2.5:2.6);
    b.dreh([[r*.80,0],[r*.98,-.12],[r,-.5],[r*.98,-l*.55],[r*.66,-l]].map(([a,c])=>[a,c]),b.mat(alt?'#d5d6d2':'#f2f3f1',{metall:alt?.4:.1,rau:.35,side:T.DoubleSide}),[x1,yy,z*s],[0,0,-PI/2],{eltern:g,seg:36});b.netz(new T.TorusGeometry(r*.88,r*.10,12,36),me,[x1-.03,yy,z*s],[0,PI/2,0],g);b.zylinder(r*.8,.05,du,[x1-.55,yy,z*s],[0,0,PI/2],{eltern:g,seg:30});b.netz(new T.ConeGeometry(r*.28,.5,20),me,[x1-.3,yy,z*s],[0,0,-PI/2],g);b.netz(new T.ConeGeometry(r*.5,1.1,24),du,[x1-l-.35,yy,z*s],[0,0,PI/2],g);
    b.netz(loft([0,1].map(k=>PROFIL.map(([a,h])=>[lerp(x1-.9,x+.1,k)-a*lerp(2.4,3,k),lerp(yy+r*.8,y+.05,k),z*s+h*2.4]))),al,null,null,g)}
  g.L=L;g.R=R;(e||b.s).add(g);return g}

