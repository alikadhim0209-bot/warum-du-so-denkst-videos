// Gullydeckel, v2: eine Straße mit echtem Schacht (Loch im Asphalt), ein aufgeschnittener Untergrund, drei Personen.
import {T,V,kf,lerp,clamp,stufe,raus,rein,feder,zufall,griffziel,hinlangen} from 'fakten3d';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Mensch} from 'mensch';
import * as W from 'welt';

// ---------- Besetzung ----------
const KOFI={gesicht:'Kofi',outfit:'bauarbeiter',farben:{oben:'#2f4a63',hose:'#4a4f45'}};
const SORAYA={gesicht:'Soraya',outfit:'warnweste',farben:{oben:'#2d6a78',weste:'#e4ee2c'},hut:{form:'bauhelm',farbe:'#f4f4f0'}};
const DIMITRI={gesicht:'Dimitri',outfit:'kanalarbeiter',farben:{oben:'#3b5a7a'}};
const Y0=.062,LOCH=.27,DR=.3;                      // Straßenhöhe, halbe lichte Weite, halber Deckel (60 cm)
const {PI,sin,cos,exp,abs,max,min,hypot}=Math;

// ---------- Bauteile ----------
const box=(w,h,t,x,y,z,ry=0)=>{const g=new T.BoxGeometry(w,h,t);g.rotateY(ry);g.translate(x,y,z);return g};
const ring=(r,d,y)=>{const g=new T.TorusGeometry(r,d,8,72);g.rotateX(PI/2);g.scale(1,.55,1);g.translate(0,y,0);return g};
// Gusseiserner Deckel, liegt in der xz-Ebene, Oberseite bei y=0, 5 cm dick
function deckel(b,rund,{oese=false}={}){const g=new T.Group(),guss=b.stoff('gusseisen',{meter:.5,farbe:'#a9adb2',rau:.62,metall:.55}),blank=b.mat('#a3a7ad',{metall:.85,rau:.34}),r=DR-.004,M=[];
  if(rund)b.dreh([[0,-.05],[r-.01,-.05],[r,-.04],[r,-.006],[r-.006,0],[r-.022,0],[r-.026,-.007],[0,-.007]],guss,null,null,{eltern:g,seg:96});
  else{b.quader(r*2,.043,r*2,guss,[0,-.0285,0],null,{eltern:g,r:.008});for(const s of [-1,1])M.push(box(r*2-.006,.012,.022,0,-.005,s*(r-.014)),box(.022,.012,r*2-.006,s*(r-.014),-.005,0))}
  if(rund){M.push(ring(.205,.0075,-.005),ring(.105,.0075,-.005));for(const [R,n,l,w] of [[.244,18,.042,.046],[.156,12,.05,.038],[.06,6,.046,.028]])for(let i=0;i<n;i++){const a=i/n*2*PI;M.push(box(l,.011,w,cos(a)*R,-.004,sin(a)*R,-a))}}
  else for(let i=0;i<8;i++)for(let j=0;j<8;j++)M.push(box(.046,.011,.02,(i-3.5)*.066,-.004,(j-3.5)*.066,(i+j)%2?PI/4:-PI/4));
  b.netz(mergeGeometries(M.map(q=>q.index?q.toNonIndexed():q)),blank,null,null,g);
  if(oese){const e=b.netz(new T.TorusGeometry(.026,.007,10,28),b.mat('#d8a321',{metall:.4,rau:.4}),[0,-.025,-DR-.012],[PI/2,0,0],g);e.rotation.set(0,PI/2,0)}
  b.add(g);return g}
// Kette: hängt senkrecht, Ursprung = unterstes Glied
function kette(b,laenge=5){const g=new T.TorusGeometry(.02,.0062,8,18);g.scale(.78,1.35,1);const p=.041,n=Math.floor(laenge/p),m=new T.InstancedMesh(g,b.mat('#b9bdc2',{metall:.9,rau:.32}),n),o=new T.Object3D();for(let i=0;i<n;i++){o.position.set(0,.02+i*p,0);o.rotation.set(0,i%2?PI/2:0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.castShadow=true;m.frustumCulled=false;b.add(m);return m}
// Schacht im Boden: Asphaltflicken mit Rahmen, darunter Betonrohr mit Steigeisen
function schacht(b,rund,{offen=false,tief=3.35,weit=0}={}){const g=new T.Group();b.add(g);const L=.36,kreis=(r,n=72)=>Array.from({length:n},(_,i)=>[cos(-i/n*2*PI)*r,sin(-i/n*2*PI)*r]),quad=r=>[[-r,-r],[-r,r],[r,r],[r,-r]];
  const vorn=offen?.6:.8,asp=b.stoff('asphalt',{meter:2.4,farbe:'#9c9b9d',tiefe:.5,rau:.97}),be=b.stoff('sichtbeton',{meter:true,farbe:'#b9b4aa'}),ei=b.stoff('gusseisen',{meter:.5,farbe:'#b4b8bc',rau:.5,metall:.6});
  // form() extrudiert nach +z: um -90° gedreht liegt es flach, y der Form = -z der Welt
  b.form([[-.86,-vorn],[.96,-vorn],[.96,1.34],[-.86,1.34]],.15,asp,[0,Y0-.152,0],[-PI/2,0,0],{loecher:[rund?kreis(L):quad(L)],fase:.002,eltern:g});
  b.form([[-.86,-vorn],[.96,-vorn],[.96,1.34],[-.86,1.34]],.15,b.stoff('kies',{meter:true,farbe:'#a99c88'}),[0,Y0-.302,0],[-PI/2,0,0],{loecher:[rund?kreis(L):quad(L)],fase:.002,eltern:g});
  if(rund)b.dreh([[LOCH,-.34],[LOCH,-.056],[DR+.004,-.054],[DR+.004,-.002],[DR+.008,.002],[L+.004,.002],[L+.004,-.05]].reverse(),ei,[0,Y0,0],null,{eltern:g,seg:96});
  else{b.form(quad(L+.004).reverse(),.05,ei,[0,Y0-.048,0],[-PI/2,0,0],{loecher:[quad(DR+.004)],fase:.002,eltern:g});b.form(quad(L).reverse(),.27,ei,[0,Y0-.326,0],[-PI/2,0,0],{loecher:[quad(LOCH)],fase:.002,eltern:g})}
  const R=.62,o=Y0-.3,de=b.form(kreis(R+.1).reverse(),.12,be,[0,o-.12,0],[-PI/2,0,0],{loecher:[rund?kreis(LOCH+.01):quad(LOCH+.01)],fase:.002,eltern:g});
  const wand=b.stoff('sichtbeton',{meter:true,farbe:'#a8a297',nass:.25});wand.side=T.DoubleSide;const rohr=new T.CylinderGeometry(R,R,tief,72,1,true,offen?PI/2-weit:0,offen?PI+2*weit:2*PI);b.netz(rohr,wand,[0,o-tief/2,0],null,g);
  // Ringfugen, Steigeisen, Sohle mit Rinnsal
  const fuge=b.mat('#5b574f',{rau:.95});for(let y=o-.62;y>o-tief;y-=.75){const t=new T.TorusGeometry(R-.003,.009,6,60,offen?PI:2*PI);t.rotateX(PI/2);if(offen)t.rotateY(0);b.netz(t,fuge,[0,y,0],offen?[0,PI,0]:null,g)}
  const st=b.mat('#d3a62c',{metall:.35,rau:.5});for(let y=o-.32;y>o-tief+.3;y-=.29)b.rohr([[-.15,y,-R+.02],[-.15,y,-R+.14],[-.12,y-.012,-R+.155],[.12,y-.012,-R+.155],[.15,y,-R+.14],[.15,y,-R+.02]],.011,st,{seg:36,eltern:g});
  const fy=o-tief;b.zylinder(R+.05,.1,b.stoff('beton',{meter:true,farbe:'#6f6a61',nass:.9}),[0,fy-.05,0],null,{eltern:g});g.fuss=fy;g.R=R;return g}
// Straße mit Loch
function strasse(b,{rund=true,zeit='mild',sonne=[-.3,.42,-.72],auf=.75,staerke,...o}={}){const w=W.strasseStadt(b,{stand:'fahrbahn',zeit,himmel:{sonne,weite:5,ziel:[0,.9,0],fern:22,...(staerke?{staerke}:{})},...o});b.ausschneiden(w,[-.85,.95,-1.33,.79],{von:-.3,bis:.2});if(auf)b.aufheller(auf,'#ffe9d6');
  for(const [x,z] of [[-1.25,-1.5],[1.35,-1.35]])W.verkehrsschild&&leitkegel(b,x,z);return{w,s:schacht(b,rund)}}
function leitkegel(b,x,z,s=1){const g=new T.Group(),o=b.mat('#f25a1a',{rau:.45}),h=b.mat('#f5f3ee',{rau:.35});b.quader(.36,.035,.36,b.mat('#26282b',{rau:.8}),[0,.0175,0],null,{eltern:g,r:.012});b.dreh([[.125,.03],[.118,.045],[.034,.62],[.026,.63],[0,.63]],o,null,null,{eltern:g});b.dreh([[.0965,.222],[.0665,.40]],h,null,null,{eltern:g}).scale.set(1.02,1,1.02);b.dreh([[.054,.475],[.0405,.555]],h,null,null,{eltern:g}).scale.set(1.03,1,1.03);g.position.set(x,.03,z);g.scale.setScalar(s);b.add(g);return g}
// Aufgeschnittener Untergrund: vorne Erdschichten, oben die Straße
function querschnitt(b,rund){const w=W.strasseStadt(b,{stand:'fahrbahn',zeit:'mild',autos:true,laub:false,himmel:{sonne:[.42,.72,.62],weite:4.4,ziel:[0,-1,0],fern:20}});b.ausschneiden(w,[-30,30,.58,40]);b.ausschneiden(w,[-.85,.95,-1.33,.6],{von:-.3,bis:.2});
  const s=schacht(b,rund,{offen:true}),be=b.stoff('sichtbeton',{meter:true,farbe:'#cbc5b8'}),B=b.stoff('asphalt',{meter:true,farbe:'#77767a'}),K=b.stoff('kies',{meter:1.7,farbe:'#b7a78f',tiefe:.6}),E=b.stoff('erde',{meter:true,farbe:'#a8713f'}),E2=b.stoff('erde',{meter:.8,farbe:'#7d5230'}),R=s.R;
  const lagen=[[.05,-.12,B],[-.12,-.42,K],[-.42,-1.75,E],[-1.75,-4.6,E2]];for(const q of [-1,1])lagen.forEach(([o,u,m],i)=>{const x0=i?R+.1:.9;b.quader(4-x0,o-u,1.6,m,[q*(4+x0)/2,(o+u)/2,-.2+(i===3?.012:i*.004)],null,{r:.012})});
  for(const q of [-1,1]){b.quader(.1,3.62,.62,be,[q*(R+.05),Y0-.3-1.81,.29],null,{r:.006})}b.quader(2*R+.2,.2,1.24,be,[0,s.fuss-.1,0],null,{r:.006});b.quader(9,.9,1.6,E2,[0,s.fuss-.65,-.19]);
  // Steine und Rohr im Erdreich
  const st=b.stoff('fels',{meter:.5,farbe:'#b9aa95'});for(let i=0;i<34;i++){const q=i%2?1:-1,x=q*(.86+zufall(i,1)*1.5),y=-.62-zufall(i,2)*3.2,r=.025+.07*zufall(i,3)**2,k=b.netz(new T.IcosahedronGeometry(r,3),st,[x,y,.592],[zufall(i,4)*6,zufall(i,5)*6,0]);k.scale.set(1.3,.85,.6)}
  const rohr=b.stoff('rost',{meter:.6,farbe:'#b56b45'});b.zylinder(.13,1.4,rohr,[1.42,-1.25,-.02],[PI/2,0,0],{offen:true}).material.side=T.DoubleSide;b.netz(new T.TorusGeometry(.13,.018,10,40),rohr,[1.42,-1.25,.68]);
  return{w,s}}
function stirnlampe(b,m){const g=new T.Group();b.zylinder(.024,.022,b.mat('#25272a',{rau:.4}),[0,0,0],[PI/2,0,0],{eltern:g});b.zylinder(.018,.006,b.leucht('#fff3d0',1.6),[0,0,.012],[PI/2,0,0],{eltern:g});
  // sitzt auf der Helmschale: Auftreffpunkt eines Strahls von vorn, entlang der Flächennormalen ausgerichtet, 4 mm eingelassen
  const hut=m.zubehoer?.hut;let best=null;hut?.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,i=o.geometry.index,A=V(),B=V(),C=V(),h=V(),ray=new T.Ray(V(0,.098,.5),V(0,0,-1)),n=i?i.count:p.count;for(let k=0;k<n;k+=3){const j=q=>i?i.getX(k+q):k+q;A.fromBufferAttribute(p,j(0));B.fromBufferAttribute(p,j(1));C.fromBufferAttribute(p,j(2));if(ray.intersectTriangle(A,B,C,false,h)&&(!best||h.z>best.p.z)){const N=B.clone().sub(A).cross(C.clone().sub(A)).normalize();if(N.z<0)N.negate();best={p:h.clone(),n:N}}}});
  const P=best?.p||V(0,.105,.125),N=best?.n||V(0,.3,1).normalize();g.position.copy(P).addScaledVector(N,.007);g.quaternion.setFromUnitVectors(V(0,0,1),N);
  const gum=b.mat('#1d1f22',{rau:.8});b.quader(.034,.030,.006,gum,[0,0,-.010],null,{eltern:g});m.kopf.add(g);return g}
const linie=(b,l,f,r=.009)=>{const g=new T.Group(),m=b.leucht(f,1.1);b.netz(new T.CylinderGeometry(r,r,l,12).rotateZ(PI/2),m,null,null,g);for(const s of [-1,1])b.netz(new T.SphereGeometry(r*2.1,18,12),m,[s*l/2,0,0],null,g);g.traverse(o=>o.castShadow=o.receiveShadow=false);b.add(g);return g};
// Hand anlegen (Ziel aus griffziel)
const halt=(m,n,G,f=.4,je={},o={})=>m.hand(n,G.ziel,{finger:G.finger,flaeche:G.flaeche,...o}).finger(n,f,je);
// Haltung zwischen bequem A und gebückt B, Füße fest: s kommt von hinlangen
const buecken=(m,A,B,fl,fr)=>s=>{const o={};for(const k in B)o[k]=Array.isArray(B[k])?B[k].map((v,i)=>lerp(A[k]?.[i]||0,v,s)):lerp(A[k]||0,B[k],s);m.pose({...A,...o});m.fuss('l',V(...fl)).fuss('r',V(...fr))};
const auf=(g,...p)=>g.localToWorld(V(...p));
// Deckel um seine Vorderkante aufklappen: w=0 liegt im Rahmen, PI/2 steht senkrecht; hub = Anheben, dreh = um die Hochachse
function klappe(d,w,hub=0,dreh=0){d.rotation.set(0,0,0);d.quaternion.setFromAxisAngle(V(0,1,0),dreh).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),w));const c=V(0,sin(w)*DR,DR-cos(w)*DR);if(w>1.2)c.z*=1-stufe(1.2,PI/2,w)*(hub>0?stufe(0,.12,hub):0);d.position.set(0,Y0+hub,0).add(c.applyAxisAngle(V(0,1,0),dreh));d.updateMatrixWorld(true)}
const haenge=(k,d)=>{const p=d.localToWorld(V(0,-.025,-DR-.03));k.position.copy(p)};
// Krümel und Staub, die beim Anheben von der Kante fallen
const rieseln=(b,ab,bis,ort,n=70)=>b.teilchen(n,'punkt',(i,t)=>{const p=.55,a=((t/p+zufall(i))%1)*p,t0=t-a;if(t0<ab||t0>bis)return null;const o=ort(t0);return{p:[o[0]+(zufall(i,1)-.5)*.56,o[1]-4.9*a*a,o[2]+(zufall(i,2)-.5)*.05],s:.003+.007*zufall(i,3),a:.8*(1-a/p),c:[.9,.75,.55],h:.1}});
const ruetteln=(t,t0,s=.02,d=9)=>t<t0?0:s*exp(-(t-t0)*d);

// Einblendung im oberen Drittel, an der Kamera befestigt: zeilen=[[text,gelb,größe]], y = Oberkante als Anteil der Bildhöhe
function hookText(b,zeilen,{y=.035,bis=1.8,max=.90}={}){const W0=1080,H0=420,c=document.createElement('canvas');c.width=W0;c.height=H0;const g=c.getContext('2d');let yy=14;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const [txt,gelb,gr=150] of zeilen){let fs=gr;g.font=`900 ${fs}px Montserrat`;const w=g.measureText(txt).width+fs*.24;if(w>W0*max){fs*=W0*max/w;g.font=`900 ${fs}px Montserrat`}yy+=fs*.56;g.lineWidth=fs*.24;g.strokeStyle='#0b0b0b';g.strokeText(txt,W0/2,yy);g.fillStyle=gelb?'#ffd21f':'#fff';g.fillText(txt,W0/2,yy);yy+=fs*.52}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(1,H0/W0),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false,depthWrite:false,fog:false}));m.renderOrder=30;m.layers.set(1);m.frustumCulled=false;b.add(m);
  m.setze=t=>{const u=clamp((t-bis+.14)/.14),k=b.cam,h=2*Math.tan(k.fov*PI/360)*.5,w=h*k.aspect;m.visible=t<bis;m.scale.setScalar(w*(1+.12*u));m.material.opacity=1-u*u;k.updateMatrixWorld();m.position.copy(k.localToWorld(V(0,h/2-y*h-w*H0/W0/2,-.5)));m.quaternion.copy(k.quaternion)};return m}
// Blick aus dem Schacht nach oben: der eckige Deckel ist durch die Öffnung gekippt, der Arbeiter reißt die Arme hoch.
// u = Sekunden seit Bild 0; der Schluss des Films spielt dieselbe Bewegung mit u<0 und läuft nahtlos in Bild 0
function schachtBild(b){schacht(b,false,{offen:true,weit:.55});const d=deckel(b,false),m=new Mensch(DIMITRI);b.add(m);stirnlampe(b,m);b.look('spannung');b.hintergrund('#cfe4f4');b.umgebung('park');b.licht({sonne:[-.6,3.4,1.1],farbe:'#fff0d8',staerke:3.4,umgebung:.5,weite:1.8,ziel:[0,-1,0],kante:.5});
  b.punkt([.55,-1.75,1.15],'#ffd9a8',1.5,3);b.punkt([-.45,-2.3,.7],'#8fb8ff',.8,2.4);b.strahl([-.05,.1,0],[.05,-2.6,.05],{r1:.26,r2:.5,staerke:.16,farbe:'#fff0cc'});b.staub({mitte:[0,-1,.2],groesse:[1,2,.9],n:120,hell:2});
  b.teilchen(46,'ballen',(i,t)=>{const a=(t*1.1+zufall(i))%1;return{p:[(zufall(i,1)-.5)*.5,-.35-2.2*a*a,(zufall(i,2)-.5)*.5],s:.004+.011*zufall(i,3),a:.85,e:.08,c:[.25,.2,.15]}});
  // Der Deckel schrammt durch den Hals, verkantet sich mit den Seiten an den Wänden (Oberkante steckt noch 10 cm drin), ruckt nach und fällt ab .74 frei
  return u=>{const f=max(0,u-.74),k=stufe(-.62,-.20,u),w=clamp((u+.62)/.60),st=u<-.02?0:exp(-(u+.02)*7)*sin((u+.02)*44),nach=.012*stufe(.20,.26,u)+.014*stufe(.46,.52,u)+.02*stufe(.66,.74,u),z=.002*sin(u*47)*stufe(.1,.3,u)*(f>0?0:1);
    d.position.set(lerp(.10,.034,k)+z,lerp(.10,-.53,w*w)-nach-4.905*f*f,lerp(-.10,.04,k)+1.5*f);
    d.quaternion.setFromAxisAngle(V(0,1,0),lerp(-PI/4,-.56,stufe(-.30,-.02,u))+.4*f).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),lerp(.35,PI/2+.30,k)+1.2*f)).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),.08*k+.035*st+1.6*nach+z*3));
    const e=stufe(-.30,.22,u),q0=stufe(.62,1.1,u);m.position.set(0,-2.86,-.20);m.stehen(u+3,{beugen:-.05-.05*e,tief:.03+.10*q0});
    for(const [n,q] of [['l',1],['r',-1]]){m.hand(n,m._p(q*lerp(.20,.33,e),lerp(1.10,1.72,e),lerp(.34,.24,e)),{finger:m._r_(-.12*q,lerp(.3,.95,e),lerp(.8,.25,e)),flaeche:m._r_(-.15*q,lerp(-.2,.35,e),lerp(.2,.85,e))});m.finger(n,lerp(.5,.10,e),{spreiz:.65*e})}
    m.schau([.05,lerp(-.75,-.62,k),1.0],.85);m.mimikFolge(u+1,[[0,'neugierig',.9],[.72,'schock',1.15,.22]]);
    b.fokus([0,-.95,-.05],{blende:.3});b.kamera([.16-.03*u,-1.56,1.30-.04*u],[.0,-.985,0],64,{t:u,roll:.05+.03*u,schuettel:.004*stufe(-.1,.1,u)+.02*f})}}

export default{
 stimmung:'neugier',
 szenen:[
 // 0 ---------- Hook: Der eckige Deckel fällt in den Schacht; dann knallt der runde zu ----------
 {name:'Eckig fällt rein',ab:{satz:0},bau(b){const S=schachtBild(b),h=hookText(b,[['ECKIG KANN',0],['REINFALLEN',1]]);return t=>{S(t);h.setze(t)}}},
 {name:'Runder knallt zu',ab:{satz:0,wort:'Gully'},bau(b){strasse(b,{auf:1.0});const d=deckel(b,true),m=new Mensch(KOFI);b.add(m);const T0=.17,TT=1.66+b.zeit(0)-.12,h=hookText(b,[['ECKIG KANN',0],['REINFALLEN',1]],{bis:1.8+b.zeit(0)-.12});b.punkt([.30,.50,.45],'#ffe9d2',.55,1.7);
   b.funken([0,Y0+.02,.05],{start:T0,n:150,tempo:3.6,auf:1.0,leben:.6,groesse:.005,dauer:.05});b.staubwolke([0,Y0,.05],{start:T0,groesse:.30,n:7,farbe:'#cfc8bc',dauer:.7});b.staub({mitte:[0,1,0],groesse:[3,2,3],n:120,hell:1.2});
   return t=>{const w=t<T0?.62*(1-(t/T0)**2):.035*exp(-(t-T0)*7)*abs(cos((t-T0)*26));klappe(d,w);
     m.position.set(0,.05,-.80);const los=stufe(T0-.12,T0+.14,t),hoch=stufe(T0+.1,T0+.7,t);
     const G=[['l',1],['r',-1]].map(([n,q])=>{const K=auf(d,.17*q,-.004,-DR+.01),g=griffziel(K,[-.1*q,.25,1],[0,-1,.2],{vor:.075,ab:.028});g.ziel.lerp(V(q*.42,.62+.12*hoch,-.36),los);g.finger.lerp(V(.35*q,.45,.8),los).normalize();g.flaeche.lerp(V(-.1*q,-.1,.95),los).normalize();return[n,g]});
     hinlangen(m,buecken(m,{beugen:.62,tief:.50,kopf:[-.2,0,0]},{beugen:1.05,tief:.62,kopf:[-.5,0,0]},[.25,.05,-.74],[-.25,.05,-.86]),G);for(const [n,g] of G)halt(m,n,g,lerp(.55,.10,los),{dau:.1,spreiz:.6*los});
     m.schau([.2,1.1,1.7],.95);m.mimikFolge(t,[[0,'anstrengung',1],[T0+.12,'ratlos',1.1,.25]]);b.fokus([0,.45,-.2],{blende:.45});b.kamera(kf(t,[[0,[.30,1.20,1.20]],[TT,[.24,1.16,1.12]],[TT+.36,[.16,1.22,1.72]],[1.3,[.14,1.24,1.70]]]),kf(t,[[0,[0,.10,-.10]],[TT,[0,.10,-.10]],[TT+.36,[0,.44,-.26]],[1.3,[0,.44,-.26]]]),48,{t,schuettel:ruetteln(t,T0,.030,7),roll:-.04+.03*t});h.setze(t)}}},
 // 1 ---------- Aus dem Schacht gesehen ----------
 {name:'Von unten',ab:{satz:1},bau(b){const {s}=strasse(b,{rund:false,sonne:[-.25,.8,.35],auf:0});const d=deckel(b,false),m=new Mensch(DIMITRI);b.add(m);const cut=b.zeit(1,'umbringen')-.22;b.punkt([.25,-.75,.35],'#ffd9a0',.9,2.6);b.punkt([-.3,-2.2,.4],'#8fb8ff',.8,2.2);stirnlampe(b,m);b.look('spannung');
   b.staub({mitte:[0,-1,0],groesse:[.9,2.4,.9],n:140,hell:2.2,korn:.9});b.teilchen(46,'ballen',(i,t)=>{const a=(t*.9+zufall(i))%1,x=(zufall(i,1)-.5)*.5,z=(zufall(i,2)-.5)*.5;return{p:[x,-.25-2.6*a*a,z],s:.004+.012*zufall(i,3),a:.8,e:.1,c:[.25,.2,.15]}});
   return t=>{const hinten=t>=cut;m.position.set(0,s.fuss,-.04);m.visible=hinten;
     if(!hinten){const u=t/cut,f=max(0,t-.66);d.position.set(lerp(.32,.02,stufe(0,.6,t)),Y0+.09-4.905*f*f,lerp(-.22,-.02,u));d.rotation.set(0,PI/4+.25*u,0);d.rotateX(lerp(.30,1.30,stufe(.05,.95,t)));d.rotateZ(.35*u);b.fokus([0,-.2,0],{blende:.3});b.kamera([.05+.02*sin(t*3),s.fuss+1.35,.16],[0,1,-.02],50,{t,roll:.25*u,schuettel:.006*u})}
     else{const u=t-cut,e=stufe(.0,.4,u);m.stehen(t,{beugen:-.10,tief:.05});for(const [n,q] of [['l',1],['r',-1]]){m.hand(n,m._p(q*lerp(.24,.30,e),lerp(1.2,1.50,e),.30),{finger:m._r_(-.1*q,.8,.45),flaeche:m._r_(-.1*q,.45,.75)});m.finger(n,.10,{spreiz:.7})}m.schau([0,.6,.25],1);m.mimik('schock',1.15,{t});
       const v=max(0,u-1.02),f=.27+v*.9;d.position.set(.27-.16*f,-1.0-1.0*v-4.905*v*v,.20-.10*f);d.rotation.set(0,.6+f,0);d.rotateX(1.25-1.0*f);d.visible=u>1.02;b.fokus(m.kopf,{blende:.4});b.kamera([.06,s.fuss+2.55-.12*u,.46],[0,s.fuss+1.66,.08],44,{t,roll:.12-.14*u,schuettel:.008*u})}}}},
 // 2 ---------- Der quadratische Deckel ----------
 {name:'Quadrat',ab:{satz:2},bau(b){strasse(b,{rund:false});const d=deckel(b,false,{oese:true}),k=kette(b),m=new Mensch(SORAYA);b.add(m);b.staub({n:140});rieseln(b,.95,2.6,()=>[0,Y0+.02,-.28]);
   return t=>{const w=stufe(.95,3.2,t)*.88;klappe(d,w);haenge(k,d);m.position.set(-.56,.05,-.52);m.rotation.y=.70;const G=griffziel(k.position.clone().add(V(0,.44-.14*stufe(1.5,3.1,t),0)),[.9,.05,.42],[.42,0,-.9],{vor:.085,ab:.022});
     hinlangen(m,buecken(m,{beugen:.10,tief:.34,kopf:[-.05,0,0]},{beugen:1.0,tief:.5,kopf:[-.4,0,0]},[-.50,.05,-.40],[-.74,.05,-.66]),[['l',G]]);halt(m,'l',G,.92,{dau:.6});halt(m,'r',griffziel(m.k.os_r.getWorldPosition(V()).lerp(m.k.us_r.getWorldPosition(V()),.58).add(V(-.01,.118,0)),m._r_(.3,-.45,1),[0,-1,0],{vor:.06,ab:.03}),.42);
     m.schau(kf(t,[[0,[.5,1.02,1.75]],[.45,[.30,.72,1.3]],[1.0,[.5,1.1,1.9]]]),.9);m.mimik('selbstsicher',.9,{t});
     b.fokus(t<.7?d:m.kopf,{blende:.65});b.kamera(kf(t,[[0,[.66,1.16,1.62]],[2.8,[.42,1.0,1.78]]]),kf(t,[[0,[-.14,.50,-.20]],[2.8,[-.22,.62,-.25]]]),43,{t})}}},
 // 3 ---------- Hochkant und schräg ----------
 {name:'Hochkant und schräg',ab:{satz:3},bau(b){strasse(b,{rund:false});const d=deckel(b,false,{oese:true}),k=kette(b),m=new Mensch(SORAYA);b.add(m);b.staub({n:140});const ts=b.zeit(3,'schräg'),cut=b.zeit(3,'ist')-.12,tl=b.zeit(3,'Loch',0),tb=b.zeit(3,'breiter'),td=b.zeit(3,'Deckel');
   const q=linie(b,.735,'#2fe56b'),r=linie(b,.6,'#ff4a3a'),s1=b.schrift('76 cm',{hoehe:.085,farbe:'#35e06f',immerVorn:true}),s2=b.schrift('60 cm',{hoehe:.085,farbe:'#ff6a5e',immerVorn:true});
   return t=>{const oben=t>=cut,hub=(oben?.15:.42)+.012*sin(t*1.7),dr=-stufe(ts-.75,ts+.35,t)*PI/4;d.quaternion.setFromAxisAngle(V(0,1,0),dr).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2));d.position.set(0,Y0+hub+DR,.02);d.updateMatrixWorld(true);haenge(k,d);
     const st=(a,b)=>{const u=stufe(a,b,t),w=-u*PI/4;return[w,.05*sin(u*PI)]},um=(w,q,z)=>V(q*.14*cos(w)-(.60+z)*sin(w),.05,-q*.14*sin(w)-(.60+z)*cos(w)),[wl,hl]=st(ts-.75,ts-.2),[wr,hr]=st(ts-.25,ts+.35),fl=um(wr,1,.02),fr=um(wl,-1,.05);fl.y+=hr;fr.y+=hl;m.position.copy(um(dr,0,0));m.rotation.y=dr;const n=V(0,-1,0).applyQuaternion(d.quaternion),G=[['l',1],['r',-1]].map(([h,s])=>[h,griffziel(auf(d,s*(DR+.002),-.025,-.10),V(0,-.12,0).addScaledVector(n,-1),V(-s,0,0).applyQuaternion(d.quaternion),{vor:.065,ab:.026})]);
     hinlangen(m,buecken(m,{beugen:.16,tief:.02,kopf:[-.05,0,0]},{beugen:1.15,tief:.45,kopf:[-.4,0,0]},fl.toArray(),fr.toArray()),G);for(const [h,g] of G)halt(m,h,g,.5,{dau:.2});
     m.schau(!oben?[.35,1.3,2.2]:oben?[.1,1.2,.9]:d.position,.85);m.mimik(t<ts-.3?'neugierig':'staunen',.9,{t});
     const z=clamp((t-tl)/.3),z2=clamp((t-td+.55)/.3);q.visible=s1.visible=oben&&t>tl;r.visible=s2.visible=oben&&z2>0;q.position.set(0,Y0+.004,0);q.rotation.y=r.rotation.y=dr;q.scale.setScalar(max(.001,raus(z)));r.scale.setScalar(max(.001,raus(z2)));r.position.set(0,Y0+hub-.006,.02);
     s1.position.set(-.20,Y0,.10);s2.position.set(.02,Y0+hub+.16,.10);s1.scale.setScalar(max(.001,feder(z)*(1+(t>tb?.14*max(0,sin((t-tb)*9))*exp(-(t-tb)*2.5):0))));s2.scale.setScalar(max(.001,feder(z2)));
     if(!oben){b.fokus(m.kopf,{blende:.7});b.kamera(kf(t,[[0,[.72,1.18,1.90]],[cut,[.42,1.36,1.80]]]),kf(t,[[0,[.03,1.02,-.2]],[cut,[.10,1.02,-.2]]]),44,{t})}
     else{const u=t-cut;b.fokus([0,.2,0],{blende:.3});b.kamera(kf(u,[[0,[.42,2.10,1.24]],[2.9,[-.06,2.36,1.02]]]),kf(u,[[0,[.05,.10,.10]],[2.9,[.07,.10,.13]]]),54,{t})}
     for(const s of [s1,s2])s.quaternion.copy(b.cam.quaternion)}}},
 // 4 ---------- Durch das Loch auf den Arbeiter ----------
 {name:'Rutscht durch',ab:{satz:4},bau(b){const {s}=querschnitt(b,false);const d=deckel(b,false,{oese:true}),k=kette(b),m=new Mensch(DIMITRI);b.add(m);stirnlampe(b,m);const tr=b.zeit(4,'durchrutschen'),ta=tr+.90,tf=b.zeit(4,'fallen');b.punkt([.4,-1.5,1.0],'#ffd0a0',.9,3.2);b.punkt([-.45,-2.7,.5],'#8fb8ff',.7,2.4);b.look('spannung');
   const st=b.strahl([-.05,.0,0],[.05,-3.2,.0],{r1:.24,r2:.5,staerke:.13,farbe:'#fff0cc'});b.funken([-.19,Y0-.02,.19],{start:tr+.12,dauer:.45,n:120,tempo:2.4,auf:1.1,leben:.7,groesse:.004,boden:null,richtung:[-.4,.6,.6]});b.funken([.19,Y0-.02,-.19],{start:tr+.12,dauer:.45,n:80,tempo:2.2,auf:1.1,leben:.7,groesse:.004,boden:null,richtung:[.4,.6,.5]});b.staubwolke([0,Y0,0],{start:tr+.15,groesse:.32,n:16,farbe:'#f1f0ee',dauer:1.6});b.staub({mitte:[0,-1.6,.1],groesse:[1.1,3.2,.8],n:150,hell:1.8});
   b.teilchen(40,'ballen',(i,t)=>{const a=t-tr-.1-zufall(i)*.8;if(a<0)return null;return{p:[(zufall(i,1)-.5)*.5,-.2-1.6*a*a,(zufall(i,2)-.5)*.5],s:.006+.012*zufall(i,3),a:.9,e:.08,c:[.22,.17,.12]}});
   return t=>{const nah=t>=ta,f=max(0,t-tr-.12),ff=max(0,t-tf-.16);let y;const kl=.654,fk=max(0,f-kl),ks=f>kl?exp(-fk*8)*sin(fk*46):0;   // kl: Deckel verkantet sich im Hals (Oberkante steckt noch 10 cm drin)
     if(!nah){y=max(-.55,Y0+DR+.10-stufe(0,tr,t)*.14-(f<.42?.62*f:.26+1.9*(f-.42)+3.6*(f-.42)**2))-.012*stufe(0,.12,fk);k.visible=true}
     else{const ruck=stufe(tf-.42,tf-.34,t);y=-.562-.05*ruck-4.905*ff*ff}
     d.quaternion.setFromAxisAngle(V(0,1,0),-PI/4+.28*stufe(kl-.16,kl,f)+.5*ff).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2+(nah?.06+.03*sin(t*38)*(ff>0?0:stufe(tf-.42,tf-.34,t))+1.5*ff:.02*sin(t*30)*(f>0&&f<.42)+.06*stufe(kl-.1,kl,f)))).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),.05*stufe(kl-.06,kl,f)+.04*ks));d.position.set(0,y,nah?.06+.9*ff:0);d.updateMatrixWorld(true);
     const los=nah||f>.05;if(!los)haenge(k,d);else k.position.set(.02*sin(t*9),Y0+.62+.35*stufe(.05,.6,f),.02*cos(t*7));
     m.position.set(0,s.fuss,.02);const u=t-ta,e=nah?stufe(.02,.80,u):0,g=nah?stufe(1.0,1.7,u):0;
     const bl=nah?stufe(.05,1.0,u):0,bz=V(.08,s.fuss+1.50,1.0).lerp(V(0,s.fuss+2.32,.95),bl).toArray(),mf=()=>m.mimikFolge(t,[[0,'konzentriert',.8],[ta+.10,'schock',1.1,.65],[ta+1.10,'panik',1.1,.45]]);
     if(e<=0){m.stehen(t,{beugen:.14,tief:.04});m.hand('r',m._p(-.14,1.02+.02*sin(t*8),.36),{finger:m._r_(.2,.1,1),flaeche:m._r_(.6,-.5,0)}).hand('l',m._p(.16,1.0,.36),{finger:m._r_(-.2,.1,1),flaeche:m._r_(-.6,-.4,0)}).finger('l',.6).finger('r',.6);m.schau(bz,.75);mf()}
     else{m.stehen(t,{beugen:.14*(1-e)-.06*e,tief:.04+.16*g});m.schau(bz,.75);for(const [n,q] of [['l',1],['r',-1]]){m.hand(n,m._p(q*lerp(.15,.27,e),lerp(q>0?1.0:1.02,1.47,e)+(q<0?.02*sin(t*8)*(1-e):0)+.02*g,lerp(.36,.26,e)),{finger:m._r_(lerp(-.2,-.1,e)*q,lerp(.1,.9,e),lerp(1,.35,e)),flaeche:m._r_(lerp(-.6,-.15,e)*q,lerp(q>0?-.4:-.5,.55,e),lerp(0,.7,e))});m.finger(n,lerp(.6,.12,e),{spreiz:.6*e})}mf()}
     if(!nah){b.fokus(d,{blende:.35});b.kamera(kf(t,[[0,[.75,.95,3.4]],[tr,[.55,.45,3.2]],[ta-.08,[.25,-1.15,3.3]]]),kf(t,[[0,[0,.10,0]],[tr,[0,-.05,0]],[ta-.08,[0,-1.12,0]]]),42,{t,schuettel:.006*(f>0&&f<.5)+ruetteln(f,kl,.02,9)})}
     else{b.fokus(m.kopf,{blende:.45});b.kamera(kf(u,[[0,[.40,-1.95,1.45]],[.8,[.28,-2.02,1.50]],[2.3,[-.22,-2.12,1.85]]]),kf(u,[[0,[0,-1.98,.05]],[.8,[0,-1.95,.05]],[2.3,[0,-1.98,.05]]]),44,{t,schuettel:.006*g+.02*ff,roll:.05*g})}}}},
 // 5 ---------- Überall gleich breit ----------
 {name:'Kreis',ab:{satz:5},bau(b){strasse(b);const d=deckel(b,true),m=new Mensch(SORAYA);b.add(m);b.staub({n:140});const z=b.zeit(5,'überall')-.12,F=['#2fe56b','#ffd21f','#39b8ff','#ff6fc8'],L=F.map(f=>linie(b,.6,f,.0085)),lauf=b.netz(new T.TorusGeometry(.302,.0065,10,96).rotateX(PI/2),b.leucht('#ffffff',1.2),[0,Y0+.012,0]);lauf.castShadow=false;
   return t=>{const dr=t*.55;d.position.set(0,Y0,0);d.rotation.set(0,dr,0);L.forEach((l,i)=>{const u=raus((t-z-i*.24)/.3);l.visible=u>0;l.position.set(0,Y0+.014+i*.0016,0);l.rotation.y=dr+i*PI/4+(1-u)*.9;l.scale.set(max(.001,u),1,1)});const g=clamp((t-z-1.05)/.3);lauf.visible=g>0;lauf.scale.setScalar(1+.12*(1-raus(g)));
     m.position.set(-.09,.05,-.62);m.rotation.y=.12;m.pose({tief:.54,beugen:.85+.02*sin(t*1.9),kopf:[-.3,0,0]});m.fuss('l',V(.13,.05,-.52)).fuss('r',V(-.32,.05,-.66));for(const [n,q] of [['l',1],['r',-1]]){const K=m.k['os_'+n].getWorldPosition(V()).lerp(m.k['us_'+n].getWorldPosition(V()),.86).add(V(0,.07,0));halt(m,n,griffziel(K,m._r_(-.25*q,-.35,1),[0,-1,0],{vor:.06,ab:.03}),.32)}
     m.schau(kf(t,[[0,[.35,.85,1.6]],[1.0,[.25,1.5,1.7]]]),.9);m.mimik(t<1.5?'neugierig':'stolz',.95,{t});
     b.fokus(t<2?[0,.1,-.05]:m.kopf,{blende:.4});b.kamera(kf(t,[[0,[.58,1.12,1.50]],[1.2,[.27,2.14,1.12]],[3,[-.22,2.06,1.10]]]),kf(t,[[0,[0,.14,-.08]],[1.2,[0,.02,.03]],[3,[-.02,.04,.03]]]),57,{t})}}},
 // 6 ---------- Bleibt hängen ----------
 {name:'Bleibt hängen',ab:{satz:6},bau(b){const {s}=querschnitt(b,true);const d=deckel(b,true,{oese:true}),k=kette(b),m=new Mensch(DIMITRI);b.add(m);stirnlampe(b,m);const S=[0,.56,1.12],cut=b.zeit(6,'bleibt')-.05,A=[-.5,.75,.1],auf_=.20;b.punkt([.4,-1.5,1.0],'#ffd0a0',.9,3.2);b.punkt([-.45,-2.7,.5],'#8fb8ff',.7,2.4);b.strahl([-.05,.0,0],[.05,-3.2,.0],{r1:.24,r2:.5,staerke:.12,farbe:'#fff0cc'});
   S.forEach((q,i)=>{for(const s of [-1,1]){const x=cos(A[i])*LOCH*s,z=-sin(A[i])*LOCH*s;b.funken([x,Y0,z],{start:q+auf_,n:46,tempo:3,auf:.9,leben:.45,groesse:.0045,richtung:[s*.7*cos(A[i]),.8,-s*.5*sin(A[i])+.3]})}b.staubwolke([0,Y0,0],{start:q+auf_,groesse:.24,n:9,farbe:'#f1f0ee',dauer:.8})});b.staub({mitte:[0,-1.2,.1],groesse:[1.2,3.4,.8],n:150,hell:1.6});
   const sitz=Math.sqrt(DR*DR-LOCH*LOCH);
   // Blick von oben ins Loch: Schachtwand, die nach unten im Dunkeln verschwindet, mit Steigeisen (nur in den Aufsichten)
   const tiefe=new T.Group();b.add(tiefe);{const g=new T.CylinderGeometry(LOCH-.004,LOCH-.004,1.5,64,24,true);g.translate(0,Y0-.07-.75,0);const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const h=clamp((Y0-.07-p.getY(i))/.42),q=(1-h)**2.2*.85+.012;c.set([q,q*.97,q*.92],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3));const w=b.netz(g,new T.MeshStandardMaterial({color:'#7d776d',roughness:1,vertexColors:true,side:T.DoubleSide}),[0,0,0],null,tiefe);w.castShadow=false;b.netz(new T.CircleGeometry(LOCH,40).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#020202'}),[0,Y0-1.5,0],null,tiefe);
     [.17,.36].forEach((h,i)=>{const f=b.mat(['#d9a11c','#6b4d0c'][i],{rau:.5}),z=-LOCH+.055;b.zylinder(.011,.20,f,[0,Y0-.07-h,z],[0,0,PI/2],{eltern:tiefe});for(const s of [-1,1])b.zylinder(.011,.07,f,[.10*s,Y0-.07-h,z-.03],[PI/2,0,0],{eltern:tiefe})})}
   return t=>{const i=t<S[1]?0:t<S[2]?1:2,p=t-S[i],nah=t>=cut,f=min(1,p/auf_),st=p>auf_?exp(-(p-auf_)*9)*sin((p-auf_)*46):0;const y=Y0+sitz+(1-f*f)*.42+.012*abs(st);
     d.quaternion.setFromAxisAngle(V(0,1,0),A[i]).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2+.05*st));if(i===2)d.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),.0));d.position.set(0,y,0);d.updateMatrixWorld(true);haenge(k,d);k.position.y+=.0;
     m.position.set(0,s.fuss,.02);tiefe.visible=!nah;
     if(!nah){m.stehen(t,{beugen:-.1});m.schau([0,0,.3],.9);m.mimik('schock',.8,{t});b.fokus(d,{blende:.4});const K=[[[.62,1.02,1.16],[0,.10,0]],[[-.72,.86,1.06],[0,.11,0]],[[.30,.68,.84],[0,.09,0]]][i];b.kamera(K[0].map((v,j)=>v*(1-.05*p*(j===2))),K[1],44,{t,schuettel:ruetteln(p,auf_,.018,11),roll:[.05,-.06,0][i]})}
     else{const u=t-cut,e=stufe(.15,.5,u);m.stehen(t,{beugen:-.06*(1-e)});m.schau(u<.42?[0,0,.3]:[.2,-1.8,1.9],.9);m.mimik(u<.42?'erleichtert':'grinsen',1,{t});m.hand('r',m._p(-.20,lerp(1.05,1.36,e),.36),{finger:m._r_(.75,.15,.55),flaeche:m._r_(.6,-.05,-.8)}).finger('r',lerp(.4,1,e),{dau:-1.1*e});
       b.fokus(u<.45?d:m.kopf,{blende:.35});b.kamera(kf(u,[[0,[.48,.50,1.55]],[.28,[.42,.46,1.50]],[.80,[.22,-1.72,1.55]],[1.5,[.16,-1.76,1.32]]]),kf(u,[[0,[0,.08,0]],[.28,[0,.05,0]],[.80,[-.06,-1.92,.05]],[1.5,[-.08,-1.92,.05]]]),44,{t})}}}},
 // 7 ---------- Und noch was ----------
 {name:'Und noch was',ab:{satz:7},bau(b){strasse(b);const d=deckel(b,true);d.position.set(0,Y0,0);const m=new Mensch(SORAYA),n=new Mensch(KOFI);b.add(m);b.add(n);b.staub({n:120});return t=>{m.position.set(.02,.05,.15);m.rotation.y=.12;m.gestik('zeigefinger',t+.35,{mimik:false});m.schau([.2,1.5,2.4],.95);m.mimik('selbstsicher',1,{t:t+.3,leben:false});m.reden(t,{worte:b.worte(7)});n.position.set(-.85,.05,-1.3);n.rotation.y=.6;n.stehen(t,{beugen:.12});n.schau([.6,1.2,1],.8);n.mimik('neugierig',1,{t});b.fokus(m.kopf,{blende:.9});b.kamera(kf(t,[[0,[.55,1.50,2.05]],[.32,[.30,1.50,1.52]],[1.1,[.24,1.50,1.48]]]),[-.07,1.31,.12],38,{t})}}},
 // 8 ---------- 50 Kilo ----------
 {name:'Fünfzig Kilo',ab:{satz:8},bau(b){strasse(b,{sonne:[-.35,.44,.62],auf:.25});const d=deckel(b,true),m=new Mensch(KOFI),n=new Mensch(SORAYA);b.add(m);b.add(n);const tk=b.zeit(8,'fünfzig')-.02,s=b.schrift('50 KG',{hoehe:.23,farbe:'#ffd21f',pos:[0,1.62,-.1],immerVorn:true});b.staub({n:140});b.punkt([.35,.75,1.25],'#ffe9d2',.6,2.2);
   b.staubwolke([0,.06,.55],{start:tk,groesse:.55,n:24,farbe:'#f1f0ee',dauer:1.5});b.funken([0,.07,.55],{start:tk,n:120,tempo:3.8,auf:1.2,leben:.7,groesse:.005});
   return t=>{const fall=min(1,max(0,t-tk+.2)/.2)**2,z=sin(t*31)*.003*(1-fall),h=lerp(.03,.36,stufe(.1,1.5,t))*(1-fall)+(t>tk?.025*abs(sin((t-tk)*20))*exp(-(t-tk)*8):0);d.quaternion.setFromAxisAngle(V(1,0,0),PI/2-.13);d.position.set(z,.055+DR*cos(.13)+h,.50);d.updateMatrixWorld(true);
     m.position.set(0,.05,.04);const G=[['l',1],['r',-1]].map(([q,k])=>[q,griffziel(auf(d,k*(DR+.003),-.025,.015),[-.10*k,-.45,.9],[-k,0,0],{vor:.072,ab:.026})]);
     hinlangen(m,buecken(m,{beugen:.22,tief:.04,kopf:[-.1,0,.02*sin(t*23)]},{beugen:1.12,tief:.50,kopf:[-.45,0,.02*sin(t*23)]},[.30,.05,.00],[-.30,.05,.08]),G);for(const [q,g] of G)halt(m,q,g,.58,{dau:.2},{ellbogen:V(q==='l'?.7:-.7,-.1,-.6)});
     m.schau([.25,1.25,2.6],.9);m.mimikFolge(t,[[0,'anstrengung',1.05],[tk+.08,'schwitzen',1.1,.25]]);n.position.set(.66,.05,-1.25);n.rotation.y=-.45;if(t<tk+.05)n.gestik('nachdenken',t+1);else n.gestik('erschrecken',t-tk-.05);
     s.visible=t>tk;s.scale.setScalar(max(.001,feder((t-tk)/.4)));b.fokus(m.kopf,{blende:.6});b.kamera(kf(t,[[0,[.80,.72,2.45]],[tk-.1,[.45,.95,2.05]],[tk+.2,[.32,1.0,2.95]],[3.2,[.22,1.05,2.75]]]),kf(t,[[0,[0,.78,.2]],[tk-.1,[0,.98,.2]],[tk+.2,[0,.84,.1]],[3.2,[0,.84,.1]]]),44,{t,schuettel:ruetteln(t,tk,.04,7)});s.quaternion.copy(b.cam.quaternion)}}},
 // 9 ---------- Nicht tragen ----------
 {name:'Nicht tragen',ab:{satz:9},bau(b){strasse(b,{sonne:[-.35,.44,.62],auf:.25});const d=deckel(b,true),m=new Mensch(KOFI);b.add(m);b.staub({n:140});const tn=b.zeit(9,'nicht');
   return t=>{const w=.12*sin(t*2.6),a=.55,l=w*DR;d.quaternion.setFromAxisAngle(V(0,1,0),a).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2)).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),w));d.position.set(.38+l*cos(a),.055+DR,.32-l*sin(a));d.updateMatrixWorld(true);
     m.position.set(-.10,.05,-.02);m.rotation.y=.72;const G=griffziel(d.position.clone().add(V(-.02,DR+.002,0)),[.80,-.10,.45],[0,-1,0],{vor:.08,ab:.032}),e=stufe(tn-.55,tn-.2,t),z=sin((t-tn)*13)*.045*e;
     hinlangen(m,buecken(m,{beugen:.30,tief:.34,kopf:[-.1,0,0]},{beugen:1.3,tief:.62,kopf:[-.6,0,0]},[.02,.05,-.16],[-.20,.05,.16]),[['l',G]]);halt(m,'l',G,.14,{spreiz:.3});
     const B=m.k.brust.getWorldPosition(V());m.hand('r',B.add(m._r_(-.30+z,lerp(-.25,.10,e),lerp(.24,.30,e))),{finger:m._r_(.1+z*4,1,.1),flaeche:m._r_(.1,-.1,1)}).finger('r',lerp(.4,.95,e),{zei:lerp(.4,0,e),dau:lerp(.3,.9,e)});
     m.schau([.42,1.2,2.4],.92);m.mimik('grinsen',.95,{t});b.fokus(m.kopf,{blende:.7});b.kamera(kf(t,[[0,[.85,1.05,2.10]],[2.2,[.42,1.10,2.0]]]),kf(t,[[0,[.12,.80,.1]],[2.2,[.03,.88,.1]]]),42,{t})}}},
 // 10 ---------- Weggerollt ----------
 {name:'Weg damit',ab:{satz:10},bau(b){strasse(b,{sonne:[-.28,.40,-.8],auf:1.1});const d=deckel(b,true),m=new Mensch(KOFI);b.add(m);b.staub({mitte:[0,1,-2],groesse:[4,2.4,5],n:200,hell:1.4});const v=1.1,tl=b.zeit(10,'weg')+.10;
   return t=>{const z=-5.2+v*t,frei=max(0,t-tl),zd=z+.46+.35*frei*min(1,frei*1.4),x=.20;d.quaternion.setFromAxisAngle(V(0,1,0),PI/2).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),PI/2)).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),-zd/DR));d.position.set(x,.052+DR,zd);
     m.position.set(-.12,.05,z);const G=griffziel([x,.052+2*DR+.004,z+.44],[.15,-.12,1],[0,-1,0],{vor:.08,ab:.032}),e=stufe(0,.75,frei);G.ziel.lerp(m._p(.40,1.32,.30),e);G.finger.lerp(V(.1,1,.1),e).normalize();G.flaeche.lerp(V(0,.1,1),e).normalize();
     hinlangen(m,s=>m.gehen(m.gehPhase(z),{beugen:.05+1.15*s}),[['l',G]]);halt(m,'l',G,.10,{spreiz:.3*e});
     m.schau([.8,1.2,z+3],.85);m.mimik('begeistert',1,{t});const kz=z+lerp(2.7,2.35,t/2.4);b.fokus(m.kopf,{blende:.6});b.kamera([lerp(1.25,.95,t/2.4),lerp(.60,.85,t/2.4),kz],kf(t,[[0,[.04,.72,z+.18]],[2.4,[.04,1.06,z+.18]]]),44,{t})}}},
 // 11 ---------- Schleife: wieder im Schacht, der nächste Deckel ist eckig (läuft nahtlos in Bild 0) ----------
 {name:'Schleife Schacht',ab:{satz:10,wort:'weg',versatz:.70},bau(b){const S=schachtBild(b),D=b.dauer;return t=>S(t-D)}}
 ],
 ton:[{sfx:'kratzen',ab:{satz:0},vol:.55,versatz:-.12},{sfx:'whoosh',ab:{satz:0},vol:.6,versatz:.62},{sfx:'metall',ab:{satz:0,wort:'Gully'},vol:.7,versatz:.10},{sfx:'wumms',ab:{satz:0,wort:'Gully'},vol:.7,versatz:.10},{sfx:'spannung',ab:{satz:1},vol:.4,versatz:-.1},{sfx:'whoosh',ab:{satz:1,wort:'umbringen'},vol:.7,versatz:-.15},{sfx:'metall',ab:{satz:2},vol:.35,versatz:.8},{sfx:'whoosh',ab:{satz:3},vol:.4},{sfx:'ding',ab:{satz:3,wort:'Loch'},vol:.4},{sfx:'ding',ab:{satz:3,wort:'plötzlich'},vol:.3,versatz:.2},{sfx:'kratzen',ab:{satz:4,wort:'durchrutschen'},vol:.6,versatz:.08},{sfx:'metall',ab:{satz:4,wort:'durchrutschen'},vol:.5,versatz:.75},{sfx:'whoosh',ab:{satz:4,wort:'fallen'},vol:.6,versatz:.1},{sfx:'herz',ab:{satz:4,wort:'darunter'},vol:.5},{sfx:'metall',ab:{satz:5},vol:.35,versatz:.1},...[0,1,2,3].map(i=>({sfx:'tick',ab:{satz:5,wort:'überall'},vol:.5,versatz:-.05+i*.24})),...[0,1,2].map(i=>({sfx:'metall',ab:{satz:6},vol:.65,versatz:.14+i*.56})),{sfx:'plopp',ab:{satz:7},vol:.4},{sfx:'wumms',ab:{satz:8,wort:'fünfzig'},vol:.8},{sfx:'metall',ab:{satz:8,wort:'fünfzig'},vol:.5},{sfx:'grollen',ab:{satz:10},vol:.7,versatz:-.1},{sfx:'richtig',ab:{satz:10,wort:'weg'},vol:.4},{sfx:'metall',ab:{satz:10,wort:'weg'},vol:.45,versatz:.72}]
};
