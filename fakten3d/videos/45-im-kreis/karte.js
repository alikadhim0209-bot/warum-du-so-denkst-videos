// Wald von hoch oben: Kronenmeer, Spur, Stumpf mit rotem Punkt. Gleiche Runde in allen Ansichten
import {T,V,lerp,clamp,stufe,zufall as zf,rausch} from 'fakten3d';
import * as W from 'welt';
import {H} from './wald.js';import {spur} from './hud.js';
const ROH=[[.6,-.7],[.8,6],[2.4,13],[6.5,19.5],[13,24],[20.5,25.4],[27,22.6],[31.2,16.4],[34.4,9.6],[37.4,2.8],[38.0,-5.4],[34,-13.2],[26.6,-18.6],[17.6,-19.6],[9.4,-16.4],[4.0,-10.6],[1.4,-5.2],[.6,-1.2]];
const C=new T.CatmullRomCurve3(ROH.map(([x,z])=>V(x,0,z)),false,'centripetal');export const RUNDE=C.getSpacedPoints(420).map(p=>[p.x,p.z]);export const RUNDE_M=C.getLength();
export const ortAuf=u=>{const p=C.getPointAt(clamp(u)),t=C.getTangentAt(clamp(u));return[p.x,p.z,Math.atan2(t.x,t.z)]};
// Anteil der Strecke, auf dem die Sonne schien
export const SONNE=[.40,.575];
export function karte(b,{sonne=0}={}){const G=new T.Group();b.s.add(G);
  const BO=W.gelaende(b,{weite:110,n:90,h:H,naht:1.5,stoff:'waldboden',eltern:G,ton:(x,z)=>new T.Color('#e8a45c').multiplyScalar(1.25+.5*rausch(x*.2,z*.2,2)).lerp(new T.Color('#9aa648'),clamp(rausch(x*.12,z*.12,5)*1.5))});
  // Bodenmuster größer und verzogen, sonst sieht man von so hoch oben das Raster der Kachel
  BO.traverse(o=>{const u=o.geometry?.attributes.uv,p=o.geometry?.attributes.position;if(!u)return;for(let i=0;i<u.count;i++){const x=p.getX(i),z=p.getZ(i),c=Math.cos(.5),s=Math.sin(.5);u.setXY(i,(x*c-z*s)*.27+1.1*rausch(x*.05,z*.05,11),(x*s+z*c)*.27+1.1*rausch(x*.05,z*.05,23))}u.needsUpdate=true});
  const ART=[['ahorn','#c8641c'],['linde','#dba02a'],['ahorn','#a93a1c'],['eiche','#a8602a'],['tanne','#2f5a38'],['linde','#e0a83a'],['ahorn','#d07e24']].map(([art,farbe],i)=>({art,farbe,hoehe:art==='tanne'?11:9.5,saat:i+3})),O=[];
  for(let i=0;i<5200&&O.length<420;i++){const x=18+(zf(i,3)-.5)*92,z=2+(zf(i,4)-.5)*124,r=lerp(2.1,2.9,zf(i,5));if(Math.hypot(x,z)<5.4)continue;if(RUNDE.some((p,j)=>j%3===0&&Math.hypot(p[0]-x,p[1]-z)<3.1))continue;if(O.some(o=>Math.hypot(o.pos[0]-x,o.pos[2]-z)<r+.55))continue;O.push({pos:[x,H(x,z),z],s:r/2.75*lerp(.85,1.1,zf(i,6)),rot:zf(i,7)*6.28})}
  W.baeume(b,ART,O,{eltern:G,nah:200});W.vorlauf(b.r,G);
  // Stumpf und Handschuh als Zeichen
  const st=b.zylinder(.8,.5,'#c9a06a',[0,.4,0],null,{eltern:G}),rot=b.netz(new T.SphereGeometry(.62,20,14),b.leucht('#ff1f2a',.9),[0,.95,0],null,G);rot.castShadow=false;
  const ring=b.netz(new T.TorusGeometry(1.5,.16,8,48),b.leucht('#ff2a34',1),[0,2,0],[Math.PI/2,0,0],G);ring.castShadow=false;ring.material.depthTest=false;ring.renderOrder=8;rot.material.depthTest=false;rot.renderOrder=9;rot.material.transparent=ring.material.transparent=true;
  const S=spur(b,RUNDE,{breite:.85,hoch:3,immer:true,staerke:.95,rang:7}),D=spur(b,RUNDE,{breite:1.35,hoch:2.9,farbe:'#0b2a33',staerke:.3,immer:true,rang:6});
  const kopf=b.netz(new T.SphereGeometry(.78,20,14),b.leucht('#ffffff',1),[0,4,0],null,G);kopf.castShadow=false;kopf.material.depthTest=false;kopf.material.transparent=true;kopf.renderOrder=10;
  const alle=[G,S,D];return{G,ort:ortAuf,sicht:v=>alle.forEach(o=>o.visible=v),setze:(t,u)=>{const s=u*RUNDE_M;S.laenge(s);D.laenge(s);const [x,z]=ortAuf(u);kopf.position.set(x,4,z);const k=1+.25*((t*1.6)%1);ring.scale.set(k,k,1);return[x,z]}}}

// Für die Karte muss die Sonne den ganzen Ausschnitt treffen, sonst endet der Baumschatten mitten im Bild an einer geraden Kante
export function kartenSonne(b,an,mitte){const l=b.sonne,c=l.shadow.camera;const O=l._nah??={p:l.position.clone(),z:l.target.position.clone(),l:c.left,r:c.right,o:c.top,u:c.bottom,f:c.far,b:l.shadow.bias,n:l.shadow.normalBias,q:l.shadow.radius};
  if(an){const ri=O.p.clone().sub(O.z).normalize();ri.y=Math.max(ri.y,.8);ri.normalize();l.target.position.set(mitte[0],0,mitte[1]);l.position.copy(l.target.position).addScaledVector(ri,120);c.left=c.bottom=-85;c.right=c.top=85;c.far=260;l.shadow.normalBias=.3;l.shadow.bias=-.001;l.shadow.radius=2}
  else{l.position.copy(O.p);l.target.position.copy(O.z);c.left=O.l;c.right=O.r;c.top=O.o;c.bottom=O.u;c.far=O.f;l.shadow.bias=O.b;l.shadow.normalBias=O.n;l.shadow.radius=O.q}
  l.target.updateMatrixWorld();c.updateProjectionMatrix()}
