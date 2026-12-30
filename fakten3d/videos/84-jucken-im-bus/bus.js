// Linienbus innen, eigener Entwurf ohne Marke. Wagenboden y=0, Front +z, Fahrerseite +x, Tür −x. Dazu die Stadt draußen, das wandernde Morgenlicht und der Halt
import {T,V,clamp,lerp,zufall,malTex} from 'fakten3d';import * as W from 'welt';import {marke} from '../../engine/marke.js';
const {PI,sin,cos,abs,floor,min,max}=Math;
export const SITZ=.455,RX=[.50,.93],RZ=[.62,-.20,-1.02,-1.84],LZ=-3.60,LY=.16,B1=1.20,ZH=-4.05,ZV=4.55,SU=.80,SO=2.04,DE=2.34;
export const ST={x:-.46,z:1.25,r:.019},FA={x:.66,y:.20,z:3.38},TU={z:3.15,b:1.22},PL={x:-.838,y:1.16,z:1.282},UN=-.34;// UN = Straßenhöhe
export const LOOP=66;
const G='lack:#eab816',WAND='plast:#dfdcd2',DUNKEL='plast:#3a3f45',D='matt:#1b1e21',POL='pluesch:#33707a',SCH='plast:#24505a';
const sitzform=(B,x,z,y=0,yaw=0)=>B.in([x,y,z],[0,yaw,0],1,()=>{B.q(.05,.37,.30,'metall:#8e9499',[0,0,0],null,{r:.01});B.polster(.415,.055,.42,SCH,[0,.365,.01],null,{r:.026});B.polster(.385,.045,.395,POL,[0,.410,.02],null,{r:.022,bauch:.25});
  B.in([0,.42,-.205],[-.13,0,0],1,()=>{B.polster(.415,.60,.045,SCH,[0,0,-.02],null,{r:.022});B.polster(.375,.50,.042,POL,[0,.06,.012],null,{r:.022,bauch:.25});for(let i=0;i<5;i++)for(let k=0;k<4;k++)B.q(.020,.020,.004,i+k&1?'pluesch:#e0a640':'pluesch:#7fb7b4',[-.13+k*.085,.12+i*.085,.036],[0,0,.78],{r:.001})})});
const stadtBlock=(b,saat)=>{const B=new W.Bauer(b,saat);const PU=['#e3b98a','#c9d0b8','#d98f6f','#e8d8a8','#a9bcc4','#e0c0a8','#d9a878'],u=UN;
  // Fahrbahn und Gehwege
  B.boden(9.6,LOOP,'asphalt:#8f8d8a',[2.1,u,LOOP/2]);for(const [x,w] of [[-4.6,3.3],[8.4,2.9]])B.boden(w,LOOP,'gehweg:#cbc6bb',[x,u+.13,LOOP/2]);for(const x of [-2.86,6.86])B.q(.17,.16,LOOP,'stein:#bdb6a8',[x,u-.02,LOOP/2],null,{r:.01});
  for(let z=1;z<LOOP;z+=5.5)B.boden(.13,2.4,'matt:#e9e5da',[2.25,u+.006,z]);
  // Häuser
  let z=0,i=0;for(const s of [1,-1]){z=0;i=0;const L=s>0?[9.4,8.2,10.4,7.8,9.6,11.0,9.6]:[8.6,10.2,9.0,9.8,8.4,10.4,9.6];for(const w of L){const zz=z+w/2,k=i;B.fern(Q=>Q.in([s>0?9.9:-6.3,u+.12,zz],[0,-s*PI/2,0],1,()=>W.haus(Q,{b:w-.02,stock:2+(k+(s>0?0:1))%3,art:k%5===3?'backstein':'altbau',farbe:k%5===3?'#d8c0a8':PU[(k*2+(s>0?0:3))%7],laden:k%2===(s>0?0:1)?(k>>1)+(s>0?0:2):null,blumen:k%3===0,balkon:k%4===2?1:false,detail:0,schilder:false,saat:k+3})));z+=w;i++}}
  // Bäume, Laternen, geparkte Autos
  for(let k=0;k<5;k++){const zb=6+k*13.2;B.fern(Q=>W.baum(Q,{pos:[-5.35,u+.12,zb],hoehe:5.2,saat:k+2}));B.fern(Q=>W.laterne(Q,{pos:[7.6,u+.12,zb+5]}));B.fern(Q=>W.auto(Q,{form:['kompakt','kombi','suv','klassiker','limousine'][k],farbe:['#c5392e','#2f4f6f','#dfe2e4','#e3b341','#3f5a48'][k],starr:true,pos:[5.85,u,zb+1.5],rot:PI}))}
  B.schatten=false;const g=B.ende();g.traverse(o=>{o.castShadow=false});return g};
export function bus(b,{stadt=true,halt=false,tuerAuf=0,sonne=[2.35,1.55,1.05],staerke=3.0,weite=2.7,ziel=[0,1.05,.2],spiegel=false,vorn=true,plakat=true,letzte=true,reihen=RZ,um=.80,auf=.42,karte=2048,tuergriff=1.35}={}){
  const R={};b.umgebung('park',{staerke:um});b.himmel('#7db4e6','#f3e4cc',{nebel:.012,wolken:.35,umgebung:'park'});
  b.licht({sonne,farbe:'#ffdca8',staerke,umgebung:um,weite,ziel,weich:3.2,kante:.22,kantenfarbe:'#ffe9c8',karte});b.aufheller(auf,'#ffeedd');b.look('warm',{farbtreu:.4,bloom:.45});
  b.punkt([0,2.15,2.2],'#fff0d8',1.5,4);b.punkt([0,2.15,-1.6],'#fff0d8',1.4,4);
  const B=new W.Bauer(b,17),L=ZV-ZH,zm=(ZV+ZH)/2;
  B.boden(2*B1,L,'gummi:#6d7276',[0,0,zm]);for(let i=0;i<30;i++)B.q(.54,.0015,.012,'gummi:#565b5f',[0,0,ZH+.6+i*.27],null,{r:0});
  // Seitenwände unter und über den Fenstern
  const T0=TU.z-TU.b/2,T1=TU.z+TU.b/2;const wd=(s,a,e)=>{B.q(.03,SU,e-a,WAND,[s*(B1+.015),0,(a+e)/2],null,{r:.004});B.q(.05,.07,e-a,DUNKEL,[s*(B1-.012),SU-.05,(a+e)/2],null,{r:.012});B.q(.04,.10,e-a,DUNKEL,[s*(B1-.006),0,(a+e)/2],null,{r:.008})};wd(1,ZH,ZV);wd(-1,ZH,T0);wd(-1,T1,ZV);
  for(const s of [-1,1]){B.fl(L,.42,'plast:#ece9df',[s*(B1-.13),(SO+DE)/2+.01,zm],[-.72*1,-s*PI/2,0]);B.q(.03,.07,L,DUNKEL,[s*(B1+.005),SO,zm],null,{r:.006});B.q(.03,DE-SO,L,WAND,[s*(B1+.03),SO,zm],null,{r:.002});
    for(let i=0;i<7;i++){const z=ZH+.7+i*1.18;B.in([s*(B1-.155),(SO+DE)/2+.012,z],[0,-s*PI/2,0],1,()=>B.in(null,[-.72,0,0],1,()=>{B.q(.86,.24,.008,'plast:#cfcbc0',[0,-.12,0],null,{r:.004});B.q(.80,.19,.006,'glatt:'+['#7fb3b0','#d9b45e','#b7a5c9','#9ab98a','#d99a78','#86a8cc','#cbb48e'][i],[0,-.095,.004],null,{r:.002});B.zyl(.05,.004,'glatt:#f6f1e4',[-.2+.1*(i%3),0,.007],[PI/2,0,0],{seg:24});B.q(.24,.03,.003,'glatt:#f6f1e4',[.15,-.05,.008],null,{r:.001});B.q(.18,.02,.003,'glatt:#f6f1e4',[.12,.02,.008],null,{r:.001})}))}}
  B.fl(2*B1-.4,L,'plast:#efece3',[0,DE,zm],[PI/2,0,0]);for(const s of [-1,1])for(let i=0;i<5;i++)B.q(.13,.02,1.45,'milchglas:#fff6e4',[s*.42,DE-.022,ZH+1+i*1.68],null,{r:.006});
  // Dach oben (wirft Schatten)
  B.q(2*B1+.1,.04,L,D,[0,DE+.06,zm],null,{r:.004});
  // Fensterpfosten
  const pf={1:[ZH+.05,-2.45,-.82,.98,2.72,ZV-.06],[-1]:[ZH+.05,-2.45,-.82,.98,T0-.05,T1+.05,ZV-.06]};for(const s of [-1,1])for(const z of pf[s])B.q(.05,SO-SU+.04,.075,DUNKEL,[s*(B1+.002),SU-.01,z],null,{r:.014});
  for(const s of [-1,1]){const Z=pf[s];for(let i=0;i<Z.length-1;i++){if(s<0&&Z[i]===T0-.05)continue;const a=Z[i]+.04,e=Z[i+1]-.04;B.q(.03,.02,e-a,D,[s*(B1+.0),SO-.36,(a+e)/2],null,{r:.004});B.fl(e-a,SO-SU,'scheibe:#cfe6ea',[s*(B1+.012),(SO+SU)/2,(a+e)/2],[0,-s*PI/2,0])}}
  // Heck mit Fenster
  B.q(2*B1+.06,SU+.18,.04,WAND,[0,0,ZH-.02],null,{r:.004});B.q(2*B1+.06,DE-SO+.02,.04,WAND,[0,SO,ZH-.02],null,{r:.004});for(const s of [-1,1])B.q(.12,1.3,.06,DUNKEL,[s*(B1-.03),SU,ZH],null,{r:.02});B.fl(2.2,1.1,'scheibe:#cfe6ea',[0,1.5,ZH]);
  // Sitze
  for(const z of reihen)for(const s of [-1,1])for(const x of RX)sitzform(B,s*x,z,0);
  if(letzte){B.q(2*B1,LY,.95,'gummi:#565b5f',[0,0,-3.58],null,{r:.01});B.q(2*B1,.02,.03,G,[0,LY-.012,-3.095],null,{r:.004});for(const x of [-.90,-.45,0,.45,.90])sitzform(B,x,LZ,LY)}
  // Haltestangen
  B.stab([ST.x,0,ST.z],[ST.x,DE,ST.z],ST.r,G,{seg:20});for(const y of [.0,DE-.03])B.zyl(.034,.03,'plast:#2a2d31',[ST.x,y,ST.z],null,{seg:20});
  const stg=[[-.30,-.62],[-.30,-2.26]];for(const [x,z] of stg){B.stab([x,0,z],[x,DE,z],.017,G,{seg:14});B.q(.040,.075,.036,G,[x,1.28,z+.022],null,{r:.008});B.zyl(.013,.008,'lack:#c8302a',[x,1.318,z+.040],[PI/2,0,0],{seg:18})}
  for(const s of [-1,1]){B.stab([s*.30,1.98,ZH+.5],[s*.30,1.98,2.3],.015,G,{seg:12});for(let i=0;i<6;i++){const z=-3.1+i*.9;B.q(.030,.13,.010,'gummi:#22252a',[s*.30,1.855,z],null,{r:.003});B.rohr([[s*.30-.045,1.76,z],[s*.30-.035,1.845,z],[s*.30+.035,1.845,z],[s*.30+.045,1.76,z]],.0085,'plast:#26292d',{zu:true,seg:22})}}
  for(const z of reihen)for(const s of [-1,1]){const q=(SITZ+.60);B.rohr([[s*.33,q-.10,z-.285],[s*.35,q-.01,z-.292],[s*.42,q+.005,z-.294]],.011,G,{seg:10})}
  // Trennwand mit Plakat
  if(plakat){const PWZ=ST.z-.062;for(const y of [.10,1.84])B.q(.030,.030,.075,G,[ST.x,y-.015,ST.z-.031],null,{r:.006});const w=B1-abs(ST.x)-.03,x=-(abs(ST.x)+.03+w/2);B.q(w,.52,.028,'plast:#c9c5b8',[x,.10,PWZ],null,{r:.008});B.q(w,1.22,.022,'plast:#d8d5ca',[x,.62,PWZ],null,{r:.008});for(const y of [.10,1.84])B.stab([ST.x,y,PWZ],[-B1+.01,y,PWZ],.0125,G,{seg:12});
    const px=ST.x-.045-.235,PW=.455,PHo=.86,py=.955;B.q(PW+.035,PHo+.035,.014,'metall:#b9bdc0',[px,py-.0175,PWZ+.016],null,{r:.004});B.tafel(PW,PHo,'plakat84',(g,w,h)=>{const l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#f8ead0');l.addColorStop(1,'#f1cd96');g.fillStyle=l;g.fillRect(0,0,w,h);const Y=h*.62;g.fillStyle='#6a43cc';g.beginPath();g.arc(w*.5,Y,w*.34,0,7);g.fill();g.beginPath();g.moveTo(w*.30,Y+w*.22);g.lineTo(w*.20,Y+w*.46);g.lineTo(w*.52,Y+w*.30);g.fill();g.strokeStyle='#f8ead0';g.lineWidth=w*.040;g.lineCap='round';g.beginPath();for(let i=0;i<86;i++){const a=i*.17,r=w*.012+i*w*.0030;const X=w*.5+cos(a)*r,q=Y+sin(a)*r;i?g.lineTo(X,q):g.moveTo(X,q)}g.stroke()},[px,py+PHo/2,PWZ+.0305],null,{px:620,rau:.55});
    R.zeichen=marke('die-psyche',{breite:.345,stil:'druck',farbe:'#4a22a8',pos:[px-.008,1.665,PWZ+.032],eltern:b.s});R.zeichen2=marke('die-psyche',{breite:.62,stil:'druck',farbe:'#4a22a8',pos:[x+.01,1.60,PWZ-.0135],rot:[0,PI,0],eltern:b.s});R.zeichen2.visible=false}
  // Fahrerplatz
  {const f=FA;B.q(1.02,f.y,1.75,'gummi:#565b5f',[B1-.51,0,3.66],null,{r:.01});B.q(.03,1.02,1.0,'plast:#c9c5b8',[.20,f.y,3.0],null,{r:.01});B.q(.95,1.0,.035,'plast:#c9c5b8',[B1-.49,f.y,2.62],null,{r:.01});B.stab([.21,.2,2.62],[.21,DE,2.62],.017,G,{seg:14});B.fl(.93,.62,'scheibe:#d6e6ea',[B1-.49,1.53,2.62],null);B.q(.95,.025,.04,DUNKEL,[B1-.49,1.86,2.62],null,{r:.006});
    B.polster(.46,.12,.46,'pluesch:#4a4f58',[f.x,f.y+.34,f.z+.02],null,{r:.05});B.in([f.x,f.y+.44,f.z-.22],[-.10,0,0],1,()=>{B.polster(.44,.60,.10,'pluesch:#4a4f58',[0,0,0],null,{r:.045});B.polster(.26,.18,.08,'pluesch:#4a4f58',[0,.63,0],null,{r:.035})});B.zyl(.09,.32,D,[f.x,f.y,f.z],null,{seg:20});
    if(vorn){B.polster(2.32,.30,.55,'plast:#2b2f34',[0,.78,4.24],null,{r:.09});B.q(2.3,.80,.10,'plast:#34393f',[0,0,4.36],null,{r:.02});B.in([f.x,1.0,4.02],[-.95,0,0],1,()=>{B.polster(.56,.26,.05,'plast:#1d2024',[0,-.02,0],null,{r:.03});for(const x of [-.13,.13]){B.zyl(.085,.012,'leucht:#bfe3ea',[x,.11,.045],[PI/2,0,0],{seg:30});B.zyl(.078,.004,'matt:#14171a',[x,.11,.054],[PI/2,0,0],{seg:30});B.q(.006,.06,.002,'leucht:#ff8a4a',[x,.11,.060],[0,0,.7],{r:0})}});
      for(let i=0;i<6;i++)B.q(.026,.018,.020,['lack:#c8302a','plast:#d9d5c8','lack:#4f9a5c','plast:#d9d5c8','lack:#e0a020','plast:#d9d5c8'][i],[.16+.05*(i%3),1.085-.0*i,3.98+.045*floor(i/3)],null,{r:.005});
      B.q(2*B1+.06,.80,.05,WAND,[0,0,ZV],null,{r:.006});B.q(2*B1+.06,.36,.05,'plast:#3a3f45',[0,SO-.02,ZV],null,{r:.01});for(const s of [-1,1])B.q(.09,1.3,.08,DUNKEL,[s*(B1-.02),.80,ZV-.01],null,{r:.02});B.fl(2.3,1.24,'scheibe:#d6e8ee',[0,1.42,ZV],[0,PI,0]);for(const s of [-.9,.1])B.rohr([[s,.86,ZV+.05],[s+.35,.90,ZV+.06],[s+.72,.96,ZV+.06]],.007,D,{seg:8});
      // Entwerter an der Stange
      B.polster(.15,.24,.10,'lack:#e0a020',[.34,1.02,2.56],[0,PI,0],{r:.02});B.q(.10,.06,.006,'glatt:#23303a',[.34,1.16,2.508],null,{r:.002});B.q(.11,.010,.008,'matt:#15181a',[.34,1.08,2.508],null,{r:.002})}}
  // Türrahmen, Stufe
  for(const z of [T0-.03,T1+.03])B.q(.07,SO+.02,.06,DUNKEL,[-B1,0,z],null,{r:.01});B.q(.09,.09,TU.b+.1,DUNKEL,[-B1+.0,SO,TU.z],null,{r:.01});B.q(.30,.04,TU.b,'gummi:#565b5f',[-B1-.02,-.045,TU.z],null,{r:.004});B.q(.03,.006,TU.b,G,[-B1+.10,.0,TU.z],null,{r:.001});for(const z of [T0+.03,T1-.03])B.stab([-B1+.10,.75,z],[-B1+.10,1.55,z],.014,G,{seg:12});
  const g=B.ende();b.s.add(g);R.g=g;
  // Lenkrad
  if(vorn){const h=new T.Group();h.position.set(FA.x,1.02,3.88);h.rotation.x=-.62;b.s.add(h);const r=new T.Group();h.add(r);const sm=b.mat('#17191c',{rau:.55});b.netz(new T.TorusGeometry(.215,.0155,14,60),sm,null,[PI/2,0,0],r);b.zylinder(.055,.03,sm,[0,-.02,0],null,{eltern:r});for(let i=0;i<3;i++){const a=i*2.094+PI;b.quader(.022,.012,.19,sm,[sin(a)*.115,-.012,cos(a)*.115],[0,a,0],{r:.005,eltern:r})}b.zylinder(.022,.36,sm,[0,-.20,0],null,{eltern:h});R.rad=(a=0)=>{r.rotation.y=a;h.updateMatrixWorld(true)};R.rad(0);
    // Punkt am Kranz: Winkel a (0 = vorn, + = links), Tangente
    R.kranz=a=>({P:h.localToWorld(V(sin(a)*.215,0,cos(a)*.215)),ta:V(cos(a),0,-sin(a)).applyQuaternion(h.getWorldQuaternion(new T.Quaternion())),n:V(0,1,0).applyQuaternion(h.getWorldQuaternion(new T.Quaternion()))})}
  // Türflügel: schwenken nach außen und gleiten zur Seite
  {const tb=new W.Bauer(b,5),w=TU.b/2-.012;tb.q(.026,SO-.03,w,DUNKEL,[0,.01,0],null,{r:.008});const mk=()=>{const Q=new W.Bauer(b,6);for(const z of [-w/2+.035,w/2-.035])Q.q(.030,SO-.03,.07,DUNKEL,[0,.01,z],null,{r:.010});for(const [y,h] of [[.01,.42],[SO-.13,.11]])Q.q(.030,h,w,DUNKEL,[0,y,0],null,{r:.010});Q.fl(w-.1,SO-.5,'scheibe:#cfe6ea',[.002,SO/2+.15,0],[0,PI/2,0]);Q.stab([.045,.80,0],[.045,tuergriff,0],.011,G,{seg:10});const e=Q.ende();b.s.add(e);return e};
    const F1=mk(),F2=mk();R.tuer=u=>{const a=min(1,u*3.2),s=clamp((u-.18)/.82);for(const [f,z] of [[F1,-1],[F2,1]])f.position.set(-B1-.005-.095*a,0,TU.z+z*(TU.b/4+ (TU.b/2-.04)*s))};R.tuer(tuerAuf)}
  // Innenspiegel
  R.sp={x:.30,y:1.90,z:4.18,b:.60,h:.225};{const s=R.sp,h=new T.Group();h.position.set(s.x,s.y,s.z);h.lookAt(V(FA.x-.10,1.42,FA.z-1.2));b.s.add(h);b.quader(s.b+.045,s.h+.045,.035,b.mat('#1b1e21',{rau:.6}),[0,0,-.02],null,{r:.03,eltern:h});b.rohr([[-.12,.10,-.03],[-.12,.24,.0],[-.12,.34,.02]],.012,b.mat('#1b1e21'),{eltern:h});R.spg=h;
    if(spiegel){const rt=new T.WebGLRenderTarget(Math.round(b.W*.95),Math.round(b.W*.95*s.h/s.b),{type:T.HalfFloatType,samples:4}),k=new T.PerspectiveCamera(spiegel.fov||12,s.b/s.h,.25,60);k.layers.enable(1);const pg=new T.PlaneGeometry(s.b,s.h),uv=pg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));const sh=new T.Shape(),r=.045,X=s.b/2,Y=s.h/2;sh.moveTo(-X+r,-Y);sh.lineTo(X-r,-Y);sh.absarc(X-r,-Y+r,r,-PI/2,0);sh.lineTo(X,Y-r);sh.absarc(X-r,Y-r,r,0,PI/2);sh.lineTo(-X+r,Y);sh.absarc(-X+r,Y-r,r,PI/2,PI);sh.lineTo(-X,-Y+r);sh.absarc(-X+r,-Y+r,r,PI,PI*1.5);const sg=new T.ShapeGeometry(sh,12),sp=sg.attributes.position,su=sg.attributes.uv;for(let i=0;i<sp.count;i++)su.setXY(i,.5-sp.getX(i)/s.b,.5+sp.getY(i)/s.h);const gl=new T.Mesh(sg,new T.MeshBasicMaterial({map:rt.texture,color:'#eef4f4'}));gl.position.z=.001;h.add(gl);let frisch=true;R.spiegel=(auf,fov)=>{frisch=true;h.updateMatrixWorld(true);k.position.setFromMatrixPosition(h.matrixWorld);if(fov){k.fov=fov;k.updateProjectionMatrix()}k.lookAt(auf);k.updateMatrixWorld(true)};
      gl.onBeforeRender=(re,sz,cam)=>{if(!frisch||sz.overrideMaterial||cam!==b.cam)return;frisch=false;const alt=re.getRenderTarget(),sm=re.shadowMap.autoUpdate,tm=re.toneMapping,ac=re.autoClear;h.visible=false;re.shadowMap.autoUpdate=false;re.toneMapping=T.NoToneMapping;re.setRenderTarget(rt);re.state.buffers.depth.setMask(true);re.autoClear=true;re.clear();re.render(sz,k);h.visible=true;re.shadowMap.autoUpdate=sm;re.autoClear=ac;re.toneMapping=tm;re.setRenderTarget(alt)}}
    else{const gl=b.quader(s.b,s.h,.004,new T.MeshStandardMaterial({color:'#9fb2ba',roughness:.12,metalness:.7}),[0,0,-.0005],null,{r:.002,eltern:h})}}
  // Stadt
  if(stadt){const g1=stadtBlock(b,41),gs=[g1,g1.clone(),g1.clone()];for(const q of gs)b.s.add(q);R.stadt=gs}
  // Schattenwerfer draußen (Laternen, Bäume, Hausecken): unsichtbar, lassen das Sonnenlicht durch den Wagen wandern
  const sw=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),N=10,PO=[];for(let i=0;i<N;i++){const m=new T.Mesh(new T.BoxGeometry(.05,4.6,[.22,.10,.75,.14,.40][i%5]),sw);m.position.y=2.1;m.castShadow=true;m.frustumCulled=false;b.s.add(m);PO.push(m)}
  // Fahren: s = gefahrene Strecke in m; Wagen wiegt sich nur über die Kamera
  R.fahr=s=>{if(R.stadt)R.stadt.forEach((q,i)=>q.position.set(0,0,(i-1)*LOOP-(((s%LOOP)+LOOP)%LOOP)));const f=LOOP/5;PO.forEach((m,i)=>{const z=((i*f/2+[.0,.9,.3,1.5,.6][i%5]-s)%LOOP+LOOP)%LOOP;m.position.set(2.0,2.1,z>LOOP/2?z-LOOP:z)})};R.fahr(0);
  if(halt)R.halt=halteplatz(b);
  return R}
// Wartehäuschen vor der offenen Tür, mit großer Tafel
export function halteplatz(b){const B=new W.Bauer(b,71),x=-3.95,z=TU.z+.10,u=UN+.13;B.q(.05,.10,3.0,DUNKEL,[x,u,z],null,{r:.01});for(const k of [-1,1]){B.stab([x,u,z+k*1.5],[x,u+2.55,z+k*1.5],.035,'metall:#5d646b',{seg:14});B.stab([x+1.0,u,z+k*1.5],[x+1.0,u+2.55,z+k*1.5],.028,'metall:#5d646b',{seg:14})}B.q(1.45,.07,3.3,'metall:#5d646b',[x+.55,u+2.55,z],null,{r:.02});
  B.q(.03,1.80,2.7,'plast:#efe6cf',[x-.01,u+.52,z],null,{r:.008});B.q(.045,1.88,.06,'metall:#5d646b',[x,u+.48,z-1.36],null,{r:.01});B.q(.045,1.88,.06,'metall:#5d646b',[x,u+.48,z+1.36],null,{r:.01});B.q(.34,.04,1.7,'holz:#a9743f',[x+.24,u+.46,z-.35],null,{r:.01});for(const k of [-1.0,.3])B.q(.26,.46,.05,'metall:#5d646b',[x+.22,u,z+k],null,{r:.01});
  B.stab([x+1.55,u,z+1.9],[x+1.55,u+2.6,z+1.9],.026,'metall:#8a9097',{seg:14});B.zyl(.21,.022,'lack:#f2c21a',[x+1.55,u+2.5,z+1.88],[PI/2,0,0],{seg:36});B.zyl(.15,.004,'lack:#2f7a4c',[x+1.55,u+2.5,z+1.90],[PI/2,0,0],{seg:36});const g=B.ende();b.s.add(g);
  const m=marke('die-psyche',{breite:.95,stil:'gemalt',farbe:'#5a2fc0',pos:[x+.0065,u+2.085,z+.62],rot:[0,PI/2,0],eltern:b.s});return{g,zeichen:m}}
