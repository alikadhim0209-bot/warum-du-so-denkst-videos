// Pfosten, Messtafel mit rotem Strich, gleitendes Kopfbrett mit Zeiger, Kreidestriche mit winzigen Hüten
import {T,V,lerp,clamp,zufall,malTex} from 'fakten3d';import * as W from 'welt';
const {PI,sin,cos,abs,sqrt,max}=Math;
export const H=1.652,D=.024,TX0=-.075,TX1=.47,TZ=.012;// H = Höhe des Strichs, D = abends fehlender Fingerbreit
export const HX=[.335,.375,.415,.452];// Kreidestriche
export function messbrett(b,{o=null,rh=2.8,kreide=true}={}){const R={},B=new W.Bauer(b,7);
  B.kontakt(.5,.5);B.q(.13,rh,.12,'holz:#75634d',[0,0,-.075],null,{r:.012});B.q(.26,.07,.24,'holz:#66553f',[0,0,-.075],null,{r:.012});
  // Tafelbretter: zwei senkrechte Bohlen mit Eisenbändern
  const ho=.60,bo=TX1-TX0,m1=(TX0+TX1)/2;for(let i=0;i<3;i++)B.q(bo/3-.003,ho,.022,'holz:#c3aa82',[TX0+(i+.5)*bo/3,1.28,0],null,{r:.004,streu:.05});for(const y of [1.31,1.82]){B.q(bo+.012,.034,.006,'eisen:#3b3a3a',[m1,y,.0125],null,{r:.002});for(const x of [TX0+.03,0,TX1-.03])B.kug(.007,'eisen:#55524f',[x,y+.017,.0165],{ringe:6,seg:10})}
  b.add(B.ende());
  // Teilstriche ohne Zahlen: eingebrannt
  const dk=new T.MeshStandardMaterial({color:'#3d2c1d',roughness:1}),sg=[];for(let i=0;i<=16;i++){const y=H-.33+i*.0275;if(abs(y-H)<.012)continue;const l=i%4===0?.05:.028;sg.push([.165+l/2-.0,y,l])}const im=new T.InstancedMesh(new T.BoxGeometry(1,.0028,.0008),dk,sg.length),M=new T.Matrix4();sg.forEach(([x,y,l],i)=>im.setMatrixAt(i,M.makeScale(l,1,1).setPosition(x+.0,y,TZ)));b.add(im);im.receiveShadow=true;
  // Der Strich: rot, kräftig, etwas ungleich gemalt
  const N=60,P=[],I=[];for(let i=0;i<=N;i++){const x=lerp(.168,TX1-.012,i/N),h=.0046+.0006*sin(i*1.7)+.0005*sin(i*.6),dy=.0005*sin(i*.45);P.push(x,H+dy-h,TZ+.0009,x,H+dy+h,TZ+.0009);if(i<N){const a=i*2;I.push(a,a+2,a+1,a+1,a+2,a+3)}}const sG=new T.BufferGeometry();sG.setAttribute('position',new T.Float32BufferAttribute(P,3));sG.setIndex(I);sG.computeVertexNormals();const st=new T.Mesh(sG,new T.MeshStandardMaterial({color:'#c3201a',roughness:.62}));st.receiveShadow=true;b.add(st);R.strich=st;
  // Kreidestriche auf Strichhöhe, daneben (ab Satz 28 bemerkt) winzige Hüte
  if(kreide){const t=malTex('kreide62b',1024,512,(g,w,h)=>{g.clearRect(0,0,w,h);const X=x=>(x-HX[0]+.022)/(HX[3]-HX[0]+.044)*w,px=w/(HX[3]-HX[0]+.044),y0=h*.74;g.lineCap='round';g.lineJoin='round';HX.forEach((x,i)=>{for(let k=0;k<130;k++){g.fillStyle=`rgba(248,246,236,${.35+.5*zufall(k,i)})`;const u=zufall(k,i+9),r=1.6+3*zufall(k,i+5);g.beginPath();g.arc(X(x)+(zufall(k,i+3)-.5)*14+(u-.5)*6*(i%2?1:-1),y0+44-u*96,r*1.6,0,7);g.fill()}
      const cx=X(x),cy=y0-74;g.strokeStyle='rgba(248,246,236,.93)';g.fillStyle='rgba(248,246,236,.30)';g.lineWidth=8;const dx=(zufall(i,30)-.5)*8;g.beginPath();g.moveTo(cx-34+dx,cy);g.quadraticCurveTo(cx+dx,cy+9,cx+34+dx,cy-2);g.stroke();g.beginPath();g.moveTo(cx-19+dx,cy);g.lineTo(cx-17+dx,cy-78);g.lineTo(cx+17+dx,cy-80);g.lineTo(cx+19+dx,cy);g.fill();g.stroke()})}),q=new T.Mesh(new T.PlaneGeometry(HX[3]-HX[0]+.044,(HX[3]-HX[0]+.044)/2),new T.MeshStandardMaterial({map:t,transparent:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-3}));q.position.set((HX[0]+HX[3])/2,H+.24*(HX[3]-HX[0]+.044)/2-.0,TZ+.0016);q.receiveShadow=true;b.add(q);R.kreide=q}
  // Kopfbrett: Ursprung = Unterkante, läuft an der Tafel
  const g=new T.Group(),C=new W.Bauer(b,9);C.q(.235,.026,.250,'holz:#a77a48',[0,0,.143],null,{r:.005});C.q(.10,.085,.026,'holz:#8d6539',[0,.024,.028],null,{r:.005});C.form([[-.0,0],[.075,0],[0,.065]],.014,'holz:#8d6539',[-.007,.026,.04],[0,-PI/2,0]);
  C.q(.030,.075,.030,'holz:#8d6539',[0,.030,.135],null,{r:.01});
  // Zeigerarm: aus dem Brett nach rechts, dunkles Eisen, Spitze genau auf Unterkante
  C.form([[.095,.002],[.200,.001],[.262,0],[.205,.0075],[.095,.016]],.005,'eisen:#2b2a2c',[0,0,.0165],null,{fase:.001});C.zyl(.006,.004,'gold:#a8894f',[.108,.009,.022],[PI/2,0,0],{seg:12});C.zyl(.006,.004,'gold:#a8894f',[.100,.013,.0],[PI/2,0,0],{seg:12});
  g.add(C.ende());b.add(g);R.brett=g;R.setz=(y,kipp=0)=>{g.position.set(0,y,TZ);g.rotation.z=kipp};R.setz(2.0);
  return R}
// Brett fällt von y0 auf y1 ab ta, kleiner Hopser beim Aufprall. Rückgabe y; R.tAuf = Zeit des Klacks
export const fallzeit=(y0,y1)=>sqrt(2*(y0-y1)/9.81);
export function brettfall(t,ta,y0,y1,hop=.022){if(t<ta)return y0;const T0=fallzeit(y0,y1),u=t-ta;if(u<T0)return y0-4.905*u*u;const v=sqrt(2*9.81*hop),w=u-T0,T1=2*v/9.81;if(w<T1)return y1+v*w-4.905*w*w;const v2=v*.38,x=w-T1,T2=2*v2/9.81;return x<T2?y1+v2*x-4.905*x*x:y1}
