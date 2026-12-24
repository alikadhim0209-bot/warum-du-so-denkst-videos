// Limousine mit echtem Kofferraum: Das Engine-Auto wird per Schnittebenen in Karosserie (mit Öffnung) und beweglichen Deckel geteilt. Vorn = +z.
import {T,V,lerp,clamp,stufe,zufall} from 'fakten3d';
import * as W from 'welt';
const PI=Math.PI,G=T.Group;
export const K={bx:.64,y0:.665,zv:-1.64,zh:-2.36,boden:.40,sitz:-1.02,seite:.70,py:.985};
const P=(x,y,z,d)=>new T.Plane(V(x,y,z),d);
function schneiden(g,pl,inter,mehr){const M=new Map();g.traverse(o=>{if(!o.material)return;const f=m=>{if(M.has(m))return M.get(m);const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;Object.assign(c.userData,m.userData);c.clippingPlanes=pl;c.clipIntersection=inter;c.clipShadows=true;c.side=T.DoubleSide;mehr?.(c);M.set(m,c);return c};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)})}
const netz=(g,geo,mat,p,r)=>{const m=new T.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;if(p)m.position.set(...p);if(r)m.rotation.set(...r);g.add(m);return m};
// Leuchtgriff: T-Griff aus nachleuchtendem Kunststoff mit einfachem Fluchtsymbol. Hängt nach unten (-y), Schauseite +z
export function griff(b){const g=new G(),m=new T.MeshPhysicalMaterial({color:'#b9ff9a',roughness:.45,clearcoat:.4,emissive:'#7dff5a',emissiveIntensity:0});
  const s=new T.Shape();const R=(x,y,w,h,r)=>{s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y)};R(-.055,-.080,.11,.050,.018);const o=new T.ExtrudeGeometry(s,{depth:.010,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:4,curveSegments:14});netz(g,o,m,[0,0,-.005]);netz(g,new T.CylinderGeometry(.009,.013,.045,20),m,[0,-.018,0]);
  // Symbol: Auto mit offenem Deckel, Pfeil hinaus
  const c=document.createElement('canvas');c.width=512;c.height=232;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#0d3a12';x.lineWidth=15;x.lineJoin=x.lineCap='round';x.beginPath();x.moveTo(60,170);x.lineTo(60,120);x.lineTo(130,112);x.lineTo(180,64);x.lineTo(290,64);x.lineTo(330,112);x.lineTo(430,116);x.lineTo(440,170);x.closePath();x.stroke();for(const q of [145,360]){x.beginPath();x.arc(q,176,25,0,7);x.fill()}x.beginPath();x.moveTo(332,106);x.lineTo(398,46);x.stroke();x.beginPath();x.moveTo(400,96);x.lineTo(470,34);x.stroke();x.beginPath();x.moveTo(486,18);x.lineTo(476,58);x.lineTo(446,28);x.closePath();x.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const q=netz(g,new T.PlaneGeometry(.096,.0435),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:true}),[0,-.055,.0098]);q.castShadow=false;
  g.userData.glut=v=>{m.emissiveIntensity=v*1.5};g.userData.mat=m;return g}
export function limo(b,{farbe='#6f7f8c',innen=true,kabine=false,deckelGlas=0,schnitt=null,starr=true}={}){b.r.localClippingEnabled=true;const g=new G();b.add(g);const {bx,y0,zv,zh,boden:yb,sitz,seite:sx,py}=K;
  const L={loch:[P(0,-1,0,y0),P(0,0,1,-zv),P(1,0,0,-bx),P(-1,0,0,-bx)],deckel:[P(0,1,0,-y0-.006),P(0,0,-1,zv-.006),P(1,0,0,bx-.006),P(-1,0,0,bx-.006)]},w={loch:L.loch.map(p=>p.clone()),deckel:L.deckel.map(p=>p.clone())};const zus=(schnitt||[]).map(p=>p.clone());
  // Karosserie: Lochschnitt; bei zusätzlichem Weltschnitt (z. B. Dach ab) zweite Regel über Verwerfen im Shader
  const kar=W.auto(b,{form:'limousine',farbe,starr,kennzeichen:' ',eltern:g});schneiden(kar,schnitt?w.schnitt=schnitt.map(p=>p.clone()):w.loch,!schnitt);
  const dk=new G();dk.position.set(0,py,zv+.01);g.add(dk);const da=W.auto(b,{form:'limousine',farbe,starr:true,kennzeichen:' ',eltern:dk});da.position.set(0,-py,-zv-.01);schneiden(da,w.deckel,false,deckelGlas?c=>{c.transparent=true;c.opacity=deckelGlas;c.depthWrite=false}:null);if(deckelGlas)da.traverse(o=>{o.castShadow=false});
  const filz=b.stoff('teppich',{farbe:'#4a4d52',meter:.6}),dunkel=b.mat('#2a2c30',{rau:.9}),blechI=b.mat(farbe,{rau:.55,metall:.2}),gummi=b.mat('#0f1012',{rau:.7}),stahlm=b.mat('#b9bec4',{metall:1,rau:.3});
  const o={g,dk,kar,filz,dunkel,stahlm,gummi};
  if(innen){const I=o.innen=new G();g.add(I);const q=(w,h,d,m,p,r,rr=.02)=>b.quader(w,h,d,m,p,r,{eltern:I,r:rr});
    q(2*sx,.03,sitz-zh-.10,filz,[0,yb-.015,(sitz+zh+.10)/2]);for(const s of [-1,1]){q(.03,.62,sitz-zh-.10,filz,[s*sx,yb+.28,(sitz+zh+.10)/2]);const r=netz(I,new T.CapsuleGeometry(.17,.34,10,24),filz,[s*(sx-.03),yb+.10,-1.42],[PI/2,0,0]);r.scale.set(.75,1,1.25)}
    q(2*sx,.28,.03,filz,[0,yb+.13,zh+.115]);q(2*bx+.02,.035,.07,b.mat('#1a1c1f',{rau:.5}),[0,y0-.012,zh+.10],null,.012);
    if(!kabine){o.lehne=q(2*sx,.62,.05,b.mat('#33363b',{rau:.95}),[0,yb+.28,sitz])}o.ablage=q(2*sx,.03,sitz-zv+.02,dunkel,[0,.955,(sitz+zv)/2]);
    // Dichtung
    const e=.012,pt=[[-bx+e,y0+.004,zh+.13],[bx-e,y0+.004,zh+.13],[bx-e,.86,zh+.16],[bx-e,.952,zv-.10],[bx-e,.965,zv+e],[-bx+e,.965,zv+e],[-bx+e,.952,zv-.10],[-bx+e,.86,zh+.16]];netz(I,new T.TubeGeometry(new T.CatmullRomCurve3(pt.map(p=>V(...p)),true,'catmullrom',.05),160,.011,8,true),gummi);
    // Schließbügel an der Ladekante
    netz(I,new T.TubeGeometry(new T.CatmullRomCurve3([[-.022,y0,zh+.155],[-.022,y0+.035,zh+.155],[.022,y0+.035,zh+.155],[.022,y0,zh+.155]].map(p=>V(...p)),false,'catmullrom',.1),30,.005,8),stahlm)}
  // Deckel innen: geprägte Platte, Schloss, Griff
  {const D=o.innenDeckel=new G();dk.add(D);const q=(w,h,d,m,p,r,rr=.02)=>b.quader(w,h,d,m,p,r,{eltern:D,r:rr});const nz=z=>z-zv-.01,ny=y=>y-py;const ma=b.stoff('teppich',{farbe:'#3f4247',meter:.6});
    q(2*bx-.09,.022,.52,ma,[0,ny(.925),nz(-1.95)],[-.035,0,0],.01);q(2*bx-.09,.20,.022,ma,[0,ny(.80),nz(zh+.165)],[.10,0,0],.01);for(const s of [-.36,.36])q(.36,.012,.30,b.mat('#2c2e32',{rau:.9}),[s,ny(.910),nz(-1.93)],[-.035,0,0],.006);
    const schl=o.schloss=new G();schl.position.set(0,ny(.735),nz(zh+.165));D.add(schl);b.quader(.10,.075,.030,b.mat('#8d9298',{metall:1,rau:.4}),[0,0,0],null,{eltern:schl,r:.006});b.quader(.022,.05,.034,b.mat('#111'),[0,-.018,0],null,{eltern:schl,r:.004});
    const gr=o.griff=griff(b);gr.position.set(.0,ny(.885),nz(-2.045));gr.rotation.set(.25,0,0);D.add(gr);const l=o.schein=new T.PointLight('#8dff6a',0,1.6,1.7);l.position.set(0,ny(.82),nz(-1.99));D.add(l);o.offenlegen=()=>{D.children.forEach(c=>{if(c!==gr&&c!==schl&&!c.isLight)c.visible=false})};o.leuchten=v=>{gr.userData.glut(v);l.intensity=v*.22}}
  if(kabine)o.kabine=kabineBauen(b,g);
  o.ohneDeckel=()=>{dk.visible=false;return o};o.auf=a=>{dk.rotation.x=a;return o};
  // Schnittebenen in Weltlage bringen: am Ende jedes Ticks
  o.stand=()=>{g.updateMatrixWorld(true);w.loch.forEach((p,i)=>p.copy(L.loch[i]).applyMatrix4(g.matrixWorld));const M=da.matrixWorld;w.deckel.forEach((p,i)=>p.copy(L.deckel[i]).applyMatrix4(M));if(w.schnitt)w.schnitt.forEach((p,i)=>p.copy(schnitt[i]).applyMatrix4(g.matrixWorld));return o};
  o.leuchten(0);o.auf(0).stand();return o}
// Sitze, Armaturenbrett, Handschuhfach (für Blicke in den Innenraum)
function kabineBauen(b,g){const I=new G();g.add(I);const o={g:I},st=b.stoff('textil',{farbe:'#6d6a66',meter:.4}),st2=b.stoff('textil',{farbe:'#56534f',meter:.4}),D=b.mat('#26282c',{rau:.7}),D2=b.mat('#3a3d42',{rau:.6});const polster=(w,h,d,m,p,r,e=I,rr=.06)=>b.quader(w,h,d,m,p,r,{eltern:e,r:rr});
  polster(1.50,.03,2.6,b.stoff('teppich',{farbe:'#2f3135',meter:.6}),[0,.30,.15],null,I,.01);
  for(const s of [-1,1]){polster(.50,.16,.52,st,[s*.36,.46,.10]);polster(.34,.04,.40,st2,[s*.36,.545,.10],null,I,.02);polster(.48,.62,.14,st,[s*.36,.80,-.20],[-.20,0,0]);polster(.30,.46,.04,st2,[s*.36,.80,-.125],[-.20,0,0],I,.02);polster(.24,.16,.09,st,[s*.36,1.19,-.30],[-.15,0,0]);for(const e of [-.06,.06])b.zylinder(.007,.12,b.mat('#aaa',{metall:1,rau:.3}),[s*.36+e,1.10,-.275],[-.15,0,0],{eltern:I})}
  polster(1.36,.18,.50,st,[0,.46,-.72]);for(const s of [-1,1])polster(.44,.05,.42,st2,[s*.34,.545,-.70],null,I,.02);
  const L=o.lehne=new G();L.position.set(0,.50,-1.00);I.add(L);polster(1.36,.56,.12,st,[0,.30,0],[-.16,0,0],L);for(const s of [-1,1]){polster(.44,.44,.05,st2,[s*.34,.31,.065],[-.16,0,0],L,.02);polster(.24,.13,.09,st,[s*.34,.60,-.09],[-.1,0,0],L)}polster(1.30,.50,.02,b.mat('#1d1f22',{rau:.95}),[0,.29,-.075],[-.16,0,0],L,.008);
  // Armaturenbrett
  polster(1.44,.20,.42,D,[0,.86,.92],[.10,0,0],I,.07);polster(1.40,.26,.16,D2,[0,.70,.80],[-.12,0,0]);polster(.26,.34,.14,D,[0,.62,.70],[-.35,0,0],I,.03);b.quader(.20,.11,.01,b.mat('#0b1016',{rau:.15,lack:1}),[0,.80,.695],[-.12,0,0],{eltern:I,r:.004});for(const x of [-.60,-.14,.14,.60])b.zylinder(.034,.012,b.mat('#0f1012'),[x,.79,.705],[PI/2-.12,0,0],{eltern:I});
  const lr=new G();lr.position.set(.36,.80,.56);lr.rotation.x=-.42;I.add(lr);b.netz(new T.TorusGeometry(.175,.016,14,48),D,null,null,lr);b.kugel(.05,D2,[0,0,.01],lr).scale.set(1.2,1,.5);for(const a of [0,PI,-PI/2])b.quader(.13,.026,.014,D2,[Math.cos(a)*.10,Math.sin(a)*.10,.005],[0,0,a],{eltern:lr});b.zylinder(.03,.30,D,[.36,.76,.70],[PI/2-.42,0,0],{eltern:I});
  // Handschuhfach: Klappe unten angeschlagen
  const hf=o.fach=new G();hf.position.set(-.38,.605,.715);I.add(hf);polster(.42,.17,.10,b.mat('#101113',{rau:.9}),[0,.085,.05],null,hf,.006);const kl=o.klappe=new G();hf.add(kl);b.quader(.43,.175,.022,D2,[0,.088,-.012],[-.12,0,0],{eltern:kl,r:.012});b.quader(.07,.018,.012,b.mat('#15171a'),[0,.150,-.034],null,{eltern:kl,r:.004});
  return o}
// Frau liegt quer im Kofferraum auf der Seite, zusammengerollt, Blick zum Heck (-z). m ist Kind von car.g
const BAS=new T.Matrix4().makeBasis(V(0,-1,0),V(-1,0,0),V(0,0,-1));
export function liegt(m,t,{kipp=.20,drehen=0,x=.26,z=-1.43,atem=1,beine=true}={}){m.quaternion.setFromRotationMatrix(BAS).premultiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),-kipp));const hy=m.ur[0][1],up=V(0,1,0).applyQuaternion(m.quaternion);m.position.set(x,K.boden+.165,z).addScaledVector(up,-hy);m.updateMatrixWorld(true);const a=Math.sin(t*2.6)*atem;m.pose({beugen:.46,atem:a,neigen:.22,drehen,kopf:[0,0,0]});m.k.hals.rotation.z=.18;m.k.hals2.rotation.z=.15;const P_=(x,y,z)=>m.parent.localToWorld(V(x,y,z)),d=(x,y,z)=>V(x,y,z).transformDirection(m.parent.matrixWorld);if(beine)m.fuss('l',P_(.50,K.boden+.08,-1.52),{knie:d(-.35,0,-1)}).fuss('r',P_(.53,K.boden+.20,-1.44),{knie:d(-.25,.12,-1)});return{W:P_,d}}
// Kopf seitlich aufrichten: nach schau() aufrufen
export const kopfAuf=(m,w=.35)=>{m.k.hals.rotation.z+=w*.3;m.k.hals2.rotation.z+=w*.3;m.k.kopf.rotation.z+=w*.4;m._um0()};
