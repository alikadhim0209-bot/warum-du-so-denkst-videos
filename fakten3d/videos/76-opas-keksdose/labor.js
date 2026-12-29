// Affenhaus und Spielzimmer: gleicher Aufbau (Versuchskiste links, Holzkiste mit Zeichen rechts hinten), andere Umgebung
import {T,V,zufall,lerp,clamp} from 'fakten3d';
import * as W from 'welt';
import {marke} from '../../engine/marke.js';
import {gefaltet} from './stoff.js';
const {PI,sin,cos}=Math;const ZH=-2.2;
export const KP=[-.20,.30,.06],BW=.36,BH=.34,BT=.28;// Versuchskiste: Ort (Boden Mitte) und Maße
const bau=W.ort((B,o,b)=>{const zh=ZH,af=o.art==='affe',q={x:-.62,y:.95,w:1.25,h:1.15};
  W.raum(B,{b:4.4,zh,zv:4.0,h:2.8,wand:af?'wand:#c3cfa6':'wand:#e8cf9c',wandHinten:af?'wand:#b4c493':'wand:#9cc3c4',boden:af?'beton:#cdb98d':'dielen:#b9824c',hinten:[q],sockel:af?'beton:#a89f86':'seide:#f6efe0'});
  B.in([q.x,q.y,zh],null,1,()=>W.fenster(B,{w:q.w,h:q.h,aussicht:'garten',hell:1.05,bankstoff:'holz:#b57b48'}));
  if(af){// Klettergerüst aus Stämmen und Tauen
    const h='holz:#8f6238';for(const [x,z] of [[-1.35,-1.75],[-.25,-1.85],[1.25,-1.9]])B.stab([x,0,z],[x+.03,2.55,z],.055,h,{seg:14});B.stab([-1.5,1.62,-1.75],[.0,1.72,-1.85],.045,h,{seg:12});B.stab([-.35,2.18,-1.85],[1.4,2.05,-1.9],.045,h,{seg:12});
    for(const x of [.15,.95])B.rohr([[x,2.12,-1.86],[x+.03,1.6,-1.80],[x-.02,1.0,-1.82],[x+.02,.5,-1.80]],.018,'stoff:#c9a76a',{seg:30});B.rohr([[-1.33,1.95,-1.72],[-.95,1.45,-1.66],[-.55,1.50,-1.68],[-.25,2.0,-1.80]],.018,'stoff:#c9a76a',{seg:30});
    // Strohballen
    B.polster(.70,.36,.42,'matt:#d9b45e',[-1.35,0,-1.15],[0,.25,0],{r:.05,bauch:.03,n:10})}
  else{W.regal(B,{pos:[1.55,0,zh+.20],b:.8,h:1.25,t:.30,n:3,holz:'holz:#d6a566'});const F=['#e05a3c','#3f8fb8','#f0b63a','#5fa35a'];for(let i=0;i<9;i++){const r=Math.floor(i/3);B.q(.11,.11,.11,'lack:'+F[i%4],[1.32+(i%3)*.22,.06+r*.41,zh+.24],[0,.2*i,0],{r:.012})}
    for(let i=0;i<7;i++)B.q(.085,.085,.085,'lack:'+F[(i*3)%4],[-1.05+.15*(i%4)+.03*i,i>3?.085:0,-1.35+.06*(i%3)],[0,.5*i,0],{r:.009});
    B.kug(.13,'plast:#e8573c',[-1.05,.13,-.75],{seg:28});W.teppich(B,{pos:[0,.001,-.1],b:2.7,l:2.2,rund:true,farbe:'#4f9aa8'});B.dreh([[.92,.013],[.90,.016],[.70,.016],[.68,.013]],'teppich:#f2c14e',[0,0,-.1],null,{seg:60,kante:-1});B.dreh([[.46,.0135],[.44,.0165],[0,.0165]],'teppich:#e8764a',[0,0,-.1],null,{seg:60,kante:-1});
    for(let i=0;i<9;i++){const x=-1.9+i*.475;B.form([[-.10,0],[.10,0],[0,-.17]],.004,'stoff:'+F[i%4],[x,2.38-.05*sin((i+.5)*1.1),zh+.03])}}
  // große Holzkiste mit Zeichen
  B.in([.50,0,-1.12],[0,-.06,0],1,()=>{B.kontakt(1.05,.75);const n=10,h=1.43,w=.86,t=.56;for(let i=0;i<n;i++){const y=.02+i*(h-.02)/n;for(const s of [1,-1])B.q(w,(h-.02)/n-.008,.020,i%2?'holz:#d0a068':'holz:#c4935a',[0,y,s*t/2],null,{r:.003});for(const s of [1,-1])B.q(t-.02,(h-.02)/n-.008,.020,'holz:#bd8b52',[s*w/2,y,0],[0,PI/2,0],{r:.003})}for(const s of [1,-1])for(const y of [.0,h-.10])0;for(const s of [1,-1])B.q(.07,h,.026,'holz:#a8743f',[s*(w/2-.03),.0,t/2+.012],null,{r:.004});B.q(w+.03,.03,t+.05,'holz:#b07c44',[0,h,0],null,{r:.005})});
  // Podest
  B.in([KP[0],0,KP[2]],null,1,()=>{B.kontakt(.7,.6);B.q(.50,KP[1],.38,'holz:#c99659',null,null,{r:.008});B.q(.54,.022,.42,'holz:#b07c44',[0,KP[1]-.022,0],null,{r:.006})});
  W.licht(b,o,{sonne:[-2.6,3.6,3.4],farbe:'#ffe6be',staerke:3.1,umgebung:.88,weite:3.0,ziel:[0,.6,-.3],weich:4,hdri:'wohnung'});return{plaetze:{},mehr:{}}});
export function stroh(b,n=2600){const g=new T.BoxGeometry(.0042,.0030,1),m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:'#ffffff',roughness:.75}),n),M=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();for(let i=0;i<n;i++){let x=(zufall(i,1)-.5)*3.2,z=-1.7+zufall(i,2)*3.0;const L=.08+.16*zufall(i,3);const auf=Math.exp(-((x+1.0)**2+(z+.9)**2)*3)*.12;if(Math.abs(x-KP[0])<.27&&Math.abs(z-KP[2])<.21)x+=.6;q.setFromEuler(new T.Euler((zufall(i,4)-.5)*.35,zufall(i,5)*6.28,0,'YXZ'));M.compose(V(x,.006+.028*zufall(i,6)+auf*zufall(i,7),z),q,V(1,1,L));m.setMatrixAt(i,M);c.set(['#e2bd62','#d2a848','#eccf86','#c4993f'][i%4]);m.setColorAt(i,c)}m.receiveShadow=m.castShadow=true;m.frustumCulled=false;b.s.add(m);return m}
export function versuch(b,o={}){const k=bau(b,o),g=new T.Group();b.s.add(g);g.position.set(...KP);if(o.art==='affe')stroh(b);
  const mk=o.zeichen===false?null:marke('die-psyche',{breite:.41,stil:'schablone',farbe:'#3a1a0c',deck:.95,pos:[.44,1.225,-1.12+.28+.024],eltern:b.s});if(mk)mk.rotation.y=-.06;
  const me=(ge,m,e=g,r=2)=>{const q=new T.Mesh(ge,m);q.renderOrder=r;e.add(q);return q},gl=b.glas('#e4f3f1',{deck:.15,rau:.04});gl.depthWrite=false;gl.side=T.DoubleSide;const ka=new T.MeshPhysicalMaterial({color:'#8fb9c4',roughness:.2,transparent:true,opacity:.75,clearcoat:.6}),hz=new T.MeshStandardMaterial({color:'#e2782a',roughness:.45});
  const st=(a,e,r=.0035,m=ka,el=g)=>{const q=me(new T.TubeGeometry(new T.LineCurve3(V(...a),V(...e)),2,r,8),m,el,3);q.castShadow=m===hz;return q};const w=BW/2,t=BT/2,dx0=.03,dx1=.155,dh=.135;
  const pl=(b_,h_,x,y,z,ry=0,rx=0)=>{const q=me(new T.PlaneGeometry(b_,h_),gl);q.position.set(x,y,z);q.rotation.set(rx,ry,0);return q};
  pl(BW,BH,0,BH/2,-t);pl(BT,BH,-w,BH/2,0,PI/2);pl(BT,BH,w,BH/2,0,PI/2);{const s=new T.Shape([[-w,0],[w,0],[w,BH],[-w,BH]].map(p=>new T.Vector2(...p)));s.holes.push(new T.Path([[dx0,0.002],[dx1,.002],[dx1,dh],[dx0,dh]].map(p=>new T.Vector2(...p))));me(new T.ShapeGeometry(s),gl).position.z=t}
  {const s=new T.Shape([[-w,-t],[w,-t],[w,t],[-w,t]].map(p=>new T.Vector2(...p))),h=new T.Path();h.absarc(0,0,.034,0,7);s.holes.push(h);const q=me(new T.ShapeGeometry(s,20),gl);q.rotation.x=-PI/2;q.position.y=BH;const r=me(new T.TorusGeometry(.036,.006,12,40),hz);r.rotation.x=PI/2;r.position.y=BH}
  pl(BW,BT,0,.165,0,0,-PI/2);for(const x of [-w,w])for(const z of [-t,t])st([x,0,z],[x,BH,z]);for(const y of [0,BH,.165])for(const s of [-1,1]){st([-w,y,s*t],[w,y,s*t]);st([s*w,y,-t],[s*w,y,t])}
  // Tür unten rechts vorn, Angel rechts
  const tu=new T.Group();tu.position.set(dx1,0,t+.004);g.add(tu);const tb=dx1-dx0;{const q=me(new T.PlaneGeometry(tb,dh),gl,tu,3);q.position.set(-tb/2,dh/2,0);for(const [a,e] of [[[0,0],[0,dh]],[[-tb,0],[-tb,dh]],[[0,0],[-tb,0]],[[0,dh],[-tb,dh]]])st([a[0],a[1]+.004,0],[e[0],e[1]+.004,0],.0052,hz,tu);const k=me(new T.SphereGeometry(.011,20,14),hz,tu);k.position.set(-tb+.014,dh/2,.012);k.castShadow=true}
  // Obst
  const ob=new T.Group();g.add(ob);W.requisit(B=>W.frucht(B,{art:'apfel',r:.034}))(b,{eltern:ob});ob.position.set(.085,.034,.03);
  return{k,g,mk,obst:ob,tuer:u=>{tu.rotation.y=1.95*u;tu.updateMatrixWorld(true)},knauf:()=>tu.localToWorld(V(-tb+.014,dh/2,.018)),loch:(y=0)=>g.localToWorld(V(0,BH+y,0)),welt:(x,y,z)=>g.localToWorld(V(x,y,z))}}
// Stab: +y Spitze, Ursprung Griff
export const SL=.30;
export function stab(b){const g=new T.Group();b.s.add(g);W.requisit(B=>{B.stab([0,-.09,0],[0,SL,0],.0078,'holz:#7a4a28',{seg:12});B.kug(.0105,'lack:#e2782a',[0,SL,0],{seg:14});B.kug(.0095,'holz:#7a4a28',[0,-.09,0],{seg:14})})(b,{eltern:g});return g}
export const legStab=(s,P,ri)=>{s.position.copy(P);s.quaternion.setFromUnitVectors(V(0,1,0),ri.clone().normalize());s.updateMatrixWorld(true)};
