// 58 Das kleine graue Schiff. Deck y=0, Wasser y=WL, Bug +z, Lücke mit Leiter bei +x
import {T,V,lerp,clamp,zufall} from 'fakten3d';
import * as W from 'welt';
import * as G from './gruen.js';
import {marke} from '../../engine/marke.js';
const {sin,cos,abs,PI,pow,sqrt,max,min}=Math;
export const WL=-1.9,L2=15,LUECKE=[5.75,6.85],SACK=[2.12,0,5.05],SACKRY=-.65;
// halbe Deckbreite
export const hb=z=>{const u=z/L2;if(u>.18){const f=clamp((u-.18)/.82);return max(.03,2.9*(1-pow(f,2.35)))}if(u<-.66){const f=clamp((-u-.66)/.34);return 2.9*sqrt(max(0,1-.80*f*f))}return 2.9};
// halbe Breite an der Wasserlinie (vorn schärfer)
export const hw=z=>{const u=z/(L2*.955);if(u>=1)return 0;if(u>-.02){const f=clamp((u+.02)/1.02);return 2.72*(1-pow(f,1.75))}if(u<-.7){const f=clamp((-u-.7)/.3);return 2.72*sqrt(max(0,1-.85*f*f))}return 2.72};
const GRAU='#87939a',HELLG='#9ba6ab',DUNKG='#5c666b',HOLZ='#a3b3a8';
let RU=null;const rausch=()=>RU||(RU=(()=>{const n=256,d=new Uint8Array(n*n*4),g=(x,y,s,p)=>{const X=x*s/n,Y=y*s/n,i=Math.floor(X),j=Math.floor(Y),f=X-i,h=Y-j,z=(a,b)=>zufall(((a%s)+s)%s*1.0+((b%s)+s)%s*97.3,p),q=f*f*(3-2*f),r=h*h*(3-2*h);return lerp(lerp(z(i,j),z(i+1,j),q),lerp(z(i,j+1),z(i+1,j+1),q),r)};for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=(y*n+x)*4;for(let c=0;c<4;c++){let v=0,a=.5;for(const s of [[4,8,16,32],[8,16,32,64],[16,32,64,128],[32,64,128,128]][c]){v+=a*g(x,y,s,c*5+s);a*=.55}d[k+c]=clamp(v/ .95)*255}}const t=new T.DataTexture(d,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})());
export {rausch};
// Rumpf mit Farbe, Rost, Nieten, Wasserpass, gemalten Felsen (uFels: Anteil in z von hinten nach vorn, 0..1)
export function rumpfMat(){const U={uR:{value:rausch()},uFels:{value:0},uKa:{value:.25}};const m=new T.MeshStandardMaterial({color:'#8b979d',roughness:.62,metalness:.0,side:T.DoubleSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
  s.fragmentShader=`varying vec3 vP;uniform sampler2D uR;uniform float uFels,uKa;
  vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
  vec3 voro(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.;vec2 id=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=h2(i+g);float d=length(g+o*.85-f);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return vec3(b-a,h2(id+3.7));}\n`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 q=vP.zy;vec4 n1=texture2D(uR,q*.11),n2=texture2D(uR,q*.47+.3),n3=texture2D(uR,q*vec2(1.6,.10)+.7);float hoch=vP.y;
  float fz=abs(fract(q.x/2.1)-.5)*2.1,fy=abs(fract((q.y+.05)/.92)-.5)*.92;float naht=max(smoothstep(.018,.006,1.05-fz),smoothstep(.014,.005,.46-fy));
  vec3 k=diffuseColor.rgb*(.86+.26*n1.r)*(.93+.12*n2.g);k*=1.-.30*naht;
  float rost=smoothstep(.60,.80,n3.r*.62+n2.b*.42)*smoothstep(.1,-1.2,hoch);k=mix(k,vec3(.24,.105,.045)*(.7+.6*n2.r),rost*.62);
  k*=mix(.72,1.,smoothstep(-1.75,-.9,hoch+n1.g*.3));
  float wp=smoothstep(-1.62,-1.60,hoch+.0);vec3 rot=vec3(.20,.045,.030)*(.7+.6*n2.r);k=mix(rot,k,wp);k=mix(k,vec3(.045,.06,.035),smoothstep(-1.78,-1.90,hoch+.12*n2.g)*.8);
  if(uFels>0.){float gr=(vP.z+15.2)/30.4;float ka=(n2.r-.5)*.06+(texture2D(uR,q*vec2(.9,3.5)).b-.5)*.030;float da=smoothstep(uFels+ka+.004,uFels+ka-.004,gr);
    vec2 p=q*vec2(.62,.95)+(n1.rg-.5)*1.3;vec3 v=voro(p),v2=voro(p*2.3+7.);float schat=smoothstep(-.5,.6,sin(v.y*30.)+ (fract(q.y*.5+v.z)-.5)*1.2);
    vec3 st=mix(vec3(.155,.140,.118),vec3(.42,.385,.33),clamp(.15+.75*v.y+.25*(schat-.5)+.22*(n2.g-.5)*2.,0.,1.));st=mix(st,vec3(.50,.47,.41),smoothstep(.05,.02,abs(v.x-.12))*.35);
    st=mix(st,st*.72,smoothstep(.35,.0,v2.x)*.5);st=mix(vec3(.055,.050,.045),st,smoothstep(.02,.075,v.x+.03*(n2.b-.5)));
    float moos=smoothstep(.52,.72,n1.b*.6+n2.r*.5);st=mix(st,vec3(.105,.155,.055)*(.7+.7*n2.g),moos*.75);float stri=texture2D(uR,q*vec2(.7,9.)).a;st*=.86+.28*stri;k=mix(k,st*1.05,da*smoothstep(-1.75,-1.6,hoch));}
  diffuseColor.rgb=k;`)};m.customProgramCacheKey=()=>'rumpf58';m.U=U;return m}
// Rumpfnetz: Reihen von Deckkante bis unter Wasser, Bug mit Schanzkleid
const schanz=z=>.10+.92*W.clamp((z-8.2)/2.2)**1.4+.16*clamp((z-10)/5);
export {schanz};
function rumpfGeo(grob){const nz=grob?40:120,YS=grob?[0,.35,.7,1]:[0,.08,.2,.35,.5,.65,.8,.92,1];const ring=[];// Umriss von Heckmitte über +x zum Bug, dann -x zurück
  const zz=[];for(let i=0;i<=nz;i++){const f=i/nz;zz.push(-L2+2*L2*(1-cos(PI*f))/2*.35+(-L2+2*L2*f+L2)*.65)}
  const P=[],I=[],N=[];const reihen=[];const seite=s=>{for(const z of zz){const s0=hb(z),w0=hw(z);const S=[];const top=schanz(z);const bugf=clamp((z-6)/9);S.push([s*(s0+.10*bugf*top),top,z+.10*bugf*top]);for(const y of YS){const f=y;const Y=-f*2.6,g=clamp(-Y/1.9);const x=lerp(s0,w0,pow(g,.85))*(f>.73?lerp(1,.80,(f-.73)/.27):1);S.push([s*x,Y,z-(z>0?1:0)*.045*L2*pow(clamp(z/L2),3)*g*1.0])}reihen.push(S)}};seite(1);const m1=reihen.length;zz.reverse();seite(-1);
  const w=reihen[0].length;reihen.push(reihen[0]);for(const S of reihen)for(const p of S)P.push(...p);for(let i=0;i<reihen.length-1;i++)for(let j=0;j<w-1;j++){const a=i*w+j,b=a+w;I.push(a,b,b+1,a,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
// Aufbauten: dieselben für alle vier Schiffe
function aufbau(B,fern){const m='seide:'+GRAU,h='seide:'+HELLG,d='seide:'+DUNKG;const Z=(a,b)=>lerp(a,b,.5);
  // Deckshaus
  B.q(3.4,2.35,7.2,m,[0,0,-2.4],0,{r:.05});B.q(3.7,.07,7.6,h,[0,2.35,-2.4],0,{r:.02});
  // Brücke
  B.q(2.8,1.05,2.6,m,[0,2.42,-.35],0,{r:.05});B.q(2.8,.32,2.6,m,[0,4.05,-.35],0,{r:.04});for(const x of [-1.36,-.46,.46,1.36])for(const z of [-1.61,.91])B.q(.09,.62,.09,m,[x,3.45,z]);for(const x of [-1.36,1.36])B.q(.09,.62,.09,m,[x,3.45,-.35]);B.q(2.66,.60,2.46,'lack:#1d2a30',[0,3.46,-.35],0,{r:.01});B.q(3.2,.08,3.1,h,[0,4.36,-.30],0,{r:.03});
  // Schornstein, leicht nach hinten geneigt
  B.in([0,2.4,-3.9],[-.09,0,0],1,()=>{B.zyl(.62,2.9,m,null,null,{oben:.55,seg:28});B.zyl(.575,.42,'matt:#2a2d2f',[0,2.42,0],null,{oben:.56,seg:28});for(const y of [.5,1.6,2.35])B.zyl(.64-.03*y/1,.05,d,[0,y,0],null,{seg:28})});
  // Mast mit Rah und Stagen
  B.stab([0,4.4,-1.2],[0,10.2,-1.35],.075,'seide:'+HELLG,{oben:.045});B.stab([-1.5,8.2,-1.3],[1.5,8.2,-1.3],.035,h);B.stab([0,9.9,-1.34],[0,1.02,14.2],.011,'eisen:#4a4a48');B.stab([0,9.9,-1.36],[0,1.0,-14.2],.011,'eisen:#4a4a48');for(const s of [-1,1])B.stab([0,8.1,-1.3],[s*1.75,2.4,-4.6],.010,'eisen:#4a4a48');
  // Achterdeck: niedriges Haus, Boot auf Böcken, Lüfter
  B.q(2.2,1.2,2.6,m,[0,0,-9.3],0,{r:.05});B.q(2.4,.05,2.8,h,[0,1.2,-9.3],0,{r:.02});for(const s of [-1,1]){B.zyl(.15,1.25,m,[s*1.35,0,-6.9],null,{seg:16});B.kug(.24,m,[s*1.35,1.35,-6.86],{seg:16})}
  // Vordeck: Luke, Spill, Poller
  B.zyl(.16,.42,d,[-.62,0,11.4],null,{seg:16});B.zyl(.16,.42,d,[.62,0,11.4],null,{seg:16});
}
// Reling: Stützen mit drei Durchzügen; Lücke auf +x
function reling(B,fern){const h='seide:'+HELLG,ys=fern?[.98,.5]:[.98,.64,.32],R=fern?.026:.021;for(const s of [-1,1]){let vor=null;const zs=[];for(let z=-14.3;z<=8.6;z+=1.12)zs.push(z);if(s>0){for(let i=zs.length-1;i>=0;i--)if(zs[i]>LUECKE[0]-.35&&zs[i]<LUECKE[1]+.35)zs.splice(i,1);zs.push(...LUECKE);zs.sort((a,b)=>a-b)}for(const z of zs){const x=s*(hb(z)-.06);B.stab([x,.02,z],[x,1.0,z],R*1.15,h,{seg:8});if(vor!==null&&!(s>0&&abs(z-LUECKE[1])<.01))for(const y of ys)B.stab([s*(hb(vor)-.06),y,vor],[x,y,z],y>.9?R:R*.62,h,{seg:8});vor=z}}
  const n=8;for(let i=0;i<n;i++){const a=lerp(-1,1,i/n),b=lerp(-1,1,(i+1)/n),x=u=>u*(hb(-14.3)-.06),z=u=>-14.3-.35*(1-u*u);for(const y of ys)B.stab([x(a),y,z(a)],[x(b),y,z(b)],R*.8,h,{seg:6})}}
function deckGeo(){const s=new T.Shape(),n=60;for(let i=0;i<=n;i++){const z=lerp(-L2,L2,i/n);s[i?'lineTo':'moveTo'](hb(z)-.01,-z)}for(let i=n;i>=0;i--){const z=lerp(-L2,L2,i/n);s.lineTo(-hb(z)+.01,-z)}const g=new T.ShapeGeometry(s);g.rotateX(-PI/2);return g}
// Deckseinzelheiten, nur für unser Schiff
function einzelheiten(B){const d='seide:'+DUNKG,m='seide:'+GRAU,h='seide:'+HELLG;
  // Tür und Bullaugen vorn und seitlich
  B.q(.78,1.78,.05,h,[-.85,.18,1.215],0,{r:.02});B.q(.90,.06,.10,d,[-.85,.10,1.23]);B.zyl(.018,.12,'eisen:#4a4a48',[-.58,1.05,1.25],[PI/2,0,0]);for(const y of [.45,1.7])B.q(.10,.10,.05,d,[-1.22,y,1.24]);const bull=(x,y,z,r)=>B.in([x,y,z],r,1,()=>{B.zyl(.19,.05,d,null,[PI/2,0,0],{seg:24});B.zyl(.145,.056,'lack:#22333b',null,[PI/2,0,0],{seg:24});for(let i=0;i<8;i++)B.kug(.012,h,[cos(i*PI/4)*.168,sin(i*PI/4)*.168,.052],{seg:6,ringe:4})});bull(.75,1.55,1.2,0);for(const s of [-1,1])for(const z of [-.6,-2.2,-3.8,-5.2])bull(s*1.7,1.5,z,s*PI/2);
  // Leitern, Rohre, Kabelkästen
  for(const x of [1.28,1.62])B.stab([x,0,1.42],[x,3.2,1.28],.02,h);for(let i=0;i<9;i++)B.stab([1.28,.25+i*.3,1.41-i*.012],[1.62,.25+i*.3,1.41-i*.012],.014,h);B.rohr([[-1.45,.08,1.24],[-1.45,2.1,1.24],[-1.35,2.28,1.18]],.028,m,{seg:14,rund:8});B.rohr([[-1.56,.08,1.24],[-1.56,2.28,1.24]],.018,d,{seg:4,rund:8});B.q(.24,.32,.12,d,[.28,1.35,1.26],0,{r:.02});
  // Lüfterköpfe
  for(const s of [-1,1])B.in([s*1.62,0,2.35],s*.25,1,()=>{B.zyl(.17,1.0,m,null,null,{seg:20});B.rohr([[0,.98,0],[0,1.22,.02],[0,1.36,.16],[0,1.38,.34]],u=>.17+.13*u*u,m,{seg:14,rund:20,offen:true});B.dreh([[.292,.175],[.262,.10],[.19,.03],[.0,.0]],'matt:#4b5357',[0,1.38,.135],[PI/2,0,0],{seg:28});B.in([0,1.38,.31],[0,0,0],1,()=>B.geo(new T.TorusGeometry(.296,.014,8,32),m));B.zyl(.20,.05,d,[0,.02,0],null,{seg:20})});
  // Luke mit Plane
  B.q(1.55,.34,1.9,'holz:#7f6a52',[0,0,8.6],0,{r:.02});B.q(1.62,.05,1.97,'stoff:#6f745f',[0,.34,8.6],0,{r:.02});for(const z of [8.0,8.6,9.2])B.q(1.70,.02,.05,d,[0,.39,z]);
  // Taurollen, Kiste, Eimer, Spillkopf
  const rolle=(x,z,r=.30,n=5)=>{for(let j=0;j<n;j++){const P=[];for(let i=0;i<=24;i++){const a=i/24*2*PI+j*.6;P.push([x+cos(a)*(r-.012*j),.035+j*.052,z+sin(a)*(r-.012*j)])}B.rohr(P,.028,'stoff:#b59f77',{seg:40,rund:7})}};rolle(-1.95,9.6);rolle(1.25,10.2,.24,4);
  B.q(.78,.50,.56,'altholz:#8b7355',[-1.95,0,7.6],.12,{r:.01});for(const y of [.10,.38])B.q(.80,.05,.58,'holz:#6e5a42',[-1.95,y,7.6],.12);
  for(const s of [-1,1])for(const z of [9.9,-12.6]){B.zyl(.09,.34,d,[s*(hb(z)-.42),0,z-.16],null,{seg:14});B.zyl(.09,.34,d,[s*(hb(z)-.42),0,z+.16],null,{seg:14});for(const k of [-.16,.16])B.zyl(.12,.05,d,[s*(hb(z)-.42),.32,z+k],null,{seg:14})}
  // Wasserlauf und Deckkante
  for(const s of [-1,1]){const P=[];for(let i=0;i<=40;i++){const z=lerp(-14.6,14.4,i/40);P.push([s*(hb(z)-.02),.055,z])}B.rohr(P,.045,h,{seg:80,rund:8})}
  // Ankerkette zum Spill und durch die Klüse
  for(const s of [-1,1]){for(let i=0;i<12;i++){const u=i/12,z=lerp(11.6,13.35,u),x=s*lerp(.62,.46,u);B.in([x,.05,z],[0,.08*s,i%2?PI/2:0],1,()=>B.geo(new T.TorusGeometry(.055,.016,6,12),'eisen:#5b4a3e',null,[PI/2,0,0]))}}
}
// Leiter außen an der Lücke
function fallreep(B){const s='stoff:#b7a27a';const x0=hb(6.3)+.03;for(const z of [6.02,6.58]){B.stab([x0,.10,z],[x0-.02,-2.2,z],.018,s);B.stab([x0-.16,.02,z],[x0,.10,z],.018,s)}for(let i=0;i<6;i++)B.q(.09,.035,.62,'holz:#9a7f5e',[x0-.01,-.28-i*.34,6.3])}
// Baumplätze: [x,z,y,h,Art] · Art p Palme, s Strauch, b Banane
let FREI=null,BUG=false;
const SEIT=()=>{const o=[];for(const s of [-1,1])for(let z=-13.6;z<13;z+=.95){if(s>0&&z>3.6&&z<8.2)continue;if(FREI&&s===FREI[0]&&z>FREI[1]&&z<FREI[2])continue;const x=s*(hb(z)-.42);if(abs(x)<.35)continue;o.push([x,z+zufall(z,s)*.3,0])}return o};
// Das Schiff. gruen: 0 kahl, 1 Gärtnerei (0–4), 2 voll, 3 zerzaust · welk 0..1 · fels 0..1 · fern: einfache Fassung · buehne: Platz auf dem Vordeck freilassen
export function schiff(b,{gruen=0,welk=0,fels=0,fern=false,eltern,saat=1,buehne=true,frei=null,bug=false}={}){FREI=frei;BUG=bug;const S=new T.Group();(eltern||b.s).add(S);const rm=rumpfMat();rm.U.uFels.value=fels;const hull=new T.Mesh(rumpfGeo(fern),rm);hull.castShadow=hull.receiveShadow=true;S.add(hull);S.hull=hull;S.fels=x=>rm.U.uFels.value=x;
  const dm=b.stoff('holz',{meter:1.1,farbe:fern?'#96a69c':HOLZ});const de=new T.Mesh(deckGeo(),dm);de.receiveShadow=true;de.castShadow=false;S.add(de);
  const B=new W.Bauer(b,saat);aufbau(B,fern);reling(B,fern);if(!fern){einzelheiten(B);fallreep(B);
    // Decksplanken-Fugen
    for(let i=-9;i<=9;i++){const x=i*.30;let a=-14.5,e=14.5;while(hb(a)<abs(x)+.1&&a<0)a+=.2;while(hb(e)<abs(x)+.1&&e>0)e-=.2;B.q(.010,.0035,e-a,'matt:#3c3128',[x,0,(a+e)/2],0,{r:.0005})}}
  const g=B.ende();S.add(g);
  // Kanal-Zeichen (Regel 21): schwarze Schablone auf der Stirnwand des Deckshauses, neben der Tür unter dem Dach
  if(!fern)S.schrift=marke('ali-clips',{breite:.86,stil:'schablone',pos:[.20,2.06,1.2],eltern:S});
  if(gruen)begruenen(b,S,{gruen,welk,buehne,saat,fern});return S}
export function begruenen(b,S,{gruen=2,welk=0,buehne=true,saat=1,fern=false}={}){const z=(i,k)=>zufall(i*1.31+saat*7,k),PA=[[],[],[]],ST=[[],[],[]],BA=[];const D=(x,zz,y)=>({pos:[x,y||0,zz]});const kipp=(i)=>gruen===3?[(z(i,31)-.5)*.5,z(i,1)*6.28,(z(i,32)-.5)*.5]:[(z(i,31)-.5)*.10,z(i,1)*6.28,(z(i,32)-.5)*.10];let n=0;
  const p=(x,zz,y,h)=>{const i=n++;if(BUG&&zz>9.3&&!y)return;if(gruen===3&&z(i,8)<.30)return;PA[i%3].push({pos:[x,y||0,zz],rot:kipp(i),s:h/3.6})},s=(x,zz,y,h)=>{const i=n++;if(gruen===3&&z(i,9)<.26)return;ST[i%3].push({pos:[x,y||0,zz],rot:kipp(i),s:h})},ba=(x,zz,y,h)=>{const i=n++;BA.push({pos:[x,y||0,zz],rot:kipp(i),s:h})};
  if(gruen===1){// Gärtnerei: einzelne Kübel zwischen Tauen und Rohren
    [[-2.05,3.2,3.4],[2.1,3.1,3.1],[-2.2,5.6,2.7],[-1.9,8.9,3.2],[2.0,8.7,2.8],[1.35,11.0,2.5],[-1.2,11.2,2.7]].forEach(([x,q,h])=>p(x,q,0,h));[[-1.35,2.1,1.0],[1.0,1.9,.9],[-2.25,4.3,1.1],[-2.2,6.8,.9],[2.15,9.8,1.0],[.2,10.6,.9],[2.3,-2,1.1],[-2.3,-1,1.1]].forEach(([x,q,h])=>s(x,q,0,h));ba(.55,2.0,0,1.15);ba(-2.1,10.3,0,1.05);p(-1.2,-4.8,2.42,2.4);p(1.1,.4,2.42,2.2);p(2.3,-7,0,3);p(-2.2,-8,0,3.1);s(0,-11.6,0,1.2)}
  else{SEIT().forEach(([x,q],i)=>{const voll=z(i,3);if(i%2===0)s(x,q,0,.95+.5*voll);else if(voll>.34)p(x*.97,q,0,2.6+2.0*z(i,4));else ba(x*.93,q,0,1.0+.4*z(i,5));if(q<1&&z(i,7)>.45)s(x*.80,q+.3,0,1.3)});
    // auf Dächern, am Schornstein, um Mast und Haus
    [[-1.3,-5.4,2.42,2.6],[1.3,-5.2,2.42,2.9],[-1.4,-2.4,2.42,2.7],[1.4,-2.2,2.42,2.5],[0,-.4,4.42,2.4],[-1.0,.5,4.42,2.0],[1.0,-1.2,4.42,2.2],[-.6,-8.6,1.24,3.0],[.6,-10,1.24,2.9],[0,-12.8,0,3.6],[1.1,-12,0,3.3],[-1.3,-11.6,0,3.0],[-1.1,2.0,0,3.4],[.70,2.0,0,3.0]].forEach(a=>p(...a));
    [[-1.4,1.0,2.42,1.2],[.0,1.2,2.42,1.1],[1.4,.9,2.42,1.2],[-1.5,-.8,2.42,1.3],[1.5,-.6,2.42,1.3],[-1.5,-4,2.42,1.2],[1.5,-3.9,2.42,1.2],[0,-5.8,2.42,1.2],[-.9,-1,4.42,1.1],[.9,.4,4.42,1.1],[0,.9,4.42,1.0],[-1.5,1.9,0,1.25],[1.35,1.9,0,1.15],[0,1.8,0,.95],[-.8,-9.6,1.24,1.2],[.8,-8.7,1.24,1.2],[0,-7.4,0,1.4],[1.0,-7.2,0,1.3],[-1.0,-7.3,0,1.3]].forEach(a=>s(...a));
    if(!buehne)[[-1.2,4,0,3.6],[.9,5,0,3.2],[-.6,7,0,3.5],[1.2,7.4,0,3.4],[-.9,10.4,0,3],[.8,11.2,0,2.8]].forEach(a=>p(...a))}
  const F=welk>.5?['#7d7a3a','#8a7038','#86602f']:['#4f8430','#5b8c33','#3f7430'],mk=(l,k)=>l.map(o=>o);const w=k=>welk?clamp(welk*(.75+.25*k)):0;
  const eig=o=>({...o});const opt={eltern:S,saat:saat+3};
  [0,1,2].forEach(k=>{if(PA[k].length)G.streu(b,B=>G.palme(B,{h:[3.6,3.3,3.9][k],l:[1.75,1.6,1.65][k],n:fern?11:16,fi:fern?13:22,bieg:[.35,-.25,.5][k],farbe:F[k],welk:w(k),kokos:k===1?4:0}),PA[k],{...opt,saat:saat+k});if(ST[k].length)G.streu(b,B=>G.strauch(B,{h:1.15,w:1.35,n:fern?60:[130,110,140][k],bl:[.20,.26,.17][k],farbe:['#4a7a2c','#3d6d2f','#6c9438'][k],welk:w(k+1)}),ST[k],{...opt,saat:saat+k+5})});
  if(BA.length)G.streu(b,B=>G.staude(B,{h:1.6,n:8,farbe:'#6a9a3a',welk:w(2)}),BA,{...opt,saat:saat+9});
  // Zweige außen über die Reling und am Mast
  if(gruen>1){const O=[];for(const sd of [-1,1])for(let q=-14;q<12.6;q+=.62){const i=n++;if(FREI&&sd===FREI[0]&&q>FREI[1]&&q<FREI[2])continue;if(sd>0&&q>LUECKE[0]-.3&&q<LUECKE[1]+.3)continue;if(sd>0&&buehne&&q>4.5&&q<5.75)continue;if(gruen===3&&z(i,10)<.35)continue;O.push({pos:[sd*(hb(q)+.02),(q>8.6?schanz(q)-.1:.45+.4*z(i,4)),q],rot:[(z(i,5)-.5)*.6,z(i,6)*.6+(sd>0?0:PI),-(1.7+.5*z(i,7))],s:1.5+.9*z(i,8)})}for(let i=0;i<13;i++){const a=i*2.4,y=5.2+i*.38;O.push({pos:[0,y,-1.24],rot:[cos(a)*.75,a,sin(a)*.75],s:2.1})}G.streu(b,B=>G.zweig(B,{l:.62,n:16,bl:.15,aeste:2,farbe:'#4d7d2e',welk:w(1),bi:.03}),O,{...opt,saat:saat+12})}
}
