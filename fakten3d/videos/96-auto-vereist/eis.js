// Eis und Kleckse: Texturen (einmal gezeichnet) und Shaderteil für die Schalen über dem Auto
import {T,malTex,zufall as zf} from 'fakten3d';const {sin,cos,PI,abs,hypot}=Math;
// r = Farnkristalle, g = feine Nadeln/Korn, b = weiches Rauschen (Reihenfolge des Wachsens)
let FT=null;export function frostTex(){if(FT)return FT;const N=1024,mach=()=>{const c=document.createElement('canvas');c.width=c.height=N;return[c,c.getContext('2d',{willReadFrequently:true})]};
  const [ca,a]=mach(),[cb,g2]=mach(),[cc,g3]=mach();a.fillStyle=g2.fillStyle='#000';a.fillRect(0,0,N,N);g2.fillRect(0,0,N,N);a.lineCap='round';let z=0;const Z=()=>zf(z++,77);
  const wdh=(x,y,r,fn)=>{for(const dx of [-N,0,N])for(const dy of [-N,0,N])if(x+dx>-r&&x+dx<N+r&&y+dy>-r&&y+dy<N+r)fn(dx,dy)};
  const farn=(g,x,y,w,l,hell,tief)=>{const kr=(Z()-.5)*.9,n=Math.max(5,Math.round(l/7)),P=[[x,y]];let ww=w;for(let i=0;i<n;i++){ww+=kr/n;const p=P[P.length-1];P.push([p[0]+cos(ww)*l/n,p[1]+sin(ww)*l/n])}
    g.strokeStyle=`rgba(255,255,255,${hell})`;for(let i=0;i<n;i++){g.lineWidth=(tief?1.6:3.2)*(1-i/n)+.7;g.beginPath();g.moveTo(...P[i]);g.lineTo(...P[i+1]);g.stroke()}
    for(let i=1;i<n;i++){const f=1-i/n,L=l*(tief?.30:.42)*f**.8*(.7+.5*Z())+2,wi=w+kr*i/n;for(const s of [-1,1]){const q=wi+s*(.95+.15*Z());if(!tief&&L>16)farn(g,P[i][0],P[i][1],q,L,hell*.86,1);else{g.lineWidth=1.1;g.beginPath();g.moveTo(...P[i]);g.lineTo(P[i][0]+cos(q)*L,P[i][1]+sin(q)*L);g.stroke()}}}};
  for(let k=0;k<62;k++){const x=Z()*N,y=Z()*N,w=Z()*PI*2,l=120+190*Z(),z0=z;wdh(x,y,l*1.1,(dx,dy)=>{z=z0;a.save();a.translate(dx,dy);farn(a,x,y,w,l,.62+.3*zf(k,5),0);a.restore()})}
  for(let i=0;i<15000;i++){const x=zf(i,1)*N,y=zf(i,2)*N,w=zf(i,3)*PI,l=3+9*zf(i,4);g2.strokeStyle=`rgba(255,255,255,${.10+.38*zf(i,5)})`;g2.lineWidth=.8+zf(i,6);g2.beginPath();g2.moveTo(x,y);g2.lineTo(x+cos(w)*l,y+sin(w)*l);g2.stroke()}
  const im=g3.createImageData(N,N),v=(x,y,n,s)=>{const X=Math.floor(x),Y=Math.floor(y);let u=x-X,w=y-Y;u=u*u*(3-2*u);w=w*w*(3-2*w);const h=(i,j)=>zf(((i%n+n)%n)+n*((j%n+n)%n),s);return (h(X,Y)*(1-u)+h(X+1,Y)*u)*(1-w)+(h(X,Y+1)*(1-u)+h(X+1,Y+1)*u)*w};
  const A=a.getImageData(0,0,N,N).data,B=g2.getImageData(0,0,N,N).data;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,q=.55*v(x/128,y/128,8,31)+.30*v(x/48.76,y/48.76,21,32)+.15*v(x/16,y/16,64,33);im.data[i]=A[i];im.data[i+1]=B[i];im.data[i+2]=q*255;im.data[i+3]=255}
  g3.putImageData(im,0,0);const t=new T.CanvasTexture(cc);t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;FT=t;return t}
// Taubenkleckse: matt, cremeweiß, graugrüner Kern, Spritzer. Deckkraft im Alphakanal. 1 Kachel = 1,5 m
let KT=null;export function klecksTex(){if(KT)return KT;const N=2048,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='rgba(244,238,220,0)';g.clearRect(0,0,N,N);
  const form=(x,y,r,s,k=1)=>{g.beginPath();const n=72;for(let i=0;i<=n;i++){const w=i/n*2*PI,f=1+.17*sin(w*2+s)+.10*sin(w*3+s*2.3)+.02*sin(w*7+s*3.7)+.012*sin(w*11+s*1.3);const q=r*k*f;g.lineTo(x+cos(w)*q,y+sin(w)*q)}g.closePath()};
  const kl=(x,y,r,s)=>{const m=Math.floor(zf(s,4)*2.6);g.fillStyle='#f3edda';for(let i=0;i<m;i++){const w=zf(s*17+i,5)*2*PI,l=r*(1.22+.45*zf(s*17+i,6)),q=r*(.05+.09*zf(s*17+i,7));g.beginPath();g.ellipse(x+cos(w)*l,y+sin(w)*l,q*(1.1+.9*zf(s+i,8)),q,w,0,7);g.fill()}
    g.strokeStyle='#f3edda';g.lineCap='round';if(zf(s*5,10)<.65){const dx=(zf(s*5,11)-.5)*r*.7,le=r*(1.1+.75*zf(s*5,12)),b0=r*.42,b1=r*.13;g.beginPath();g.moveTo(x+dx-b0,y+r*.4);g.quadraticCurveTo(x+dx-b1,y+r*.95,x+dx-b1,y+le);g.arc(x+dx,y+le,b1,PI,0,true);g.quadraticCurveTo(x+dx+b1,y+r*.95,x+dx+b0,y+r*.4);g.fill()}
    g.fillStyle='#c9c2aa';form(x+r*.03,y+r*.05,r*1.02,s);g.fill();g.fillStyle='#f6f1e2';form(x,y,r,s);g.fill();const cx=x+r*(zf(s,8)-.5)*.75,cy=y+r*(zf(s,9)-.5)*.75;g.save();g.translate(cx,cy);g.rotate(zf(s,14)*3);g.scale(1.9,.62);g.fillStyle='#8f9775';form(0,0,r*.20,s+4);g.fill();form(r*.27,r*.24,r*.10,s+5);g.fill();form(-r*.20,-r*.34,r*.075,s+6);g.fill();g.restore();g.fillStyle='rgba(255,254,248,.9)';form(x-r*.42,y-r*.42,r*.13,s+6);g.fill()};
  const P=[];for(let i=0;P.length<20&&i<4000;i++){const x=zf(i,21)*N,y=zf(i,22)*N,r=74+170*zf(i,23)**1.8;let ok=x>r*1.75&&x<N-r*1.75&&y>r*1.75&&y<N-r*1.75;for(const p of P)if(hypot(p[0]-x,p[1]-y)<(p[2]+r)*.92){ok=false;break}if(ok)P.push([x,y,r])}P.forEach((p,i)=>kl(...p,i+1));
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;KT=t;return t}
// ---------- Eisblumen für die Nahaufnahme von innen: r = Federn (Helligkeit), g = Zeitpunkt des Wachsens, b = Zeitpunkt des Schleiers dazwischen
// Fenster auf der Scheibe: x -.34 … .46, y .96 … 1.56 (Meter am Auto)
let BT=null;export function blumenTex(){if(BT)return BT;const W=2048,H=1536,px=W/.80,X=x=>(x+.34)*px,Y=y=>(1.56-y)*px,mach=f=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle=f;g.fillRect(0,0,W,H);g.lineCap='round';g.lineJoin='round';return[c,g]};
  const [ca,a]=mach('#000'),[ct,t]=mach('#fff'),[cw,w2]=mach('#000');a.globalCompositeOperation='lighter';w2.globalCompositeOperation='lighter';t.globalCompositeOperation='darken';let z=0;const Z=()=>zf(z++,131);
  const seg=(x0,y0,x1,y1,b,hell,T)=>{a.lineWidth=b;a.strokeStyle=`rgba(255,255,255,${hell})`;a.beginPath();a.moveTo(x0,y0);a.lineTo(x1,y1);a.stroke();const q=Math.round(Math.min(.985,T)*255);t.lineWidth=b*2+7;t.strokeStyle=`rgb(${q},${q},${q})`;t.beginPath();t.moveTo(x0,y0);t.lineTo(x1,y1);t.stroke()};
  // eine Feder: gebogener Kiel, Äste beidseits, daran feine Fiedern. T0 = Start, V = Dauer je 1000 px
  const kiel=(x,y,w,l,kr,n)=>{const P=[[x,y,w]];for(let i=0;i<n;i++){const u=i/n;w+=kr/n*(.5+u);x+=cos(w)*l/n;y+=sin(w)*l/n;P.push([x,y,w])}return P};
  const feder=(x,y,w,l,kr,T0,Vt,br)=>{const n=Math.max(12,Math.round(l/11)),P=kiel(x,y,w,l,kr,n);for(let i=0;i<n;i++){const f=1-i/n;seg(P[i][0],P[i][1],P[i+1][0],P[i+1][1],1.2+br*f,.80,T0+i/n*l/1000*Vt)}
    for(let i=1;i<n;i++){const f=1-i/n,L=l*.30*Math.pow(f,.62)*Math.min(1,i/3)*(.86+.28*Z()),Ta=T0+i/n*l/1000*Vt;for(const s of [-1,1]){const m=Math.max(4,Math.round(L/9)),Q=kiel(P[i][0],P[i][1],P[i][2]+s*(.86+.10*Z()),L,-s*.42,m);for(let j=0;j<m;j++){const g=1-j/m,Tb=Ta+j/m*L/1000*Vt*1.3;seg(Q[j][0],Q[j][1],Q[j+1][0],Q[j+1][1],.9+br*.34*g,.62*(.55+.45*g),Tb);if(j>0)for(const r of [-1,1]){const lf=L*.24*g*(.7+.5*Z()),v=Q[j][2]+r*.78;if(lf>4)seg(Q[j][0],Q[j][1],Q[j][0]+cos(v)*lf,Q[j][1]+sin(v)*lf,1.15,.30,Tb+.012)}}}}};
  // sichtbares Feld ist ein Trapez: unten breit, oben schmal. Von den vier Ecken zuerst, dann von den Rändern, zuletzt aus der Mitte heraus
  const E=[[-.185,1.015,-.80,1],[.315,1.015,-PI+.80,-1],[-.075,1.480,.95,-1],[.205,1.480,PI-.95,1]];
  E.forEach(([x,y,w,q],k)=>{for(let i=0;i<8;i++){const u=(i-3.5)/3.5,l=(520+260*(1-abs(u))+130*Z())*(k<2?1:.62);feder(X(x)+18*(Z()-.5),Y(y)+18*(Z()-.5),w+u*.80+.10*(Z()-.5),l,(Z()-.5)*.9+u*.55,.03+.05*Z()+.02*i%3,.62,4.2)}});
  for(let i=0;i<30;i++){const s=i%3,u=Z();let x,y,w;if(s===0){x=lerp2(-.16,.29,u);y=1.02;w=-PI/2+(Z()-.5)*.7}else{const l=s===1;y=lerp2(1.05,1.46,u);x=l?lerp2(-.19,-.08,u):lerp2(.32,.21,u);w=l?(Z()-.5)*.8-.15:PI+(Z()-.5)*.8+.15}feder(X(x),Y(y),w,230+240*Z(),(Z()-.5)*1.4,.22+.20*Z(),.70,3)}
  for(let i=0;i<46;i++){const x=lerp2(-.20,.33,Z()),y=lerp2(1.00,1.50,Z()),d=Math.hypot((x-.065)/.25,(y-1.27)/.24);feder(X(x),Y(y),Math.atan2(-(1.27-y),.065-x)+(Z()-.5)*2.2,130+170*Z(),(Z()-.5)*1.6,.62-.16*Math.min(1.3,d)+.10*Z(),.70,2.4)}
  // weiche Kanten: leichtes Nachglühen unter den Federn, Zeitkarte weichzeichnen
  const soft=(q,r,g='source-over')=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.filter=`blur(${r}px)`;x.drawImage(q,0,0);return x.getImageData(0,0,W,H).data};
  const A0=a.getImageData(0,0,W,H).data,A1=soft(ca,5),A2=soft(ca,1.1),T1=soft(ct,2.5),T2=soft(ct,46),out=document.createElement('canvas');out.width=W;out.height=H;const og=out.getContext('2d'),im=og.createImageData(W,H),D=im.data;for(let i=0;i<W*H*4;i+=4){D[i]=Math.min(255,.62*A2[i]+.42*A1[i]);D[i+1]=T1[i];D[i+2]=T2[i];D[i+3]=255}og.putImageData(im,0,0);
  const tx=new T.CanvasTexture(out);tx.colorSpace=T.NoColorSpace;tx.anisotropy=8;BT=tx;return tx}
const lerp2=(a,b,u)=>a+(b-a)*u;
export const EISGL=`uniform sampler2D uFx,uKl,uBl;uniform float uHero;uniform float uE,uArt,uSicht,uGlow,uZeit,uDicht;uniform vec4 uLoch,uLoch2;uniform vec3 uFarbe;float eGlitz=0.;
float lochM(vec4 L,vec2 p,vec3 t){vec2 d=(p-L.xy)/max(L.zw,vec2(1e-4));float l=pow(pow(abs(d.x),2.6)+pow(abs(d.y),2.6),1./2.6);l+=(t.b-.5)*.30+(t.g-.3)*.16+.05*sin(p.y*260.+t.b*9.);return l;}
vec4 ueber(vec4 o,vec4 u){float a=o.a+u.a*(1.-o.a);return vec4((o.rgb*o.a+u.rgb*u.a*(1.-o.a))/max(a,.001),a);}
vec4 kLage(vec2 q,float ton){vec4 k=texture2D(uKl,q);k.rgb/=max(k.a,.001);k.rgb*=ton;return k;}
// ein Taubenschlafplatz: mehrere Lagen großer Kleckse übereinander
vec4 kleckse(vec2 q){vec4 k=kLage(q,1.);if(uDicht>.01){k=ueber(k,kLage(q*.93+vec2(.46,.31),.965));k=ueber(k,kLage(q.yx*1.12+vec2(.17,.63),.93));k=ueber(k,kLage(q*1.42+vec2(.71,.12),.90));}return k;}
void eisGlas(inout vec4 c,vec3 p,float f,float zv,float ym,float hy){bool v=(p.z>zv&&abs(p.x)<.70)||p.z<-1.45;vec2 q=v?p.xy*vec2(1.,1.5):p.zy*vec2(1.,1.2);
 vec3 t=texture2D(uFx,q*.95+.13).rgb,t2=texture2D(uFx,q*2.3+.41).rgb;
 if(uArt>1.5){vec4 k=kleckse((v?p.xy*vec2(1.,1.35):p.zy)/1.35+vec2(.5,.12));float a=k.a;if(p.z>zv){float l=min(lochM(uLoch,p.xy,t),lochM(uLoch2,p.xy,t2));a*=smoothstep(.94,1.02,l);}else if(!v)a*=.0;c=vec4(k.rgb,a*uE);return;}
 if(uHero>.5&&p.z>.05){vec2 h=(p.xy-vec2(-.34,.96))/vec2(.80,.60);vec3 b=texture2D(uBl,clamp(h,.002,.998)).rgb;float rau=(t2.b-.5)*.10,E=uE*1.22,fe=b.r*smoothstep(b.g-.02,b.g+.10,E),neu=smoothstep(.20,.02,E-b.g)*step(b.g,E),sl=smoothstep(b.b+.0+rau,b.b+.26+rau,E),dick=smoothstep(.86,1.16,E);
  float a=max(fe*.96,sl*mix(.66,.995,dick));a=1.-(1.-a)*(1.-fe*.5);vec3 co=mix(vec3(.50,.60,.74),vec3(.98,1.,1.03),clamp(fe*1.05+.10*neu*b.r,0.,1.));co=mix(co,mix(vec3(.60,.71,.86),vec3(1.10),smoothstep(.05,.75,b.r)),dick)+(t.b-.5)*.10;
  float l=pow(pow(abs((p.x-uLoch.x)/uLoch.z),2.4)+pow(abs((p.y-uLoch.y)/uLoch.w),2.4),1./2.4),l2=pow(pow(abs((p.x-uLoch2.x)/uLoch2.z),2.4)+pow(abs((p.y-uLoch2.y)/uLoch2.w),2.4),1./2.4);l=min(l,l2)+(t2.b-.5)*.16+.018*sin(p.y*300.+t.b*9.)+(t2.g-.3)*.05;float k=smoothstep(.965,1.015,l);co=mix(co,vec3(1.16),smoothstep(1.13,1.02,l)*k*.9);co*=1.-.26*smoothstep(1.10,1.16,l)*smoothstep(1.26,1.16,l);float st=smoothstep(.62,.95,t2.g+.35*sin(p.y*520.+p.x*14.))*smoothstep(.70,.97,l)*(1.-k);a=mix(st*.30,a,k);c=vec4(co,a);return;}
 vec2 e=abs(vec2(p.x/.64,(p.y-ym)/hy));float ecke=v?.42*max(e.x,e.y)+.40*min(1.,e.x*e.y)+.18*min(e.x,e.y):0.;float rand=1.-clamp(-f/.17,0.,1.);float w=v?mix(ecke,rand,.30):rand;
 float d=uE*1.62-(1.-w)-(t.b-.5)*.42;float fue=smoothstep(.02,.34,d),far=smoothstep(-.20,.02,d)*smoothstep(.16,.62,t.r),fe=smoothstep(-.10,.10,d)*smoothstep(.2,.7,t2.r)*.7;
 float a;vec3 co=uFarbe;if(uArt<.5){a=max(fue*(.95+.05*t.r),max(far,fe));co*=.56+.50*smoothstep(.15,.75,t.r)+.24*smoothstep(.2,.8,t2.r)+.10*t2.g;}else{a=max(fue*(.80+.14*t2.g),max(far*.96,fe*.8));co*=.80+.34*t.r+.12*t2.r;}
 if(uArt>.5||uE>.0){vec2 g=floor(q*210.);float h=fract(sin(dot(g,vec2(127.1,311.7)))*43758.5453);vec2 r=fract(q*210.)-.5;float s=smoothstep(.985,1.,h)*smoothstep(.42,.0,length(r));float bl=.5+.5*sin(uZeit*3.+h*900.);eGlitz=s*bl*a*(uArt>.5?2.6:.35);}
 if(p.z>zv&&abs(p.x)<.70){float l=min(lochM(uLoch,p.xy,t),lochM(uLoch2,p.xy,t2));float k=smoothstep(.90,1.06,l);a*=k;co*=1.+.22*smoothstep(1.35,1.03,l)*k;float st=smoothstep(.55,.95,t2.g+.4*sin(p.y*420.+p.x*9.))*smoothstep(.55,.98,l)*(1.-k);a=max(a,st*.35);}
 c=vec4(co,a);}
void eisBlech(inout vec4 c,vec3 p,vec3 n){if(uArt<1.5||abs(n.y)<.34||p.y<.62){c.a=0.;return;}vec4 k=kleckse(vec2(p.x,-p.z)/1.5+vec2(.37,.21));c=vec4(k.rgb,k.a*uE);}`;
