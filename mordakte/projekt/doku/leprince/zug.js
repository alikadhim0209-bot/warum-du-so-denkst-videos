// Dampfzug um 1890 (Abteilwagen mit Türen zum Bahnsteig, Lok, Tender). Zug fährt nach +x, Bahnsteigkante z=0, Bahnsteig y=0, Schienen y=-.95. Frei gestaltet, kein Nachbau.
import*as T from'three';import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';import{cl,mix,rnd}from'/lib.js';import{mat,tex,PI}from'/bau.js';
// Sammler: viele Teile, je Material ein Netz
const sammler=()=>{const M=new Map(),d=new T.Object3D();const put=(m,g,x,y,z,rx=0,ry=0,rz=0)=>{d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.updateMatrix();g=g.index?g.toNonIndexed():g;g.applyMatrix4(d.matrix);if(!M.has(m))M.set(m,[]);M.get(m).push(g)};
 return{box:(m,w,h,t,x,y,z,rx,ry,rz)=>put(m,new T.BoxGeometry(w,h,t),x,y,z,rx,ry,rz),zyl:(m,a,b,h,x,y,z,rx,ry,rz,n=20)=>put(m,new T.CylinderGeometry(a,b,h,n),x,y,z,rx,ry,rz),geo:put,fertig:P=>{for(const[m,L]of M){const q=new T.Mesh(mergeGeometries(L),m);q.castShadow=!m.transparent;q.receiveShadow=true;P.add(q)}}}};
export{sammler};
let MA;const stoffe=()=>MA||(MA={lack:mat('#fff',.32,.05,{map:tex(512,512,g=>{g.fillStyle='#24402f';g.fillRect(0,0,512,512);for(let i=0;i<1400;i++){g.fillStyle=`rgba(${rnd(i)>.5?'150,180,150':'0,0,0'},${.05*rnd(i+.3)})`;g.fillRect(rnd(i+.1)*512,rnd(i+.2)*512,2,8+40*rnd(i+.6))}const q=g.createLinearGradient(0,260,0,512);q.addColorStop(0,'rgba(50,38,24,0)');q.addColorStop(1,'rgba(50,38,24,.55)');g.fillStyle=q;g.fillRect(0,0,512,512)})}),
 leiste:mat('#131f19',.35,.1),messing:mat('#c69a4c',.28,.9),eisen:mat('#1b1c1f',.55,.5),dach:mat('#3b3b3a',.9),holz:mat('#7a4b2a',.55),polster:mat('#7d6a4a',.95),innen:mat('#a5834f',.8,0,{emissive:new T.Color('#5a3a18'),emissiveIntensity:.35}),glas:new T.MeshStandardMaterial({color:'#8fa6a8',roughness:.05,metalness:.3,transparent:true,opacity:.2,depthWrite:false}),
 kessel:mat('#14181a',.3,.55),rot:mat('#7a2018',.5,.1),stahl:mat('#8d9296',.25,.9),lampe:new T.MeshBasicMaterial({color:new T.Color('#ffe2a8').multiplyScalar(2.2)}),kohle:mat('#0c0c0d',.95)});
export const ZM=-1.78,WL=9.8; // Zugmitte, Wagenlänge
const ZS=1.42;// halbe Breite
// Wagen: offen = Nummer des Abteils (0..3) mit offener Tür, sonst -1
export function wagen(P,x,offen=-1){const G=new T.Group();G.position.set(x,0,ZM);P.add(G);const s=sammler(),m=stoffe(),B=WL-.35,c=(WL-.9)/4;
 s.box(m.eisen,B,.16,2.5,0,.22,0);s.box(m.holz,B,.06,2.7,0,.36,0);// Rahmen, Boden
 for(const q of[-1,1]){s.box(m.eisen,B,.05,.28,0,.02,q*(ZS+.1));s.box(m.eisen,B,.05,.05,0,-.08,q*(ZS-.02))}// Trittbrett
 for(const q of[-1,1])for(let i=0;i<4;i++){const X=-(WL-.9)/2+c*(i+.5),z=q*ZS,off=q===1&&i===offen;
  // Felder unter und über den Fenstern
  const F=(w,h,a,y)=>s.box(m.lack,w,h,.07,a,y,z);F(.78,.98,X-.72,.86);F(.78,.98,X+.72,.86);F(.78,.34,X-.72,2.37);F(.78,.34,X+.72,2.37);
  if(!off){F(.66,.98,X,.86);F(.66,.34,X,2.37)}else s.box(m.lack,.66,.08,.07,X,2.5,z);
  for(const a of[-1.11,-.33,.33,1.11])s.box(m.lack,a*a>1?.1:.07,1,.07,X+a,1.78,z);
  for(const a of[-.72,.72]){s.box(m.leiste,.62,.05,.1,X+a,1.34,z);s.box(m.leiste,.62,.05,.1,X+a,2.21,z);s.box(m.leiste,.035,.9,.1,X+a-.31,1.78,z);s.box(m.leiste,.035,.9,.1,X+a+.31,1.78,z);s.box(m.glas,.6,.84,.012,X+a,1.78,z-q*.02)}
  s.box(m.leiste,.8,.03,.09,X-.72,.72,z);s.box(m.leiste,.8,.03,.09,X+.72,.72,z);
  for(const a of[-.36,.36])s.box(m.leiste,.03,2.1,.1,X+a,1.45,z);
  if(!off){s.box(m.leiste,.58,.05,.1,X,1.34,z);s.box(m.leiste,.58,.05,.1,X,2.21,z);s.box(m.glas,.58,.84,.012,X,1.78,z-q*.02);s.box(m.leiste,.62,.03,.09,X,.72,z);s.box(m.messing,.12,.03,.05,X+.22,1.16,z+q*.06)}
  s.zyl(m.messing,.014,.014,.95,X+.43,1.55,z+q*.09,0,0,0,10);for(const y of[1.08,2.02])s.zyl(m.messing,.014,.014,.08,X+.43,y,z+q*.06,PI/2,0,0,8)}
 // Trennwände, Bänke, Gepäcknetze
 for(let i=0;i<=4;i++){const X=-(WL-.9)/2+c*i;s.box(m.innen,.05,2.1,2.7,X,1.45,0);for(const e of[-1,1]){if((i===0&&e<0)||(i===4&&e>0))continue;s.box(m.polster,.5,.14,2.5,X+e*.28,.86,0);s.box(m.polster,.1,.75,2.5,X+e*.08,1.3,0);s.box(m.holz,.45,.42,2.4,X+e*.26,.58,0);s.zyl(m.messing,.012,.012,2.5,X+e*.33,2.1,0,PI/2,0,0,8);s.box(m.polster,.3,.015,2.5,X+e*.17,2.06,0)}}
 s.box(m.innen,B,.04,2.7,0,2.5,0);for(const e of[-1,1])s.box(m.lack,.07,2.2,2.84,e*(B/2),1.45,0);
 {const sh=new T.Shape();sh.moveTo(-1.55,0);sh.quadraticCurveTo(0,.62,1.55,0);sh.lineTo(1.55,-.07);sh.lineTo(-1.55,-.07);sh.closePath();const g=new T.ExtrudeGeometry(sh,{depth:WL-.2,bevelEnabled:false,curveSegments:14});s.geo(m.dach,g,-(WL-.2)/2,2.62,0,0,PI/2,0)}
 for(let i=0;i<4;i++)s.zyl(m.eisen,.09,.11,.2,-(WL-.9)/2+c*(i+.5),3.02,0);
 // Puffer, Achslager
 for(const e of[-1,1])for(const z of[-.85,.85]){s.zyl(m.stahl,.05,.05,.22,e*(WL/2-.1),.18,z,0,0,PI/2);s.zyl(m.eisen,.19,.19,.04,e*(WL/2),.18,z,0,0,PI/2)}for(const a of[-3,3])for(const z of[-1.15,1.15])s.box(m.eisen,.5,.35,.12,a,-.3,z);
 s.fertig(G);
 if(offen>=0){// offene Tür, am linken Pfosten angeschlagen, steht nach außen
  const X=-(WL-.9)/2+c*(offen+.5),d=new T.Group(),t=sammler();d.position.set(X-.33,0,ZS+.02);d.rotation.y=-PI*.56;t.box(m.lack,.66,.98,.06,.33,.86,0);t.box(m.lack,.66,.34,.06,.33,2.33,0);for(const a of[.04,.62])t.box(m.lack,.08,.9,.06,a,1.78,0);t.box(m.glas,.5,.84,.012,.33,1.78,0);t.box(m.leiste,.6,.04,.09,.33,1.33,0);t.box(m.messing,.12,.03,.1,.56,1.16,0);t.fertig(d);G.add(d);G.userData.tuer=d}
 G.userData.rad=[-3,3].map(a=>achse(G,a,.52));return G}
function achse(P,x,r){const G=new T.Group(),s=sammler(),m=stoffe();for(const z of[-.72,.72]){s.geo(m.stahl,new T.TorusGeometry(r-.035,.045,8,36),0,0,z);for(let i=0;i<8;i++)s.box(m.rot,.05,r*1.7,.04,0,0,z,0,0,i*PI/8);s.zyl(m.eisen,.11,.11,.12,0,0,z,PI/2)}s.zyl(m.eisen,.06,.06,1.6,0,0,0,PI/2);s.fertig(G);G.position.set(x,-.95+r,0);G.userData.r=r;P.add(G);return G}
export function lok(P,x){const G=new T.Group();G.position.set(x,0,ZM);P.add(G);const s=sammler(),m=stoffe(),q=PI/2;// Nase bei x=0, Lok liegt nach -x
 s.zyl(m.kessel,.68,.68,5.2,-3.6,1.35,0,0,0,q,40);s.zyl(m.eisen,.74,.74,1.1,-1.35,1.35,0,0,0,q,40);s.zyl(m.kessel,.62,.72,.1,-.77,1.35,0,0,0,-q,40);s.zyl(m.messing,.09,.09,.08,-.7,1.35,0,0,0,q);s.box(m.stahl,.03,.42,.05,-.68,1.35,0,0,0,0);
 for(const a of[-2.3,-3.6,-4.9])s.zyl(m.messing,.695,.695,.06,a,1.35,0,0,0,q,40);
 s.zyl(m.eisen,.17,.2,1.15,-1.35,2.5,0);s.zyl(m.messing,.26,.19,.16,-1.35,3.12,0);s.zyl(m.messing,.3,.34,.55,-3.3,2.2,0);s.geo(m.messing,new T.SphereGeometry(.3,20,12),-3.3,2.46,0);s.zyl(m.kessel,.24,.28,.45,-4.7,2.15,0);
 s.box(m.eisen,6.4,.08,2.3,-3.2,.62,0);for(const z of[-1.12,1.12])s.box(m.rot,6.4,.14,.05,-3.2,.55,z);
 s.box(m.rot,.14,.42,2.5,-.05,.12,0);for(const z of[-.85,.85]){s.zyl(m.stahl,.07,.07,.35,.12,.18,z,0,0,q);s.zyl(m.eisen,.22,.22,.05,.32,.18,z,0,0,q,26);s.zyl(m.messing,.13,.15,.28,-.05,.62,z);s.zyl(m.messing,.14,.14,.14,.02,.78,z,0,0,q);s.zyl(m.lampe,.105,.105,.02,.1,.78,z,0,0,q)}
 s.box(m.lack,2,.95,2.5,-6.9,1.1,0);for(const z of[-1.22,1.22]){s.box(m.lack,.35,1.1,.06,-6.1,2.1,z);s.box(m.lack,.25,1.1,.06,-7.75,2.1,z)}s.box(m.lack,.06,1.1,2.5,-5.95,2.1,0);s.box(m.dach,2.3,.07,2.8,-6.9,2.68,0);
 for(const z of[-1,1]){s.zyl(m.eisen,.24,.24,.9,-1.4,-.05,z,0,0,q,24);s.zyl(m.stahl,.03,.03,1.4,-2.4,-.05,z,0,0,q)}
 // Tender
 s.box(m.lack,4.2,1.35,2.4,-10.3,.95,0);s.box(m.kohle,3.6,.4,2.1,-10.3,1.7,0);s.box(m.eisen,4.6,.14,2.5,-10.3,.2,0);for(let i=0;i<60;i++)s.geo(m.kohle,new T.DodecahedronGeometry(.12+.1*rnd(i)),-12+3.4*rnd(i+.2),1.9+.15*rnd(i+.5),(rnd(i+.7)-.5)*1.9,i,i*2,0);
 s.fertig(G);const A=[achse(G,-.95,.42),achse(G,-3,.9),achse(G,-5.1,.9),achse(G,-9,.55),achse(G,-11.5,.55)];G.userData.rad=A;const st=new T.Mesh(new T.BoxGeometry(2.4,.11,.06),m.stahl),s2=st.clone();G.add(st,s2);st.castShadow=true;G.userData.stange=[st,s2];return G}
// Räder und Kuppelstangen nach gefahrenem Weg stellen
export const rollen=(L,w)=>{for(const g of L){for(const a of g.userData.rad)a.rotation.z=-w/a.userData.r;if(g.userData.stange){const u=-w/.9;g.userData.stange.forEach((q,i)=>{const e=i?1:-1;q.position.set(-4.05+.42*Math.cos(u+(i?0:PI/2)),-.05+.42*Math.sin(u+(i?0:PI/2)),e*.84)})}}};
