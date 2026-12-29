// Das Büro. Reglerwand z=0 (Blick nach +z), Fenster links und rechts vom Regler, zwei Tische gegenüber, hinten Kollegentisch und Milchglastür
import {T,V,lerp,clamp,stufe,zufall,malTex} from 'fakten3d';import * as W from 'welt';
import * as D from './dinge.js';
const {sin,cos,abs,PI,floor}=Math;
export const X0=2.7,ZE=4.9,RH=2.8,RY=1.50,FX=[.70,1.96],FY=[.98,2.26],TX0=.62,TX1=1.35,TZ0=.32,TZ1=1.72,TH=.74,SX=1.74,SZ=.98,TUER={x0:1.05,x1:1.95,h:2.1};
export const WANDF='#5c8791',CREMEW='#eadfc9';
const HO='holz:#c99a62',WE='seide:#f3efe6',AN='metall:#4b525a';
// Jahreszeiten vor dem Fenster
const JZ=[['#cfe0ee','#f4f8fb','#ffffff','#5d5148'],['#a9d6f2','#e6f4f2','#f7a9c8','#7a5a44'],['#4aa8ec','#bfe4fa','#3f9a45','#6b4a30'],['#e8b98a','#f7e3c0','#e0721f','#5a3d28']];
const blickTex=i=>malTex('jz73'+i,512,520,(g,w,h)=>{const [a,c,k,s]=JZ[i],l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,a);l.addColorStop(1,c);g.fillStyle=l;g.fillRect(0,0,w,h);if(i===2){const q=g.createRadialGradient(400,90,10,400,90,120);q.addColorStop(0,'#fffbe0');q.addColorStop(.35,'#ffe98a');q.addColorStop(1,'rgba(255,240,170,0)');g.fillStyle=q;g.fillRect(260,0,252,240)}
  for(let j=0;j<4;j++){g.fillStyle=['#c9a08a','#d8c7a4','#b98f86','#c7b8b0'][j];g.globalAlpha=.75;const y=230+20*(j%2);g.fillRect(j*140-20,y,128,h);g.fillStyle=i===0?'#ffffff':'#8a5a4c';g.beginPath();g.moveTo(j*140-30,y);g.lineTo(j*140+44,y-54);g.lineTo(j*140+118,y);g.fill();g.fillStyle='#6f8796';for(let x=0;x<2;x++)for(let q=0;q<3;q++)g.fillRect(j*140+6+x*52,y+22+q*72,28,42);g.globalAlpha=1}
  g.strokeStyle=s;g.lineCap='round';const ast=(x,y,a,l,d)=>{if(d<0)return;const X=x+cos(a)*l,Y=y+sin(a)*l;g.lineWidth=d*4+2;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();ast(X,Y,a-.5-.1*d,l*.72,d-1);ast(X,Y,a+.42,l*.70,d-1)};ast(250,h,-PI/2,150,5);
  for(let j=0;j<(i===0?90:520);j++){const a=zufall(j,i+1)*7,r=Math.sqrt(zufall(j,i+9))*165,x=250+cos(a)*r,y=215+sin(a)*r*.86;g.globalAlpha=.9;g.fillStyle=i===3?['#e0721f','#f2b02c','#c9421f'][j%3]:i===1?['#f7a9c8','#ffd3e4','#f28fb6'][j%3]:i===2?['#3f9a45','#5cb552','#2f7f3c'][j%3]:'#ffffff';g.beginPath();g.ellipse(x,y,i===0?9:13,i===0?4:9,a,0,7);g.fill()}g.globalAlpha=1;if(i===0){g.fillStyle='#fff';g.fillRect(0,h-26,w,26)}});
const fallTex=i=>malTex('fall73'+i,512,512,(g,w,h)=>{g.clearRect(0,0,w,h);if(i===2)return;for(let j=0;j<(i===0?90:46);j++){const x=zufall(j,3)*w,y=zufall(j,8)*h,r=(i===0?5:9)*(0.6+zufall(j,5));g.fillStyle=i===0?'#fff':i===1?'#ffc4dc':['#d8561a','#f0a524'][j%2];for(const dx of [-w,0,w])for(const dy of [-h,0,h]){g.save();g.translate(x+dx,y+dy);g.rotate(j);g.beginPath();g.ellipse(0,0,r,i===0?r:r*.55,0,0,7);g.fill();g.restore()}}});
export function raum(b,o={}){const {kisteAm=null,kaktusAm=null,regler=true,moebel=true,vorn=true,wandV=vorn,offen=false,seiten=true,becher=true,venti=true,stuehle=true,leer=false,klammern=false}=o,R={o};b.cam.near=.04;
  const F=new W.Bauer(b,70);F.schatten=false;F.fl(X0*2,ZE,'parkett:#b98a5c',[0,0,ZE/2],[-PI/2,0,0]);F.fl(X0*2,ZE,'putz:#f1ece0',[0,RH,ZE/2],[PI/2,0,0]);
  // Reglerwand mit zwei Fenstern
  if(!offen){const wf='wand:'+WANDF,wq=(x0,x1,y0,y1)=>F.fl(x1-x0,y1-y0,wf,[(x0+x1)/2,(y0+y1)/2,0]);wq(-X0,-FX[1],0,RH);wq(-FX[0],FX[0],0,RH);wq(FX[1],X0,0,RH);for(const s of [-1,1]){const a=s<0?-FX[1]:FX[0],c=s<0?-FX[0]:FX[1];wq(a,c,0,FY[0]);wq(a,c,FY[1],RH)}}
  // Seitenwände
  if(seiten)for(const s of [-1,1])F.fl(ZE,RH,'wand:'+CREMEW,[s*X0,RH/2,ZE/2],[0,-s*PI/2,0]);
  // hintere Wand mit Türöffnung
  if(wandV){const q=(x0,x1,y0,y1)=>F.fl(x1-x0,y1-y0,'wand:'+CREMEW,[(x0+x1)/2,(y0+y1)/2,ZE],[0,PI,0]);q(-X0,TUER.x0,0,RH);q(TUER.x1,X0,0,RH);q(TUER.x0,TUER.x1,TUER.h,RH);F.fl(2.4,2.8,'wand:#cdb58c',[1.5,1.4,ZE+1.9],[0,PI,0]);F.fl(1.9,2.8,'wand:#c7ae86',[2.6,1.4,ZE+.95],[0,-PI/2,0]);F.fl(1.9,2.8,'wand:#c7ae86',[.4,1.4,ZE+.95],[0,PI/2,0]);F.fl(2.3,1.9,'parkett:#a87a50',[1.5,-.002,ZE+.95],[-PI/2,0,0]);F.fl(2.3,1.9,'putz:#e9e2d2',[1.5,RH-.1,ZE+.95],[PI/2,0,0])}
  b.add(F.ende());
  const B=new W.Bauer(b,71);
  // Fußleisten, Fensterrahmen, Bänke
  if(!offen)B.q(X0*2,.11,.024,WE,[0,0,.012],null,{r:.006});if(seiten)for(const s of [-1,1])B.q(.024,.11,ZE,WE,[s*(X0-.012),0,ZE/2],null,{r:.006});if(wandV){B.q(X0+TUER.x0-.08,.11,.024,WE,[(-X0+TUER.x0-.08)/2,0,ZE-.012],null,{r:.006})}
  if(!offen)for(const s of [-1,1]){const cx=s*(FX[0]+FX[1])/2,w=FX[1]-FX[0],h=FY[1]-FY[0];for(const e of [-1,1])B.q(.06,h+.08,.13,WE,[cx+e*(w/2),FY[0]-.04,-.02],null,{r:.01});for(const y of [FY[0]-.05,FY[1]-.01])B.q(w+.06,.06,.13,WE,[cx,y,-.02],null,{r:.01});B.q(.045,h,.05,WE,[cx,FY[0],-.05],null,{r:.008});B.q(w+.20,.034,.21,WE,[cx,FY[0]-.055,.075],null,{r:.010});B.in([cx,.0,.02],null,1,()=>W.heizkoerper(B,{w:1.0,h:.62}))}
  // Deckenlampen
  for(const z of [1.35,3.2])B.q(1.5,.035,.22,'leucht:#fff3dc',[0,RH-.05,z],null,{r:.01});
  if(seiten){W.regal(B,{pos:[-X0+.19,0,3.35],rot:PI/2,b:1.3,h:2.0,t:.32,n:5,holz:HO});W.regal(B,{pos:[X0-.19,0,2.75],rot:-PI/2,b:1.2,h:1.25,t:.32,n:3,holz:HO});W.topfpflanze(B,{pos:[X0-.24,1.25,2.75],art:'haenge',s:.9});W.topfpflanze(B,{pos:[-X0+.36,0,2.25],art:'monstera',s:1.1});W.bilderrahmen(B,{pos:[-X0+.02,1.35,1.0],rot:PI/2,b:.62,h:.46,motiv:1,rahmen:'holz:#8a5a34'});W.bilderrahmen(B,{pos:[X0-.02,1.35,1.0],rot:-PI/2,b:.62,h:.46,motiv:3,rahmen:'holz:#8a5a34'});W.uhr(B,{pos:[X0-.02,1.95,2.75],rot:-PI/2,r:.17,rahmen:'plast:#e07a2a',zeit:10.4})}
  if(wandV){const t=TUER,cx=(t.x0+t.x1)/2,w=t.x1-t.x0;for(const s of [-1,1])B.q(.085,t.h+.05,.09,WE,[cx+s*(w/2+.035),0,ZE],null,{r:.01});B.q(w+.24,.10,.10,WE,[cx,t.h,ZE],null,{r:.012});W.bilderrahmen(B,{pos:[-.55,1.42,ZE-.02],rot:PI,b:.8,h:.55,motiv:2,rahmen:'holz:#8a5a34'});W.kommode(B,{pos:[-1.75,0,ZE-.24],rot:PI,b:1.2,h:.78,t:.42,holz:HO});W.topfpflanze(B,{pos:[-2.0,.78,ZE-.24],art:'farn',s:.8});W.vase(B,{pos:[-1.5,.78,ZE-.24],h:.24,farbe:'#d8743a',blumen:['#fff2d8','#ffd35c','#f29a4a']})}
  // Tische
  if(moebel)for(const s of [-1,1]){const cx=s*(TX0+TX1)/2,cz=(TZ0+TZ1)/2;B.kontakt(TX1-TX0+.2,TZ1-TZ0+.2,[cx,.002,cz]);B.q(TX1-TX0,.032,TZ1-TZ0,HO,[cx,TH-.032,cz],null,{r:.008});for(const x of [TX0+.05,TX1-.05])for(const z of [TZ0+.06,TZ1-.06])B.q(.042,TH-.032,.042,AN,[s*x,0,z],null,{r:.006});B.q(.02,.30,TZ1-TZ0-.14,'holz:#b98850',[s*(TX0+.05),TH-.34,cz],null,{r:.004});
    // Bildschirm am hinteren Ende, zur Person gedreht; Tastatur
    B.in([s*(TX0+.20),TH,TZ1-.26],[0,s*(PI/2+.30),0],1,()=>W.bildschirm(B,{b:.46}));B.in([s*(TX1-.17),TH,1.30],[0,s*PI/2,0],1,()=>W.tastatur(B,{}));if(s<0){B.q(.21,.018,.297,'karton:#fbf8ef',[s*(TX1-.16),TH,.60],.10,{r:.002});B.q(.16,.022,.22,'leder:#2f7f86',[s*(TX1-.17),TH+.018,.61],-.15,{r:.004})}else{B.zyl(.036,.14,'klarglas:#dff2f7',[s*(TX1-.12),TH,.62],null,{seg:24});B.zyl(.032,.09,'glatt:#9fd8ea',[s*(TX1-.12),TH+.006,.62],null,{seg:24});B.q(.22,.030,.30,'leder:#3c5a9a',[s*(TX0+.17),TH,.62],.08,{r:.004})}}
  // Kollegentisch
  if(vorn){B.kontakt(1.7,.8,[0,.002,3.38]);B.q(1.55,.032,.66,HO,[-.05,TH-.032,3.38],null,{r:.008});for(const x of [-.77,.67])for(const z of [3.11,3.65])B.q(.042,TH-.032,.042,AN,[x,0,z],null,{r:.006});B.q(1.40,.32,.02,'holz:#b98850',[-.05,TH-.36,3.10],null,{r:.004});}
  b.add(B.ende());
  // Bürostühle
  R.stuhl=(f='stoff:#35506e')=>D.baue(b,q=>W.stuhl(q,{art:'buero',polster:f}),73);if(stuehle){R.stN=R.stuhl('stoff:#2f8f8a');R.stM=R.stuhl('stoff:#a8452c');R.stN.position.set(-SX,0,SZ);R.stN.rotation.y=PI/2;R.stM.position.set(SX,0,SZ);R.stM.rotation.y=-PI/2}
  if(vorn&&o.kstuhl!==false)for(const x of [-.31,.29]){const s=R.stuhl('stoff:#4a4f5a');s.position.set(x,0,3.98);s.rotation.y=PI}
  // Fensterblick
  R.jz=[];if(!offen)for(const s of [-1,1]){const cx=s*(FX[0]+FX[1])/2,w=FX[1]-FX[0],h=FY[1]-FY[0],m=new T.Mesh(new T.PlaneGeometry(w+.1,h+.1),new T.MeshBasicMaterial({map:blickTex(2),toneMapped:false,color:'#e9e9e9'}));m.position.set(cx,(FY[0]+FY[1])/2,-.10);b.s.add(m);const f=new T.Mesh(new T.PlaneGeometry(w+.1,h+.1),new T.MeshBasicMaterial({map:null,transparent:true,toneMapped:false,depthWrite:false}));f.position.set(cx,(FY[0]+FY[1])/2,-.088);f.visible=false;b.s.add(f);R.jz.push([m,f])}
  const FT=[0,1,2,3].map(i=>{const t=fallTex(i).clone();t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t});R.zeit=(i,t)=>{for(const [m,f] of R.jz){m.material.map=blickTex(i);f.visible=i!==2;f.material.map=FT[i];if(f.material._i!==i){f.material._i=i;f.material.needsUpdate=true}}FT.forEach((q,k)=>q.offset.set(.05*sin(t*1.5),(t*.55)%1))};if(o.jahr!=null)R.zeit(o.jahr,0);
  // Tür mit Milchglas, Schatten dahinter
  if(wandV){const t=TUER,w=t.x1-t.x0,g=R.tuerG=new T.Group();g.position.set(t.x1-.005,0,ZE);b.s.add(g);// Angel bei x1, Blatt nach -x
    D.baue(b,q=>{const n='seide:#efe6d2';for(const x of [.055,w-.065])q.q(.11,t.h-.02,.042,n,[-x,.01,0],null,{r:.005});for(const [y,h] of [[.01,.62],[t.h-.13,.12]])q.q(w-.2,h,.042,n,[-w/2,y,0],null,{r:.005});q.q(w-.34,.42,.050,'seide:#e2d6bd',[-w/2,.11,0],null,{r:.008});for(const s of [-1,1])q.zyl(.024,.006,'chrom:#c9cdd1',[-w+.065,1.04,s*.022],[s*PI/2,0,0],{seg:24})},75,g);
    const mg=R.glas=new T.Mesh(new T.PlaneGeometry(w-.21,t.h-.13-.62),new T.MeshBasicMaterial({map:null,color:'#ffffff',toneMapped:true}));mg.position.set(-w/2,(.63+t.h-.13)/2,0);g.add(mg);mg.rotation.y=PI;const c=document.createElement('canvas');c.width=340;c.height=680;const x=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;mg.material.map=tx;const rs=mg.clone();rs.rotation.y=0;g.add(rs);
    // s = 0 leer .. 1 groß davor; Schatten von einem breiten Mann mit Mütze und Kasten
    R.schatten=(s,sw=0,kasten=1)=>{const l=x.createLinearGradient(0,0,0,680);l.addColorStop(0,'#eee3c8');l.addColorStop(1,'#d9cba8');x.fillStyle=l;x.filter='none';x.fillRect(0,0,340,680);if(s>.01){x.save();x.filter=`blur(${lerp(26,9,s)}px)`;x.globalAlpha=lerp(.15,.80,s);x.fillStyle='#4a4038';const k=lerp(.62,1.12,s),X=lerp(205,176,s)+sw*16,Y=lerp(250,150,s);x.translate(X,Y);x.scale(k,k);x.beginPath();x.ellipse(0,0,56,70,0,0,7);x.fill();x.beginPath();x.roundRect(-60,-88,120,66,34);x.fill();x.beginPath();x.moveTo(-34,40);x.quadraticCurveTo(-128,78,-128,170);x.lineTo(-118,700);x.lineTo(118,700);x.lineTo(128,170);x.quadraticCurveTo(128,78,34,40);x.fill();if(kasten){x.beginPath();x.roundRect(-190+sw*10,330,112,84,8);x.fill();x.fillRect(-150+sw*10,300,34,34)}x.restore()}tx.needsUpdate=true};R.schatten(0);
    const kl=R.klinke=new T.Group();kl.position.set(-w+.065,1.04,0);g.add(kl);D.baue(b,q=>{for(const s of [-1,1]){q.stab([0,0,s*.02],[0,0,s*.062],.0095,'chrom:#d5d9dd');q.rohr([[0,0,s*.060],[.05,.002,s*.064],[.125,-.002,s*.060]],.0098,'chrom:#d5d9dd',{seg:14})}},76,kl);R.tuer=a=>g.rotation.y=-a;R.griff=u=>kl.rotation.z=-.62*u;R.tuer(0);R.griff(0)}
  // Regler
  if(regler){R.re=D.regler(b,{leer});R.re.position.set(0,RY,0)}if(klammern)R.kl=D.klammern(b,[0,RY,0]);
  // Kiste: 'boden' | 'wand', Kaktus
  if(kisteAm&&!offen){R.ki=D.kiste(b);if(kisteAm==='boden')R.ki.position.set(0,D.KH/2+.002,D.KT/2+.03);else R.ki.position.set(0,RY-.03,D.KT/2+.002)}
  if(kaktusAm){R.ho=D.hocker(b);R.ka=D.kaktus(b);R.kaktus=(p,r=0)=>{R.ho.position.set(p[0],p[1]||0,p[2]);R.ka.position.set(p[0],(p[1]||0)+D.HOCKH+.008,p[2]);R.ho.rotation.y=R.ka.rotation.y=r};R.kaktus(kaktusAm==='weg'?[-1.30,0,2.55]:[0,0,.62],kaktusAm==='weg'?-.3:0)}
  if(moebel&&becher){R.be=D.becher(b);R.be.scale.setScalar(1.3);R.be.position.set(-TX0-.13,TH,1.12);R.be.rotation.y=PI/2+.2}
  if(moebel&&venti){R.ve=D.ventilator(b);R.ve.position.set(TX0+.16,TH,1.02);R.ve.rotation.y=PI/2;R.ve.setze(0,0)}
  // Licht: heller Vormittag, immer gleich
  b.umgebung('wohnung',{staerke:.60});b.hintergrund('#d9e2e2');const L=o.licht||{};R.sonne=b.licht({sonne:L.von||[2.2,3.1,3.2],farbe:'#fff0dc',staerke:L.st??2.5,umgebung:.55,weite:L.weite??2.9,ziel:L.ziel||[0,1,.9],weich:6,kante:.35});R.auf=b.aufheller(L.auf??.62,'#ffeedd');
  R.fl=b.punkt([-1.3,1.75,.35],'#dff0ff',L.f??2.2,3.2);R.fr=b.punkt([1.3,1.75,.35],'#dff0ff',L.f??2.2,3.2);if(vorn)R.hin=b.punkt([.2,2.3,3.4],'#ffe6bf',2.6,4.2);
  b.dunst('#d8cdb8',{dichte:.004,hoehe:0,abfall:.1,sonne:.2});b.staub({mitte:[0,1.5,1.3],groesse:[4,1.8,2.6],n:36,hell:.22});return R}
// Kamera vom Haken: Erstes Bild, Murat kälter, Keller. Regler rechts der Mitte
export const K0=[[1.0,1.56,1.25],[-.17,1.37,.16],43];
