// Kundschaft in der Ferne: einfache Figuren aus einem Stück, nur unscharf im Hintergrund
import {T,V,lerp,clamp,zufall} from 'fakten3d';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {HOCH,ZO} from './rolltreppe.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
const HAUT=['#e0ad8c','#c98f6c','#8a5a3e','#e6b99c','#d3a07c','#6b4631','#dcab88','#b98460'],OBEN=['#8e6f5c','#5f7381','#a78d6b','#6c7a5f','#8a5f66','#566070','#b3a48c','#7b6b86'],HOSE=['#3d4350','#54483d','#39424b','#4a4a52','#5d5548','#2f3640','#46505a','#4b4038'],HAAR=['#3a2416','#17110e','#8a5a34','#5c3320','#a9a49a','#241812','#a8794a','#4a3020'],TAS=['#a5533f','#3f6f73','#c79a4a','#6d5a7e','#d9d0bf','#7a4a32','#5b7a58','#46566f'];
const teil=L=>(g,c)=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,f=new Float32Array(n*3),q=new T.Color(c);for(let i=0;i<n;i++)q.toArray(f,i*3);g.setAttribute('color',new T.BufferAttribute(f,3));L.push(g)};
const S=(r,x,y,z,sx=1,sy=1,sz=1,a=16)=>new T.SphereGeometry(r,a,Math.round(a*.7)).scale(sx,sy,sz).translate(x,y,z);
const kap=(a,b,r,r2)=>{const A=V(...a),d=V(...b).sub(A),l=d.length();return new T.CylinderGeometry(r2,r,l,12,1).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize())).translate(...A.addScaledVector(d,l/2).toArray())};
function figur(k){const L=[],F=teil(L),frau=k%2===1,m=OBEN[k],h=HAUT[k],ho=HOSE[k];
  for(const s of [-1,1]){F(S(.05,s*.09,.04,.05,.95,.75,2.2,12),'#2a221e');F(kap([s*.09,.06,0],[s*.095,.50,.012],.046,.062),frau&&k%4===1?h:ho);F(kap([s*.095,.50,.012],[s*.088,.92,0],.062,.090),ho)}
  if(frau&&k%4===1)F(new T.LatheGeometry([[.21,.50],[.19,.72],[.155,.98]].map(p=>new T.Vector2(...p)),22).scale(1,1,.8),ho);
  F(new T.LatheGeometry([[.155,.84],[.165,.92],[.150,1.04],[.165,1.20],[.180,1.33],[.150,1.42],[.075,1.48],[.0,1.49]].map(p=>new T.Vector2(...p)),24).scale(1.06,1,.66),m);
  for(const s of [-1,1]){F(S(.072,s*.178,1.375,0,1,.9,.9),m);const hand=s>0?[s*.255,.90,.05]:[s*.10,1.16,.21],el=s>0?[s*.245,1.14,-.03]:[s*.255,1.12,.02];F(kap([s*.185,1.37,0],el,.054,.044),m);F(S(.044,...el),m);F(kap(el,hand,.043,.032),m);F(S(1,hand[0],hand[1]-(s>0?.05:0),hand[2]+(s<0?.03:0),.036,s>0?.062:.034,s<0?.05:.03,10),h)}
  F(new T.CylinderGeometry(.047,.055,.12,14).translate(0,1.51,0),h);const y=1.64;F(S(1,0,y,.005,.074,.104,.090,24),h);F(S(1,0,y-.052,.022,.054,.058,.064,18),h);F(S(1,0,y+.026,-.020,.083,.096,.088,20),HAAR[k]);if(frau)F(S(1,0,y-.045,-.042,.086,.12,.052,18),HAAR[k]);
  for(const s of [-1,1]){F(S(1,s*.029,y+.010,.0855,.0105,.0052,.005,8),'#2a1c14');F(S(1,s*.030,y+.032,.0855,.016,.0032,.005,8),HAAR[k]);F(S(1,s*.077,y-.004,0,.011,.024,.017,8),h)}F(new T.ConeGeometry(.012,.040,8).rotateX(-.25).translate(0,y-.010,.094),h);F(S(1,0,y-.050,.084,.022,.006,.006,10),'#8e4a42');
  // Einkaufstasche
  F(new T.BoxGeometry(.30,.34,.12).translate(.285,.55,.06),TAS[k]);for(const q of [-.04,.04])F(new T.TorusGeometry(.065,.005,5,14,PI).translate(.285,.72,.06+q),'#e9e2d4');
  const g=mergeGeometries(L);return g}
// Liste [x,y,z,Drehung,Größe]; bei null: Vorgabe in Halle und Galerie
const VOR=[[-2.6,0,8.3,2.6],[1.1,0,7.9,2.9],[3.2,0,8.8,-2.7],[-1.2,0,9.0,.3],[-4.0,0,5.4,1.5],[4.1,0,3.2,-1.7],[-4.0,0,-1.4,.6],[4.0,0,-3.6,-.4],[-4.35,HOCH,2.8-.2,1.3],[-4.5-.45,HOCH,6.6,1.6],[5.3,HOCH,1.2,-1.6],[5.35,HOCH,5.9,-1.4],[-5.5,HOCH,-6.2,1.5],[5.3,HOCH,-3.2,-1.7],[-2.6,HOCH,ZO-.6,.1],[-3.4,HOCH,ZO-.55,.2],[3.0,HOCH,ZO-.6,-.2],[2.2,HOCH,ZO-.9,-.1]].map(q=>{if(q[1]>0&&Math.abs(q[0])<5.2&&q[2]>ZO)q[0]=Math.sign(q[0])*5.3;return q});
export function menge(b,L){L=L||VOR;const mt=new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),G=[];for(let k=0;k<8;k++){const Q=L.filter((_,i)=>i%8===k);if(!Q.length)continue;G.push(b.viele(Q.length,figur(k),mt,(i,t)=>{const [x,y,z,r,s=1]=Q[i],w=i*8+k;return{p:[x+.015*sin(t*.9+w),y,z],r:[0,r+.10*sin(t*.7+w*1.3),.012*sin(t*1.1+w)],s:s*(.94+.10*zufall(w,3))}},{schatten:false}))}
  return t=>G.forEach(g=>g.setze(t))}
export const kontakte=()=>VOR;
