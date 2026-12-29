// Flugboot: nachts vor dunklen Wolken; heller Schein am Horizont, vom Deck eines Tankers gesehen (nach dem Schiffsbericht)
import*as T from'three';import{cl,mix,ss,eio,noise,rnd}from'/lib.js';import{K}from'/figur.js';import{S,PI,mat,glow,add,tex,box,zyl,flat,pkt,bild}from'/bau.js';
import{V,G3,ORT,put,greif,finger,blickt,wo,licht,auf,weit,sicht,roll,wasser,wog,rauch,punktT,kopf}from'./gemein.js';import{mariner as MA}from'./mariner.js';import{rohr,stab}from'./avenger.js';import{stell}from'./o_luft.js';
const NB=()=>{const he=new T.HemisphereLight('#fff','#345',.8);S.add(he);const fu=new T.DirectionalLight('#9db8e4',1);S.add(fu,fu.target);return{he,fu,su:licht('#fff',3,V(0,1,0),26),M:MA(S)}};
const plus=(c,o)=>new T.SpriteMaterial({map:punktT(),color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:o,fog:false});
const DY=7.2;
const DB=()=>{const o={},P=G3(0,DY,0);o.P=P;o.he=new T.HemisphereLight('#6f8cc4','#0a1626',.35);S.add(o.he);o.su=licht('#a9c2ee',1.6,V(0,1,0),7);
 const de=new T.MeshStandardMaterial({roughness:.62,metalness:.25,map:tex(1024,1024,g=>{g.fillStyle='#5a5148';g.fillRect(0,0,1024,1024);for(let i=0;i<8000;i++){g.fillStyle=`rgba(${i%2?'160,140,115':'20,18,16'},.10)`;g.fillRect(rnd(i+.1)*1024,rnd(i+.2)*1024,2+8*rnd(i),2+4*rnd(i+.4))}g.filter='blur(10px)';for(let i=0;i<34;i++){g.fillStyle=i%2?'rgba(120,64,30,.28)':'rgba(16,14,14,.3)';g.beginPath();g.ellipse(rnd(i+.6)*1024,rnd(i+.8)*1024,20+70*rnd(i),10+34*rnd(i+.3),rnd(i)*3,0,7);g.fill()}g.filter='none';g.strokeStyle='rgba(14,12,12,.7)';g.lineWidth=3;for(let i=0;i<5;i++){g.strokeRect(i*256-128,0,256,512);g.strokeRect(i*256,512,256,512)}},2,3)});
 flat(9,26,de,-3.6,0,0,-PI/2).receiveShadow=true;const D=mat('#454c50',.6,.35),W=mat('#b9bdb8',.6,.1),R=mat('#8a2f22',.6),S1=mat('#2a2e30',.6,.3);for(const c of S.children)if(c.isMesh&&c.position.x===-3.6)P.add(c);
 box(.10,.16,26,D,.84,.05,0,1,P);box(.10,3.2,26,D,.90,-1.6,0,0,P);for(let i=0;i<14;i++)zyl(.026,.030,1.08,W,.78,.54,-11.7+i*1.8,1,P,10);for(const[y,r]of[[1.08,.030],[.72,.017],[.38,.017]]){const q=zyl(r,r,26,W,.78,y,0,1,P,10);q.rotation.x=PI/2}
 // Rettungsring, Poller, Lüfter, Rohre
 const ri_=add(new T.Mesh(new T.TorusGeometry(.30,.062,14,44),W),.70,.70,2.15,1,P);ri_.rotation.y=PI/2;for(let i=0;i<4;i++){const q=add(new T.Mesh(new T.TorusGeometry(.30,.065,14,10,.42),R),.70,.70,2.15,1,P);q.rotation.set(0,PI/2,0);q.rotateZ(i*PI/2+.6)}
 for(const z of[-2.6,-3.05]){zyl(.12,.13,.46,S1,.28,.23,z,1,P,20);zyl(.16,.16,.05,S1,.28,.47,z,1,P,20)}box(.42,.05,.85,S1,.28,.025,-2.82,1,P);
 {const L=G3(-1.55,0,-2.35,P);zyl(.20,.22,1.35,D,0,.67,0,1,L,26);const b=new T.CatmullRomCurve3([V(0,1.35,0),V(.02,1.62,0),V(.20,1.84,0),V(.42,1.86,0)]);const q=add(new T.Mesh(new T.TubeGeometry(b,20,.20,22),D),0,0,0,1,L);void q;const m=add(new T.Mesh(new T.CylinderGeometry(.33,.20,.24,26,1,true),new T.MeshStandardMaterial({color:'#5c6468',roughness:.6,metalness:.3,side:T.DoubleSide})),.50,1.86,0,1,L);m.rotation.z=-PI/2;const s=add(new T.Mesh(new T.CircleGeometry(.20,24),mat('#0b0c0d',1)),.40,1.86,0,0,L);s.rotation.y=PI/2}
 for(const[y,r]of[[.16,.10],[.14,.06]]){const q=zyl(r,r,26,r>.08?D:R,r>.08?-.32:-.62,y,0,1,P,14);q.rotation.x=PI/2}
 // Decklampe hinten, macht eine warme Kante auf Schultern und Haare
 o.la=pkt('#ffca86',9,-2.9,DY+2.7,2.9,9);
 // Feuerschein weit weg am Horizont
 o.F=G3(2600,0,-110);o.fh=[];for(const[w,h,y,c,a]of[[2300,900,60,'#ff6a1e',.55],[1000,520,70,'#ff8a34',.7],[330,300,60,'#ffc070',.95]]){const s=new T.Sprite(plus(c,0));s.scale.set(w,h,1);s.position.set(0,y,0);o.F.add(s);o.fh.push([s,a,w,h])}
 o.fl=[];for(let i=0;i<13;i++){const s=new T.Sprite(plus(i%3?'#ffb04a':'#fff0c0',0));o.F.add(s);o.fl.push(s)}
 o.ra=[];for(let i=0;i<20;i++){const s=new T.Sprite(new T.SpriteMaterial({map:rauch(new T.Group(),1)[0].material.map,color:'#3a2a26',transparent:true,depthWrite:false,opacity:0,fog:false,rotation:rnd(i)*6}));s.renderOrder=-1;o.F.add(s);o.ra.push(s)}
 // Spiegelung auf dem Wasser
 o.sp=new T.Mesh(new T.PlaneGeometry(2300,520),new T.MeshBasicMaterial({color:'#ff8c3a',transparent:true,depthWrite:false,opacity:0,blending:T.AdditiveBlending,fog:false,map:tex(1024,256,g=>{g.clearRect(0,0,1024,256);for(let i=0;i<2600;i++){const u=rnd(i),x=u*1024,b=20+66*(1-u)*rnd(i+.7),y=128+(rnd(i+.3)-.5)*2*b;g.fillStyle=`rgba(255,${150+90*rnd(i+.6)|0},90,${(.12+.5*rnd(i+.9))*Math.min(1,u*3.5)*Math.pow(1-Math.abs(y-128)/128,1.6)})`;g.fillRect(x,y,2+5*(1-u),6+22*(1-u)*rnd(i+.2))}})}));o.sp.rotation.x=-PI/2;o.sp.position.set(1330,3.2,-70);S.add(o.sp);
 o.fe=new T.DirectionalLight('#ff8a3c',0);o.fe.position.set(60,DY+7,0);o.fe.target.position.set(0,DY,0);S.add(o.fe,o.fe.target);return o};
export function mariner(t,d,m,p={}){const k=cl(t/d),q=eio(k);
 if(m==='nacht'){const o=ORT('marnacht',NB,.8),w=stell(o,'nacht'),y=135,v=62;wasser(w,t,t*v+3400);sicht(.5,14000);o.M.position.set(0,y+.8*noise(t*.7),.6*noise(t*.5));o.M.rotation.set(.035*Math.sin(t*.8),0,.02+.012*noise(t*.9));o.M.userData.an(t,{nacht:1});auf(o.su,0,y,0);weit(o.su,24);o.su.intensity=2.6;o.fu.intensity=2.4;o.fu.position.set(-60,y+20,60);o.fu.target.position.set(0,y,0);o.he.intensity=.6;
  // erst hinterher, dann zieht das Boot links an uns vorbei
  const a=mix(2.62,1.02,q),r=mix(42,31,q);K.look(Math.cos(a)*r,y+mix(6.5,-1.6,q),Math.sin(a)*r,mix(3,-1.2,q),y+mix(.6,2.0,q),0,mix(44,50,q),t,.10);roll(.02*Math.sin(t*.8));return bild(1.45)}
 if(m!=='schein')throw Error('mariner '+m);
 const o=ORT('deck',DB,.6),w=stell(o,'nacht');wasser(w,t,900+t*.3);sicht(.05,14000);o.su.intensity=1.5;o.he.intensity=.5;S.environmentIntensity=.5;auf(o.su,-.3,DY+.8,0);
 // Schein: springt auf, flackert, fällt langsam zusammen
 const an=ss(1.15,1.75,t),fl=.86+.10*noise(t*4.2)+.07*noise(t*9+3),st=an*fl*mix(1,.72,ss(5,d,t))+.35*Math.exp(-(((t-1.75)/.35)**2));
 o.fh.forEach(([s,a,b,h],i)=>{s.material.opacity=Math.min(1,a*st*(i?1:.8));s.scale.set(b*(.92+.08*fl),h*mix(.5,1,an)*(.9+.12*noise(t*3+i)),1)});
 o.fl.forEach((s,i)=>{const u=((t*(.55+.35*rnd(i))+rnd(i*3.3))%1),h=mix(70,190,rnd(i+.4))*mix(.35,1,an)*mix(1,.75,ss(5,d,t));s.position.set(-5,12+u*h,(rnd(i+.7)-.5)*130*(1-.5*u)+8*Math.sin(t*2+i));const g=mix(74,24,u);s.scale.set(g*.85,g*1.7,1);s.material.opacity=an*.95*Math.sin(PI*Math.min(1,u*1.05+.05))});
 o.ra.forEach((s,i)=>{const u=((t*.05+i/20)%1),al=ss(1.6,4.6,t);s.position.set(8,60+u*430,u*u*300+(rnd(i)-.5)*70);const g=70+260*u;s.scale.set(g,g,1);s.material.opacity=al*.62*Math.sin(PI*Math.min(1,u*.9+.1));s.material.color.set('#0c0a0c').lerp(new T.Color('#c0562a'),(1-u)**2*.75*st)});
 o.sp.material.opacity=.85*Math.min(1,st);o.fe.intensity=2.1*st;o.la.intensity=9*(.95+.05*noise(t*6));
 // Mann in Dunkelblau steht an der Reling, der zweite tritt dazu und zeigt hinüber
 kopf('x4',0);const L=PI/2,ge=ss(2.6,3.5,t)*(1-ss(7.2,8.4,t)),zu=ss(1.5,2.2,t);put('f3',.30,DY,-.52,L,'idle',t*.8);const rz=DY+1.10;greif('f3','Left',V(.70,rz+.03,-.80),[-.15,-.55,1],.5,-.7);greif('f3','Right',V(.70,rz+.03,-.26),[-.15,-.55,1],.5,-.7);finger('f3','Left',.7);finger('f3','Right',.7);blickt('f3',mix(.55,.02,zu)+.03*noise(t*.7),mix(.12,-.03,zu));
 put('x4',.14,DY,.62,L-.06,'idle',t*.7+2);blickt('x4',mix(-.55,-.05,zu)+.30*ss(6.2,6.9,t)*(1-ss(8,8.8,t)),mix(.1,-.03,zu));const h=wo('x4','RightArm');greif('x4','Right',V(h.x+.50,h.y+.02,h.z+.02),[-.04,.02,1],.35,-.9,ge);if(ge>.3)finger('x4','Right',.2);
 const ro=.018*Math.sin(t*.62);K.look(mix(-2.95,-1.95,q),DY+mix(1.62,1.68,q),mix(.55,.02,q),12,DY+mix(1.75,1.82,q),mix(-.45,.02,q),mix(46,44,q),t,.010);roll(ro);return bild(1.3)}
