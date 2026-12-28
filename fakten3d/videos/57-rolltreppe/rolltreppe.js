// Rolltreppe aus Stufen auf einer Bahn: eben, Bogen, 30 Grad Schräge, Bogen, eben. Kamm unten bei z=0, Lauf nach -z.
import {T,V,lerp,clamp,zufall} from 'fakten3d';
import * as W from 'welt';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
export const HOCH=4.2,TEIL=.405,TIEF=.40,HX=.47,HH=.98,XL=-.80,XR=.80,SB=.80;   // Höhe, Stufenabstand auf der Bahn, Trittiefe, Handlauf seitlich und hoch, Mitte links/rechts, Stufenbreite
const F=.85,R=1.6,A=PI/6,LB=R*A,LS=(HOCH-2*R*(1-cos(A)))/sin(A);
export const LANG=2*F+2*LB+LS;
// Bahn: Strecke s -> [z,y,Neigung]
export function bahn(s){if(s<=F)return[-s,0,0];let q=s-F,z=-F;if(q<=LB){const a=q/R;return[z-R*sin(a),R*(1-cos(a)),a]}z-=R*sin(A);let y=R*(1-cos(A));q-=LB;if(q<=LS)return[z-q*cos(A),y+q*sin(A),A];z-=LS*cos(A);y+=LS*sin(A);q-=LS;if(q<=LB){const a=A-q/R;return[z-R*(sin(A)-sin(a)),y+R*(cos(a)-cos(A)),a]}z-=R*sin(A);q-=LB;return[z-q,HOCH,0]}
export const ZO=bahn(LANG)[0];
// Tritthöhe an der Stelle z bei Bahnversatz weg (vorderste passende Stufe); liefert {y,z:Vorderkante,s}
export function tritt(z,weg=0){let b=null;const o=((weg%TEIL)+TEIL)%TEIL;for(let i=-1;i<LANG/TEIL+1;i++){const s=i*TEIL+o,[zn,y]=bahn(s);if(z<=zn+.001&&z>=zn-TIEF-.001&&(!b||y>b.y))b={y,z:zn,s}}return b||{y:z>0?0:HOCH,z,s:0}}
const RIPPE=.0125;
function stufeGeo(grob){const P=[],N=[],C=[],I=[];const vier=(a,b,c,d,n,f)=>{const v=P.length/3;for(const p of [a,b,c,d]){P.push(...p);N.push(...n);C.push(...f)}I.push(v,v+1,v+2,v,v+2,v+3)};const col=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
  const ME=col('#8f9498'),TI=col('#33373b'),GE=col('#e8b21c'),RI=col('#7d8286');const n=Math.round(SB/RIPPE),h=.009;
  // Tritt: Rippen in Laufrichtung, gelbe Ränder an beiden Seiten und an der Vorderkante
  for(let i=0;i<n;i++){const x=-SB/2+i*RIPPE,b=RIPPE*.55,rand=Math.abs(x+RIPPE/2)>SB/2-.045,f=rand?GE:ME,x1=x+b,x2=x+RIPPE;for(const [z0,z1,g] of rand?[[0,-TIEF,GE]]:[[0,-.035,GE],[-.035,-TIEF,ME]]){vier([x,0,z0],[x1,0,z0],[x1,0,z1],[x,0,z1],[0,1,0],g);vier([x1,-h,z0],[x2,-h,z0],[x2,-h,z1],[x1,-h,z1],[0,1,0],TI)}
    if(!grob){vier([x1,-h,0],[x1,-h,-TIEF],[x1,0,-TIEF],[x1,0,0],[1,0,0],rand?GE:RI);vier([x,-h,-TIEF],[x,-h,0],[x,0,0],[x,0,-TIEF],[-1,0,0],rand?GE:RI)}
    // Setzstufe: gebogen nach hinten, gerippt
    const K=[0,.05,.10,.15,.2026,.24].map(y=>[-y,-.053*(y/.2026)**2]);for(let k=0;k<K.length-1;k++){const [y0,q0]=K[k],[y1,q1]=K[k+1],l=Math.hypot(y1-y0,q1-q0),nn=[0,(q1-q0)/l*-1*0-.0,1];vier([x,y1,q1],[x1,y1,q1],[x1,y0,q0],[x,y0,q0],nn,k?RI:RI);vier([x1,y1,q1-h*.8],[x2,y1,q1-h*.8],[x2,y0,q0-h*.8],[x1,y0,q0-h*.8],nn,TI)}}
  for(const s of [-1,1]){const x=s*SB/2;const a=[[x,-.24,-.07],[x,-.24,-TIEF],[x,0,-TIEF],[x,0,0]];s>0?vier(a[0],a[1],a[2],a[3],[1,0,0],TI):vier(a[1],a[0],a[3],a[2],[-1,0,0],TI)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return g}
// Querschnitt [[x,n],...] entlang [z,y] ziehen; Normale senkrecht zur Bahn. ofs = Weg für uv
function zug(quer,punkte,{zu=true,x0=0,senk=false}={}){const P=[],U=[],I=[],m=quer.length;let L=0;punkte.forEach(([z,y],i)=>{const a=punkte[Math.max(0,i-1)],b=punkte[Math.min(punkte.length-1,i+1)],dz=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dz,dy)||1;if(i)L+=Math.hypot(z-punkte[i-1][0],y-punkte[i-1][1]);const nz=senk?0:dy/l,ny=senk?1:-dz/l;let u=0;quer.forEach(([x,n],j)=>{if(j)u+=Math.hypot(x-quer[j-1][0],n-quer[j-1][1]);P.push(x0+x,y+ny*n,z+nz*n);U.push(u,L)})});
  const n=punkte.length;for(let i=0;i<n-1;i++)for(let j=0;j<m-(zu?0:1);j++){const a=i*m+j,b=i*m+(j+1)%m,c=a+m,d=b+m;I.push(a,b,d,a,d,c)}
  if(zu)for(const e of [0,n-1]){const v=P.length/3;for(let j=0;j<m;j++){const w=(e*m+j)*3;P.push(P[w],P[w+1],P[w+2]);U.push(0,0)}for(let j=1;j<m-1;j++)e?I.push(v,v+j,v+j+1):I.push(v,v+j+1,v+j)}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();return g}
const oval=(w,h,n=16)=>Array.from({length:n},(_,i)=>{const a=-i/n*2*PI,c=cos(a),s=sin(a);return[w*Math.sign(c)*Math.abs(c)**.72,h*Math.sign(s)*Math.abs(s)**.8]});
const kante=(a,b,c,d)=>[[a,c],[a,d],[b,d],[b,c]];
const linie=(s0,s1,ds=.12)=>{const n=Math.max(2,Math.ceil((s1-s0)/ds));return Array.from({length:n+1},(_,i)=>{const [z,y]=bahn(lerp(s0,s1,i/n));return[z,y]})};
// Handlaufweg: unten um den Kopf, hoch, oben um den Kopf
export function gelaender(){const K=[];const r=.225;for(let i=0;i<=16;i++){const a=-PI/2+PI*i/16;K.push([.60+cos(a)*r,HH-r+sin(a)*r])}const M=linie(0,LANG,.10).map(([z,y])=>[z,y+HH]);K.push([.40,HH],[.2,HH]);const O=[];for(let i=0;i<=16;i++){const a=PI/2+PI*i/16;O.push([ZO-.60+cos(a)*r,HOCH+HH-r+sin(a)*r])}return[[.30,HH-2*r],[.45,HH-2*r],...K,...M,[ZO-.3,HOCH+HH],...O,[ZO-.35,HOCH+HH-2*r]]}
export const GRIFF=(z)=>{// Oberkante Handlauf (Achse) an der Stelle z
  if(z>=0)return HH;let a=0,b=LANG;for(let i=0;i<30;i++){const m=(a+b)/2;bahn(m)[0]>z?a=m:b=m}const [,y,w]=bahn(a);return y+HH};
export function rolltreppe(b,{x=XL,weg0=0,saat=1,grob=false,schild=false,led=null}={}){const g=new T.Group();g.position.x=x;b.s.add(g);
  const mt=new T.MeshStandardMaterial({vertexColors:true,metalness:.55,roughness:.42,envMapIntensity:1.0});const N=Math.ceil(LANG/TEIL)+4,st=new T.InstancedMesh(stufeGeo(grob),mt,N);st.castShadow=false;st.receiveShadow=true;st.frustumCulled=false;g.add(st);const o=new T.Object3D();
  // feste Teile
  const stahl=new T.MeshStandardMaterial({color:'#b9bdc0',metalness:.85,roughness:.34}),matt=new T.MeshStandardMaterial({color:'#9ea3a7',metalness:.6,roughness:.5}),weiss=new T.MeshStandardMaterial({color:'#efeae0',roughness:.55}),dunkel=new T.MeshStandardMaterial({color:'#1b1d20',roughness:.7});
  const gummi=new T.MeshStandardMaterial({color:'#23262a',roughness:.46,envMapIntensity:.9});const tx=lauftex();gummi.map=tx.t;gummi.color.set('#ffffff');
  const M=[[.95,0],[.4,0],...linie(0,LANG,.10),[ZO-.4,HOCH],[ZO-.95,HOCH]];const add=(geo,m,sch=true)=>{const q=new T.Mesh(geo,m);q.castShadow=sch;q.receiveShadow=true;g.add(q);return q};
  const glas=b.glas('#dff0ee',{deck:.06,spiegel:.5});const GEL=gelaender();
  for(const s of [-1,1]){const S=(a,c)=>s>0?[a,c]:[-c,-a];
    const [i0,i1]=S(SB/2+.006,SB/2+.016),[d0,d1]=S(SB/2+.006,SB/2+.21);
    add(zug(kante(i0,i1,-.30,.075),M),stahl,false);           // Sockelblech dicht an den Stufen
    add(zug(kante(d0,d1,.075,.095),M),matt,false);             // Deckblech
    {const [a,c]=S(SB/2+.195,SB/2+.215);add(zug(kante(a,c,-1.02,.090),M.map(([z,y])=>[z,Math.max(y,0)])).translate(0,0,0),weiss)}   // Außenverkleidung
    // Glas in Scheiben, dazwischen schmale Fugen
    const GX=s*HX,hoch=linie(0,LANG,.05);const Q=[[.52,0],[.35,0],[.18,0],...hoch,[ZO-.18,HOCH],[ZO-.35,HOCH],[ZO-.52,HOCH]];const P=[],I=[];let n=0;for(let k=0;k<Q.length-1;k++){const a=Q[k],c=Q[k+1];if(k%24===11)continue;const v=P.length/3;P.push(GX,a[1]+.09,a[0],GX,c[1]+.09,c[0],GX,c[1]+HH-.02,c[0],GX,a[1]+HH-.02,a[0]);I.push(v,v+1,v+2,v,v+2,v+3)}
    // runder Kopf unten und oben
    for(const [zz,yy,q] of [[.52,0,1],[ZO-.52,HOCH,-1]]){const v=P.length/3;P.push(GX,yy+.09,zz,GX,yy+HH-.02,zz);const c0=v;P.push(GX,yy+.50,zz);for(let k=0;k<=14;k++){const a=-PI/2+PI*k/14;P.push(GX,yy+HH-.225+sin(a)*.205,zz+q*(.08+cos(a)*.205))}for(let k=0;k<14;k++)I.push(c0+2,c0+3+k,c0+4+k);I.push(c0+2,c0,c0+3,c0+2,c0+3+14,c0+1);}
    const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(P,3));gg.setIndex(I);gg.computeVertexNormals();const gm=new T.Mesh(gg,glas);gm.renderOrder=3;g.add(gm);
    // Führung und Handlauf
    add(zug(kante(GX-.012,GX+.012,-.035,-.012),GEL),stahl,false);const h=new T.Mesh(zug(oval(.040,.0185),GEL,{x0:GX}).translate(0,0,0),gummi);h.castShadow=true;h.receiveShadow=true;g.add(h);
    // Einlaufkasten und Bürste am Kopf
    for(const [zz,yy,q] of [[.42,0,1],[ZO-.42,HOCH,-1]]){b.quader(.13,.20,.34,dunkel,[GX,yy+HH-.45,zz],null,{r:.03,eltern:g});b.quader(.20,.30,.62,weiss,[GX+s*.02,yy+.20,zz-.02*q],null,{r:.03,eltern:g})}
    add(zug(kante(s*(SB/2+.002)-.004,s*(SB/2+.002)+.004,.020,.040),M),dunkel,false)} // Bürstenleiste
  // Unterseite des Trägers
  {const U=[[.0,-.02],...linie(.2,LANG,.2).map(([z,y])=>[z,Math.max(-.02,y-1.0)]),[ZO-.4,HOCH-.45]];const P=[],I=[];U.forEach(([z,y])=>P.push(-.61,y,z,.61,y,z));for(let i=0;i<U.length-1;i++){const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();const w=weiss.clone();w.side=T.DoubleSide;add(q,w,false)}
  // Kamm: gelbe Zahnplatte und geriffelte Trittplatte unten und oben
  const kamm=new T.MeshStandardMaterial({color:'#e0ab1b',roughness:.45,metalness:.25});
  for(const [zz,yy,q] of [[0,0,1],[ZO,HOCH,-1]]){b.quader(SB+.0,.014,.11,kamm,[0,yy+.004,zz+q*.075],null,{r:.004,eltern:g});const Z=new T.InstancedMesh(new T.BoxGeometry(RIPPE*.34,.010,.05),kamm,Math.round(SB/RIPPE));for(let i=0;i<Z.count;i++){o.position.set(-SB/2+(i+.775)*RIPPE,yy+.001,zz-q*.002);o.rotation.set(q*.10,0,0);o.scale.setScalar(1);o.updateMatrix();Z.setMatrixAt(i,o.matrix)}Z.receiveShadow=true;g.add(Z);
    const pl=b.quader(SB,.012,.78,matt,[0,yy+.003,zz+q*.52],null,{r:.003,eltern:g});const L=new T.InstancedMesh(new T.BoxGeometry(SB-.03,.003,.006),stahl,44);for(let i=0;i<44;i++){o.position.set(0,yy+.0095,zz+q*(.15+i*.0168));o.rotation.set(0,0,0);o.updateMatrix();L.setMatrixAt(i,o.matrix)}L.receiveShadow=true;g.add(L);b.quader(SB+.44,.010,.94,stahl,[0,yy+.001,zz+q*.50],null,{r:.003,eltern:g})}
  // Anzeige: Pfeil/Verbot als Leuchtpunkt am Kopf
  if(led){const l=new T.Mesh(new T.CylinderGeometry(.020,.020,.006,24).rotateZ(PI/2),b.leucht(led,1.2));l.position.set(-(HX+.150),.33,.38);g.add(l)}
  const setz=weg=>{const q=((weg%TEIL)+TEIL)%TEIL;for(let i=0;i<N;i++){const s=(i-2)*TEIL+q;if(s<-TEIL*1.2||s>LANG+TEIL*1.2){o.scale.setScalar(0)}else{const [z,y]=s<0?[-s,0]:s>LANG?[ZO-(s-LANG),HOCH]:bahn(s);o.scale.setScalar(1);o.position.set(0,y-.005,z);o.rotation.set(0,0,0)}o.updateMatrix();st.setMatrixAt(i,o.matrix)}st.instanceMatrix.needsUpdate=true;tx.t.offset.y=-(weg/1.6)};setz(weg0);
  return{g,setz,stufen:st,x}}
function lauftex(){const c=document.createElement('canvas');c.width=64;c.height=1024;const k=c.getContext('2d');k.fillStyle='#24272b';k.fillRect(0,0,64,1024);for(let i=0;i<150;i++){k.fillStyle=`rgba(255,255,255,${(.02+.05*zufall(i,3)).toFixed(3)})`;k.fillRect(zufall(i,1)*64,zufall(i,2)*1024,4+18*zufall(i,4),2+7*zufall(i,5))}for(let i=0;i<2;i++){k.fillStyle='rgba(235,190,60,.75)';k.fillRect(30,120+i*512,6,26)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/.11,1/1.6);return{t}}
