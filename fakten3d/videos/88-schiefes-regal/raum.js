// Das Wohnzimmer: Wand mit Regal bei z=0, Kamera meist bei +z. Tür links, Fenster gegenüber und rechts
import {T,V,clamp,lerp,zufall,stufe,malTex} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
import {regal,LEISTE} from './regal.js';
const {PI,sin,cos,abs}=Math;
export const KAN='die-psyche',XL=-2.4,XR=2.45,ZV=4.6,HO=3.4,TZ=[1.75,2.65],TH=2.05,KO={x:-.13,b:1.14,h:.80,t:.42},KI=V(-.10,.80,.235),VASE=V(-.56,.80,.24),STAND=V(-1.60,0,.52),LAMPE=V(-2.02,0,1.22),SESSEL=V(1.98,0,1.42);
export const gr=(b,e)=>{const g=new T.Group();(e||b.s).add(g);return g};
export const bau=(b,e,fn,saat=5)=>{const B=new W.Bauer(b,saat);fn(B);const g=B.ende();(e||b.s).add(g);g.tick=t=>B.ticks?.forEach(f=>f(t));g.tick(0);return g};
const WAND='wand:#aebfc0',LACK='seide:#f3efe4';
function tuerblatt(Q,w,h){const F='seide:#e9e2d0',D='seide:#d9cfb8',g='gold:#b98f45';Q.q(w,h,.044,F,[w/2,.006,0],null,{r:.005});for(const z of [-1,1])for(const [y,hh] of [[.16,.56],[.92,.98]]){Q.q(w-.22,hh,.006,D,[w/2,y,z*.0232],null,{r:.004});for(const e of [-1,1]){Q.q(.014,hh,.012,F,[w/2+e*(w-.22)/2,y,z*.0235],null,{r:.003});Q.q(w-.22,.014,.012,F,[w/2,y+(e>0?hh-.007:-.007),z*.0235],null,{r:.003})}}const x=w-.065;for(const z of [-1,1]){Q.q(.040,.18,.007,g,[x,.94,z*.025],null,{r:.007});Q.stab([x,1.04,z*.025],[x,1.04,z*.064],.009,g);Q.rohr([[x,1.04,z*.062],[x-.05,1.042,z*.066],[x-.115,1.036,z*.062]],.0088,g,{seg:12,rund:14})}}
// Winter vor der Tür
const winter=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b9cadb');g.addColorStop(.55,'#e6edf2');g.addColorStop(.62,'#f3f6f8');g.addColorStop(1,'#dfe8ef');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<9;i++){const x=w*(i/8),y=h*(.56+.02*sin(i*2)),r=w*(.09+.05*zufall(i,3));c.fillStyle=`rgba(${120+i*6},${142+i*5},${152+i*4},.55)`;c.beginPath();c.moveTo(x-r,y);c.lineTo(x,y-r*2.6);c.lineTo(x+r,y);c.fill();c.fillStyle='rgba(250,252,253,.8)';c.beginPath();c.moveTo(x-r*.45,y-r*1.4);c.lineTo(x,y-r*2.6);c.lineTo(x+r*.45,y-r*1.4);c.fill()}c.fillStyle='#f6f9fb';c.fillRect(0,h*.57,w,h*.43);for(let i=0;i<150;i++){c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(zufall(i,1)*w,zufall(i,2)*h,1.5+3.5*zufall(i,4),0,7);c.fill()}};
export function lampe(b,P=LAMPE){const g=gr(b);g.position.copy(P);const U={value:0};bau(b,g,B=>{B.kontakt(.34,.34);B.dreh([[0,0],[.145,0],[.150,.010],[.140,.022],[.02,.030],[.012,.05],[.012,1.48],[0,1.48]],'eisen:#3a3632',null,null,{glatt:0});B.zyl(.017,.10,'holz:#b9783f',[0,.98,0],null,{seg:20});B.kug(.034,'leucht:#fff0cc',[0,1.55,0],{seg:18})});
  const m=new T.MeshPhysicalMaterial({color:'#e8c98a',roughness:.95,side:T.DoubleSide,emissive:'#ffb95a',emissiveIntensity:0});const s=new T.Mesh(new T.CylinderGeometry(.13,.215,.27,56,1,true),m);s.position.y=1.56;s.castShadow=true;g.add(s);for(const [y,r] of [[1.695,.131],[1.425,.216]]){const q=new T.Mesh(new T.TorusGeometry(r,.0045,8,56),new T.MeshStandardMaterial({color:'#a77b3a',roughness:.8}));q.rotation.x=PI/2;q.position.y=y;g.add(q)}
  const l=new T.PointLight('#ffbf70',0,3.4,1.6);l.position.y=1.50;g.add(l);g.an=u=>{m.emissiveIntensity=.05+1.15*u;l.intensity=1.1*u};g.an(0);return g}
// Garderobenständer mit Mantel und Hut: sieht von Weitem aus wie jemand
export function staender(b,P=STAND){const g=gr(b);g.position.copy(P);bau(b,g,B=>{B.kontakt(.5,.5);const h='holz:#6d4528';B.stab([0,.12,0],[0,1.82,0],.020,h,{seg:18});B.kug(.034,h,[0,1.85,0],{seg:18});for(let i=0;i<4;i++){const a=i*PI/2+.4;B.rohr([[0,.20,0],[cos(a)*.13,.13,sin(a)*.13],[cos(a)*.27,.018,sin(a)*.27]],.014,h,{seg:16,rund:10});B.rohr([[0,1.66,0],[cos(a)*.10,1.68,sin(a)*.10],[cos(a)*.15,1.76,sin(a)*.15]],.010,h,{seg:14,rund:10})}},7);
  // Mantel
  const F='#59606e',m=b.stoff('textil',{farbe:F,meter:.16});m.side=T.DoubleSide;const n=64,k=40,Pk=[],U=[],I=[];for(let j=0;j<=k;j++){const v=j/k,y=1.58-1.02*v,sch=Math.pow(clamp(v/.13),.55),rx=lerp(.075,.215,sch)*(1+.16*v),rz=lerp(.065,.125,sch)*(1+.42*v);for(let i=0;i<=n;i++){const a=i/n*2*PI,fa=1+.055*stufe(.2,.9,v)*sin(a*7+.6)+.02*sin(a*3+v*4);Pk.push(sin(a)*rx*fa,y-.05*sin(a)**2*(1-stufe(0,.3,v)),cos(a)*rz*fa);U.push(i/n*2,v*2)}}for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(Pk,3));ge.setAttribute('uv',new T.Float32BufferAttribute(U,2));ge.setIndex(I);ge.computeVertexNormals();const mt=new T.Mesh(ge,m);mt.castShadow=mt.receiveShadow=true;g.add(mt);
  for(const s of [-1,1]){const q=b.rohr([[s*.135,1.490,.0],[s*.205,1.40,.010],[s*.238,1.20,.022],[s*.246,.94,.046]],.052,m,{eltern:g});q.castShadow=true}
  bau(b,g,B=>{const kn='matt:#2c2520';for(let i=0;i<4;i++)B.zyl(.014,.006,'plast:#2b2622',[.022,1.30-i*.16,.158+i*.012],[PI/2,0,0],{seg:18});B.polster(.034,.20,.018,'stoff:#4c5260',[-.055,1.30,.137],[0,-.2,.30],{r:.006,bauch:.1});B.polster(.034,.20,.018,'stoff:#4c5260',[.055,1.30,.137],[0,.2,-.30],{r:.006,bauch:.1});
   B.dreh([[0,.0],[.165,.0],[.172,.006],[.165,.012],[.092,.018],[.094,.10],[.080,.128],[0,.120]],'stoff:#6b4a34',[0,1.80,.0],[.10,0,.05],{glatt:2});B.zyl(.0955,.028,'seide:#2e2a28',[0,1.818,.002],[.10,0,.05],{seg:40})},9);
  // Schal am Haken, damit es nach jemandem aussieht
  g.wackel=(a,t)=>{g.rotation.set(a*.5*sin(t*13),0,a*sin(t*15));g.updateMatrixWorld(true)};return g}
export const sessel=(b,P=SESSEL,ry=-.62)=>{const g=gr(b);bau(b,g,B=>{B.kontakt(.95,.9);const f='stoff:#8a4f3d',f2='stoff:#9a5b46';for(const x of [-.33,.33])for(const z of [-.30,.30])B.stab([x,.16,z],[x*1.06,0,z*1.06],.022,'holz:#5b3a24',{seg:14});B.polster(.86,.22,.80,f,[0,.14,0],null,{r:.05,bauch:.05});B.polster(.58,.16,.62,f2,[0,.33,.06],null,{r:.06,bauch:.22});B.polster(.84,.66,.20,f,[0,.34,-.33],[-.14,0,0],{r:.08,bauch:.16});for(const s of [-1,1])B.polster(.17,.36,.76,f,[s*.375,.30,.02],null,{r:.075,bauch:.10});B.polster(.36,.32,.12,'stoff:#d8c08a',[.05,.48,-.14],[-.30,.1,.12],{r:.05,bauch:.4})},12);g.position.copy(P);g.rotation.y=ry;return g};
export function raum(b,o={}){const g=gr(b),R={g};b.umgebung('wohnung',{staerke:.66});
  R.huelle=bau(b,g,B=>{const zt=HO-TH;
   B.boden(5.2,5.4,'parkett:#a9744a',[0,0,2.2]);
   B.q(.06,HO,4.7,WAND,[XR+.03,0,2.3],null,{r:.001});
   B.q(.06,HO,TZ[0],WAND,[XL-.03,0,TZ[0]/2],null,{r:.001});B.q(.06,HO,ZV-TZ[1],WAND,[XL-.03,0,(ZV+TZ[1])/2],null,{r:.001});B.q(.06,zt,TZ[1]-TZ[0],WAND,[XL-.03,TH,(TZ[0]+TZ[1])/2],null,{r:.001});
   // Sockelleisten, Bilderschiene oben
   B.q(.018,.11,TZ[0]-.07,LACK,[XL+.009,0,(TZ[0]-.07)/2],null,{r:.004});B.q(.018,.11,4.6,LACK,[XR-.009,0,2.3],null,{r:.004});
   // Türrahmen
   for(const z of [TZ[0]-.04,TZ[1]+.04])B.q(.10,TH+.07,.08,LACK,[XL,0,z],null,{r:.008});B.q(.10,.08,TZ[1]-TZ[0]+.16,LACK,[XL,TH,(TZ[0]+TZ[1])/2],null,{r:.008});
   B.q(.70,.014,.52,'teppich:#54483d',[XL+.45,0,(TZ[0]+TZ[1])/2],[0,PI/2,0],{r:.004});
   // Teppich rechts bis an die Wand
   B.q(1.95,.012,2.15,'teppich:#7f3b34',[1.48,0,1.10],null,{r:.004});for(const [w,t] of [[1.80,2.0]]){for(const s of [-1,1]){B.q(.035,.0135,t,'teppich:#e2cda0',[1.48+s*w/2,0,1.10]);B.q(w,.0135,.035,'teppich:#e2cda0',[1.48,0,1.10+s*t/2])}}
   // Ecke rechts: große Pflanze, Bild
   B.in([2.08,0,.36],null,1,()=>{W.topf(B,{r:.17,h:.30});W.busch(B,{pos:[0,.26,0],hoehe:1.15,karte:'fein',farbe:'#4d7d4a',dicht:16})});
  },23);
  if(!o.ohneWand)bau(b,g,B=>{B.q(5.0,HO,.06,WAND,[0,0,-.03],null,{r:.001});B.q(4.85,.11,.018,LACK,[0,0,.009],null,{r:.004});B.q(4.85,.030,.022,LACK,[0,2.62,.011],null,{r:.006});
   // waagerechte Bilderleiste über dem Regal: der Vergleich
   B.q(1.42,.020,.090,LACK,[0,LEISTE-.020,.045],null,{r:.004});B.q(1.42,.046,.012,LACK,[0,LEISTE-.046,.006],null,{r:.003});B.q(1.42,.014,.008,LACK,[0,LEISTE,.088],null,{r:.002});
   W.bilderrahmen(B,{pos:[-.42,LEISTE+.150,.040],b:.22,h:.28,motiv:1,rahmen:'holz:#a87443'});W.bilderrahmen(B,{pos:[-.12,LEISTE+.115,.040],b:.27,h:.20,motiv:2,rahmen:'seide:#d8cdb4'});W.bilderrahmen(B,{pos:[.20,LEISTE+.165,.040],b:.24,h:.31,motiv:3,rahmen:'holz:#6d4528'});
   B.in([.52,LEISTE,.05],null,.42,()=>{W.topf(B,{r:.11,h:.17});W.busch(B,{pos:[0,.15,0],hoehe:.42,karte:'fein',farbe:'#5b8a50',dicht:9})});
   // Kommode
   W.kommode(B,{pos:[KO.x,0,KO.t/2+.005],b:KO.b,h:KO.h,t:KO.t,reihen:3,spalten:2,holz:'holz:#9a6a44',griff:'gold:#b98f45'});
   W.bilderrahmen(B,{pos:[1.45,1.72,.012],b:.42,h:.54,motiv:4,rahmen:'holz:#a87443'});
   W.bilderrahmen(B,{pos:[-1.25,1.78,.012],b:.34,h:.42,motiv:0,rahmen:'seide:#d8cdb4'});
  },24);
  R.tuer=gr(b,g);bau(b,R.tuer,B=>tuerblatt(B,TZ[1]-TZ[0]-.01,TH-.008),3);R.tuer.position.set(XL,0,TZ[0]+.005);R.tuer.auf=w=>{R.tuer.rotation.y=-PI/2+w;R.tuer.updateMatrixWorld(true)};R.tuer.auf(0);
  if(o.draussen){bau(b,g,B=>{B.tafel(5.5,4.4,'winter88',winter,[XL-2.6,1.55,2.2],[0,PI/2,0],{leucht:.95,px:200});B.q(2.6,.04,4,'schnee:#eef3f7',[XL-1.35,-.05,2.2]);B.q(.9,.03,.9,'beton:#a9adb0',[XL-.5,-.03,2.2])},4)}
  if(o.vorn){bau(b,g,B=>{const w=1.7,h=1.35,x=-.15,y=.95;B.q(XR-XL,y,.06,WAND,[0,0,ZV+.03]);B.q(XR-XL,HO-y-h,.06,WAND,[0,y+h,ZV+.03]);for(const [a,c] of [[XL,x-w/2],[x+w/2,XR]])B.q(c-a,h,.06,WAND,[(a+c)/2,y,ZV+.03]);B.in([x,y,ZV-.01],[0,PI,0],1,()=>W.fenster(B,{w,h,aussicht:null}));B.tafel(3.4,2.6,'winter88',winter,[x,1.7,ZV+.7],[0,PI,0],{leucht:.8,px:200});for(const s of [-1,1])B.in([x+s*1.02,.55,ZV-.09],[0,PI,0],1,()=>W.vorhang(B,{pos:[0,0,0],b:.44,h:1.95,stoff:'stoff:#d9b36a',saat:s+3,stange:false}));B.stab([x-1.35,2.52,ZV-.09],[x+1.35,2.52,ZV-.09],.014,'holz:#6d4528');
     B.q(XR-XL,.11,.018,LACK,[0,0,ZV-.009]);W.bilderrahmen;},6);const so=W.sofa(b,{pos:[-.15,0,ZV-.62],rot:PI,l:1.9,stoff:'#5f7f86',kissen:['#d9a11e','#c8553c']});g.add(so)}
  if(!o.ohneWand)R.regal=regal(b);if(o.staender!==false)R.staender=staender(b);if(o.lampe!==false)R.lampe=lampe(b);if(o.sessel!==false)R.sessel=sessel(b);
  b.licht({sonne:o.sonnenort||[2.4,4.4,4.6],farbe:'#ffe2b8',staerke:o.sonne??2.7,umgebung:.60,weite:o.weite??2.4,ziel:o.ziel||[0,.9,.4],weich:6});b.aufheller(.45);return R}

// Opas nächster schiefer Bleistiftstrich an der Wand, rechts neben dem Regal: u = gezeichneter Anteil
export const SA=V(.70,1.42,.004),SE_=V(1.26,1.42-.56*Math.tan(12*PI/180),.004);
export function strich(b,u=1){const L=SA.distanceTo(SE_),g=new T.PlaneGeometry(L,.0085,60,1).translate(L/2,0,0),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*(.8+.25*sin(p.getX(i)*31))+.0014*sin(p.getX(i)*17));const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#3f4349',roughness:.9,polygonOffset:true,polygonOffsetFactor:-2}));m.position.copy(SA);m.rotation.z=-12*PI/180;m.receiveShadow=true;b.s.add(m);const f=v=>{m.visible=v>.003;m.scale.x=Math.max(.003,v);return SA.clone().lerp(SE_,v)};f(u);return f}

let DT=null;export const dunst=()=>DT||=malTex('dunst88',128,128,(c,w,h)=>{c.clearRect(0,0,w,h);const g=c.createRadialGradient(64,64,0,64,64,62);g.addColorStop(0,'rgba(245,249,252,.9)');g.addColorStop(.5,'rgba(245,249,252,.35)');g.addColorStop(1,'rgba(245,249,252,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
