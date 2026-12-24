import {T,V,kf,lerp,clamp,stufe,raus,rein,feder,zufall,rausch,malTex} from 'fakten3d';
import {netz,smin,smax,kugel,ellipsoid,kapsel,quader,faerben} from 'sdf';
// Farbcode im ganzen Film: Kleber = gold, Wasser = cyan, Säure = rot, ausgehärtet = milchig weiß
const GOLD='#ffb81f',CYAN='#27c4ff',ROT='#f0283c',HART='#fff3d6';
const vek=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]],norm=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

// ---------- Hand: Daumen und Zeigefinger als Zange. Ballen treffen sich bei (0,±spalt,0); Handrücken/Arm liegen bei +x, übrige Finger dahinter (-z).
const handCache=new Map();
function handGeo(spalt){if(handCache.has(spalt))return handCache.get(spalt).clone();const g=spalt;
  const F=[ // Gelenkpunkte Grundgelenk, Mittelgelenk, Endgelenk, Kuppe; Radien
    {p:[[1.12,.44+g*.5,-.02],[.5,.74+g,0],[.13,.45+g,0],[-.07,.145+g,0]],r:[.18,.15,.137,.122],n:[-.83,.55,0]},
    {p:[[1.14,.5,-.3],[.56,.99,-.33],[.14,.98,-.35],[-.17,.84,-.35]],r:[.18,.155,.14,.12],n:[-.41,.91,0]},
    {p:[[1.18,.46,-.58],[.68,1.04,-.62],[.26,1.13,-.65],[-.05,1.06,-.66]],r:[.175,.148,.133,.115],n:[-.22,.97,0]},
    {p:[[1.24,.36,-.84],[.86,.95,-.9],[.55,1.1,-.93],[.29,1.12,-.95]],r:[.155,.128,.115,.1],n:[.08,1,0]}];
  const D={p:[[1.2,-.5,-.12],[.68,-.52-g*.6,0],[.24,-.4-g,0],[-.07,-.16-g,0]],r:[.23,.17,.158,.136],n:[-.61,-.79,0]};
  const alle=[...F,D].map(f=>{const a=norm(vek(f.p[2],f.p[3]));let k=dot(f.n,a),n=norm(f.n.map((v,i)=>v-k*a[i]));return{...f,a,n}});
  const eins=(f,x,y,z)=>{const [A,B,C,E]=f.p,r=f.r;let d=smin(kapsel(x,y,z,A,B,r[0],r[1]),kapsel(x,y,z,B,C,r[1],r[2]),.05);d=smin(d,kapsel(x,y,z,C,E,r[2],r[3]),.04);
    if(d>.1)return[d,0];
    // Gelenkfalten: feine Kerben quer über beide Gelenke
    for(const [G,H,q] of [[B,C,.85],[C,E,.6]]){const a=norm(vek(G,H)),u=dot([x-G[0],y-G[1],z-G[2]],a);if(Math.abs(u)<.07)d+=.007*q*Math.max(0,1-Math.abs(u)/.07)*(.5+.5*Math.cos(u*165))}
    // Nagel: Platte auf der Rückseite des Endglieds
    const q=[x-E[0],y-E[1],z-E[2]],u=dot(q,f.a),h=dot(q,f.n),R=r[3];if(h<0)return[d,0];
    const m=Math.hypot(Math.max(0,Math.abs(u+.03)-.06),Math.max(0,Math.abs(q[2])-R*.38))-R*.36,k=stufe(.035,-.01,m)*clamp(h/(R*.5));if(k>0)d=lerp(d,smax(d,h-R*.95,.05),k)+.013*k*Math.exp(-(((m-.004)/.013)**2));const nn=stufe(.008,-.008,m)*stufe(R*.3,R*.5,h);return[d,nn]};
  const f=(x,y,z)=>{let d=quader(x,y,z,[1.46,.02,-.42],[.38,.52,.42],.24);d=smin(d,kapsel(x,y,z,[1.7,-.05,-.42],[3.0,-.32,-.5],.42,.4),.25);d=smin(d,ellipsoid(x,y,z,[1.25,-.42,-.2],[.42,.32,.3]),.15);
    let e=1e3;for(let i=0;i<5;i++)e=Math.min(e,eins(alle[i],x,y,z)[0]);return smin(d,e,.09)};
  const geo=netz(f,[[-.36,-.85,-1.6],[2.7,1.4+g,.36]],.013);
  const rosa=new T.Color('#f7c3b4'),haut=new T.Color('#eba27e'),warm=new T.Color('#df8069'),c=new T.Color(),c2=new T.Color(),sp=new T.Color('#fff2ea');
  faerben(geo,(x,y,z)=>{c.copy(haut);let nag=0;let w=.12*rausch(x*3,y*3,z*3)+.08;for(const q of alle){const [d,n]=eins(q,x,y,z);if(d>.03)continue;if(n>nag){nag=n;c2.copy(rosa).lerp(sp,.85*stufe(.03,.05,dot([x-q.p[3][0],y-q.p[3][1],z-q.p[3][2]],q.a)))}
      w+=.55*Math.max(0,1-Math.hypot(x-q.p[3][0],y-q.p[3][1],z-q.p[3][2])/.3);for(const k of [1,2])w+=.3*Math.max(0,1-Math.hypot(x-q.p[k][0],y-q.p[k][1],z-q.p[k][2])/.2)}return c.lerp(warm,clamp(w)).lerp(c2,nag)});
  handCache.set(spalt,geo);return geo.clone()}
const hautMat=b=>b.mat('#ffffff',{rau:.52,vertexColors:true,sheen:.5,sheenColor:new T.Color('#ff9d80'),sheenRoughness:.6});

// ---------- Tube: unten platt gefalzt, oben rund, lange Spitze, rote Schraubkappe
const RT=.3,rx=y=>lerp(.455,RT,stufe(0,.92,y)),rz=y=>lerp(.014,RT,Math.sin(clamp(y/.95)*Math.PI/2));
function mantel(t0,t1,k=0,y0=0,y1=1,n=64,m=36){const P=[],U=[],I=[];for(let j=0;j<=m;j++){const y=lerp(y0,y1,j/m);for(let i=0;i<=n;i++){const a=lerp(t0,t1,i/n);P.push((rx(y)+k)*Math.cos(a),y,Math.max(.006,rz(y)+k)*Math.sin(a));U.push(1-a/(2*Math.PI),y)}}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,c=a+n+1;I.push(a,c,a+1,a+1,c,c+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const etikett=()=>malTex('kleberEtikett',2048,1024,(g,w,h)=>{g.fillStyle='#dfe5ea';g.fillRect(0,0,w,h);g.fillStyle='#ffcf1a';g.fillRect(0,h*.1,w,h*.72);g.fillStyle='#e3262f';g.fillRect(0,h*.42,w,h*.25);g.fillStyle='#17243f';g.fillRect(0,h*.1,w,16);g.fillRect(0,h*.82-16,w,16);
  for(const x of [w*.25,w*.75]){g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 168px Montserrat';g.fillText('KLEBER',x,h*.55);g.fillStyle='#17243f';g.font='900 74px Montserrat';g.fillText('SEKUNDEN',x,h*.36);g.beginPath();g.moveTo(x,h*.13);g.bezierCurveTo(x+18,h*.19,x+48,h*.21,x+48,h*.25);g.arc(x,h*.25,48,0,Math.PI);g.bezierCurveTo(x-48,h*.21,x-18,h*.19,x,h*.13);g.fill()}});
const steinEtikett=()=>malTex('kleberStein',2048,1024,(g,w,h)=>{g.fillStyle='#b3aca0';g.fillRect(0,0,w,h);for(let i=0;i<7000;i++){const a=zufall(i,3);g.fillStyle=a>.5?`rgba(255,250,240,${zufall(i,4)*.2})`:`rgba(50,42,34,${zufall(i,4)*.22})`;g.beginPath();g.arc(zufall(i,1)*w,zufall(i,2)*h,1+a*7,0,7);g.fill()}
  g.fillStyle='#6f685e';g.fillRect(0,h*.1,w,12);g.fillRect(0,h*.82-12,w,12);g.fillRect(0,h*.42,w,8);g.fillRect(0,h*.67,w,8);g.textAlign='center';g.textBaseline='middle';for(const x of [w*.25,w*.75]){for(const [f,o] of [['#d8d2c6',5],['#5f584f',0]]){g.fillStyle=f;g.font='900 168px Montserrat';g.fillText('KLEBER',x+o,h*.55+o);g.font='900 74px Montserrat';g.fillText('SEKUNDEN',x+o*.6,h*.36+o*.6)}}});
// Faust um einen senkrechten Stiel (Achse y im Ursprung), Unterarm nach rechts oben
let faustG=null;function faustGeo(){if(faustG)return faustG;const f=(x,y,z)=>{let F=1e3;for(let k=0;k<4;k++){const h=(1.5-k)*.235,q=k===3?.9:1;let d=smin(kapsel(x,y,z,[.36,h,-.1],[.27,h,.17],.135*q,.128*q),kapsel(x,y,z,[.27,h,.17],[-.05,h-.01,.215],.128*q,.118*q),.03);d=smin(d,kapsel(x,y,z,[-.05,h-.01,.215],[-.2,h-.01,.06],.118*q,.102*q),.03);F=smin(F,d,.022)}
    let d=smin(F,quader(x,y,z,[.28,0,-.17],[.19,.46,.17],.14),.06);d=smin(d,kapsel(x,y,z,[.4,-.02,-.2],[2.6,1.0,-.45],.27,.36),.2);const D=smin(kapsel(x,y,z,[.26,.42,-.1],[.08,.52,.2],.15,.13),kapsel(x,y,z,[.08,.52,.2],[-.2,.44,.3],.13,.105),.04);return smin(d,D,.03)};
  const g=netz(f,[[-.38,-.62,-.75],[1.5,.95,.5]],.017),a=new T.Color('#eba27e'),w=new T.Color('#df8069'),c=new T.Color();faerben(g,(x,y,z)=>c.copy(a).lerp(w,clamp(.1+.5*Math.exp(-((x-.27)**2+(z-.17)**2)*30)+.4*Math.exp(-((x+.15)**2)*40)*(z>0?1:0)+.1*rausch(x*3,y*3,z*3))));return faustG=g}
function kappe(b,eltern){const g=new T.Group(),m=b.mat('#e3262f',{rau:.35,lack:.6});b.dreh([[.135,0],[.155,0],[.15,.16],[.125,.2],[.078,.63],[.06,.655],[.0,.66]],m,null,null,{eltern:g});for(let i=0;i<20;i++){const a=i/20*2*Math.PI;b.quader(.018,.16,.02,m,[Math.cos(a)*.152,.085,Math.sin(a)*.152],[0,-a,0],{r:.006,eltern:g})}(eltern||b.s).add(g);return g}
function tube(b,{schnitt=false,mitKappe=true,eltern}={}){const g=new T.Group(),et=new T.MeshPhysicalMaterial({map:etikett(),roughness:.32,metalness:.15,clearcoat:.6,clearcoatRoughness:.2,side:T.DoubleSide}),alu=b.mat('#e4e9ee',{metall:.45,rau:.3,side:T.DoubleSide}),pl=b.mat('#f7f7f2',{rau:.4,lack:.4});
  const vorn=b.netz(mantel(0,Math.PI),et,null,null,g),hinten=b.netz(mantel(Math.PI,2*Math.PI),schnitt?alu:et,null,null,g);
  b.quader(.93,.1,.04,alu,[0,-.03,0],null,{r:.015,eltern:g});b.quader(.93,.012,.05,b.mat('#b9c0c8',{rau:.4}),[0,-.01,0],null,{r:.004,eltern:g});
  b.dreh([[RT,.998],[RT+.006,1.01],[RT-.01,1.03],[.13,1.09],[.115,1.1],[.115,1.2],[.0,1.2]],alu,null,null,{eltern:g});for(let i=0;i<3;i++)b.netz(new T.TorusGeometry(.117,.009,8,40),alu,[0,1.115+i*.028,0],[Math.PI/2,0,0],g);
  b.dreh([[.1,1.18],[.1,1.22],[.075,1.27],[.028,1.69],[.018,1.7],[.012,1.69],[.0,1.6]],pl,null,null,{eltern:g});
  let k=null;if(mitKappe){k=kappe(b,g);k.position.y=1.1}(eltern||b.s).add(g);return{g,vorn,hinten,k}}
// Flüssigkeit im aufgeschnittenen Tubenkörper; setze(höhe,neigung,t)
function fuellung(b,g){const n=36,m=26,N=(n+1)*(m+1),P=new Float32Array(N*2*3),I=[];for(let q=0;q<2;q++)for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=q*N+j*(n+1)+i,c=a+n+1;I.push(a,a+1,c,a+1,c+1,c)}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(P,3));ge.setIndex(I);const me=b.netz(ge,b.mat(GOLD,{rau:.12,lack:1,emissive:'#c26a00',emissiveIntensity:.28,side:T.DoubleSide}),null,null,g);me.castShadow=false;me.frustumCulled=false;
  me.setze=(L,s,t)=>{const top=x=>L+s*x+.012*Math.sin(x*14+t*8);let q=0;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const e=i/n*2-1,y0=.04+(L-.04)*j/m,x=e*(rx(y0)-.034),y=.04+(top(x)-.04)*j/m;P[q++]=e*(rx(y)-.034);P[q++]=y;P[q++]=-.004}
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const e=i/n*2-1,x=e*(rx(L)-.034);P[q++]=x;P[q++]=top(x)-.004;P[q++]=-.004-j/m*(rz(L)-.03)*Math.sqrt(1-e*e)}ge.attributes.position.needsUpdate=true;ge.computeVertexNormals()};return me}
function schnittkante(b,g){const a=[],i=[];for(let k=0;k<=30;k++){const y=k/30;a.push([rx(y)+.004,y]);i.push([rx(y)-.034,.03+y*.955])}const p=[...a,...a.map(([x,y])=>[-x,y]).reverse()],l=[...i,...i.map(([x,y])=>[-x,y]).reverse()].reverse();return b.form(p,.012,b.mat('#ffffff',{rau:.35,emissive:'#aebccb',emissiveIntensity:.25}),[0,0,-.006],null,{fase:0,loecher:[l],eltern:g})}
function block(b,pos){const h=b.stoff('holz',{farbe:'#ffd9a8',wdh:[1,.5]});for(const z of [-.17,.17])b.quader(1.24,.3,.27,h,[pos[0],pos[1]+.15,pos[2]+z],null,{r:.03});for(const x of [-.55,.55])b.quader(.14,.3,.1,h,[pos[0]+x,pos[1]+.15,pos[2]],null,{r:.01})}

// ---------- Umgebung Werkbank
function werkbank(b,{w='#3fa7a0',z=-3.2,weite=2.6,ziel=[0,.7,0],sonne=[2.4,5,4]}={}){b.hintergrund(w);b.licht({sonne,weite,ziel,umgebung:.62});b.quader(14,.3,7,b.stoff('dielen',{wdh:[3,2],farbe:'#ffdcae'}),[0,-.15,0],null,{r:.03});b.quader(16,9,.2,b.mat(w,{rau:.95}),[0,3,z-.6]).receiveShadow=false;
  const br=b.stoff('holz',{wdh:[3,.3],farbe:'#ffe0b8'});b.quader(9,.12,.7,br,[0,2.5,z-.2]);const f=['#f4574a','#ffd34d','#f7f3e8','#4b7be0','#8fd16a','#f59a3c'];
  for(let i=0;i<9;i++){const x=(i-4)*.82,h=.5+zufall(i,2)*.4;if(i%3===1)b.quader(.5,h,.4,b.mat(f[i%6]),[x,2.56+h/2,z-.2],null,{r:.04});else{b.zylinder(.25,h,b.mat(f[i%6],{rau:.3,lack:.6}),[x,2.56+h/2,z-.2]);b.zylinder(.27,.1,b.mat('#f7f3e8'),[x,2.6+h,z-.2])}}
  for(let i=0;i<5;i++){const x=(i-2)*1.15;b.zylinder(.3,.62,b.mat(f[(i+3)%6],{rau:.35,lack:.5}),[x,.31,z+.35]);for(let k=0;k<3;k++)b.zylinder(.035,.8,b.mat(f[(i+k)%6]),[x+(k-1)*.14,.85,z+.35],[.1*(k-1),0,.14*(1-k)])}}
function tasse(b,farbe,eltern,henkel=true){const g=new T.Group(),m=b.mat(farbe,{rau:.25,lack:.8,side:T.DoubleSide}),l=[];l.push(b.dreh([[0,.02],[.3,.0],[.34,.03],[.36,.3],[.37,.78],[.355,.8],[.335,.78],[.32,.3],[.28,.08],[0,.07]],m,null,null,{eltern:g}));if(henkel)l.push(b.rohr([[.34,.64,0],[.5,.67,0],[.62,.52,0],[.58,.3,0],[.45,.19,0],[.335,.2,0]],.05,m,{eltern:g}));(eltern||b.s).add(g);g.teile=l;return g}
const tropfenGeo=(r=1)=>{const p=[];for(let i=0;i<=30;i++){const a=i/30*Math.PI,y=-Math.cos(a),k=Math.sin(a)*(y>0?Math.pow(1-y*.5,1.0)*(1-.35*y*y):1);p.push(new T.Vector2(Math.max(0,k)*r,(y>0?y*1.65:y)*r))}return new T.LatheGeometry(p,40)};
const wasserMat=b=>b.mat(CYAN,{rau:.06,lack:1,emissive:'#0a7fd0',emissiveIntensity:.4,transparent:true,opacity:.9});
const kleberMat=b=>b.mat(GOLD,{rau:.08,lack:1,emissive:'#c46c00',emissiveIntensity:.25});
// Kreuz und Haken als feste Zeichen
function zeichen(b,ja,gr=.5){const g=new T.Group(),q=(f,d,z)=>{const m=b.leucht(f);if(ja){const a=[[-.42,.02],[-.12,-.3],[.46,.4]];for(let i=0;i<2;i++){const [p,r]=[a[i],a[i+1]],l=Math.hypot(r[0]-p[0],r[1]-p[1]);b.quader(l+d,d,.05,m,[(p[0]+r[0])/2,(p[1]+r[1])/2,z],[0,0,Math.atan2(r[1]-p[1],r[0]-p[0])],{r:.02,eltern:g})}}else for(const s of [-1,1])b.quader(1.1+d*.4,d,.05,m,[0,0,z],[0,0,s*.785],{r:.02,eltern:g})};q('#ffffff',.33,0);q(ja?'#1fc85a':'#f0202f',.21,.04);g.traverse(o=>o.castShadow=false);const h=new T.Group();h.add(g);g.scale.setScalar(gr);b.add(h);return h}

// ---------- Molekül-Baustein: links Haken nach unten, rechts Haken nach oben; rasten ineinander ein (Raster 1.5)
const PITCH=1.5;
let bausteinG=null;function bausteinGeo(){if(bausteinG)return bausteinG;const s=new T.Shape(),h=.36,q=[[-.5,h],[-.5,h],[.5,h],[.5,-.02],[.68,-.02],[.68,.26],[.84,.26],[.84,-.2],[.5,-.2],[.5,-h],[-.5,-h],[-.5,.02],[-.68,.02],[-.68,-.26],[-.84,-.26],[-.84,.2],[-.5,.2]];
  // Körperecken gerundet
  s.moveTo(-.34,h);s.lineTo(.34,h);s.quadraticCurveTo(.5,h,.5,h-.14);for(const p of q.slice(3,9))s.lineTo(...p);s.lineTo(.5,-h+.14);s.quadraticCurveTo(.5,-h,.34,-h);s.lineTo(-.34,-h);s.quadraticCurveTo(-.5,-h,-.5,-h+.14);for(const p of q.slice(11))s.lineTo(...p);s.lineTo(-.5,h-.14);s.quadraticCurveTo(-.5,h,-.34,h);
  const g=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.025,bevelThickness:.035,bevelSegments:3,curveSegments:10});g.translate(0,0,-.15);return bausteinG=g}
const bstMat=b=>b.mat('#ffbe26',{rau:.3,lack:.7,emissive:'#a85a00',emissiveIntensity:.18});
function mikrowelt(b,f='#6a45b8'){b.hintergrund(f);b.licht({sonne:[2,4,7],weite:5,ziel:[0,0,0],umgebung:.75});const m=b.netz(new T.PlaneGeometry(60,60),b.mat(f,{rau:1}),[0,0,-4.5]);m.castShadow=false;
  return b.viele(60,new T.SphereGeometry(1,12,8),b.mat('#8d6bdb',{rau:.8}),(i,t)=>({p:[(zufall(i)-.5)*13,((zufall(i,2)*14+t*(.15+zufall(i,3)*.3))%14)-7,-3.6-zufall(i,4)*.6],s:.05+zufall(i,5)*.16}),{schatten:false})}
function saeure(b){const g=new T.Group();b.kugel(.36,b.mat(ROT,{rau:.25,lack:.9,emissive:'#7a0010',emissiveIntensity:.3}),[0,0,0],g);b.quader(.44,.13,.1,b.leucht('#ffffff'),[0,0,.33],null,{r:.04,eltern:g});b.add(g);return g}

// ---------- Fingerkuppe groß mit Leisten
const kuppeF=(x,y,z)=>{let d=smin(kapsel(x,y,z,[0,-2.4,-.1],[0,-.75,-.04],.56,.54),ellipsoid(x,y,z,[0,-.1,0],[.52,.72,.47]),.3);
  if(d<.12&&z>-.12){const r=Math.hypot(x*1.12+.02*Math.sin(y*6),(y-.02)*(y>0?1:.72)),k=clamp((z+.05)/.22)*clamp((y+1.0)/.2);d-=.016*k*Math.sin(r*78)}
  const u=(y+1.02);if(z>0)d+=.03*Math.exp(-(((u+.06*x*x)*26)**2))+.022*Math.exp(-(((u+.11-.05*x*x)*30)**2));return d};
let kuppeG=null;function kuppeGeo(){if(kuppeG)return kuppeG;const g=netz(kuppeF,[[-.68,-2.1,-.7],[.68,.72,.66]],.0135);const h=new T.Color('#efaa88'),r=new T.Color('#e07f68'),c=new T.Color();
  faerben(g,(x,y,z)=>c.copy(h).lerp(r,clamp(.25+.55*stufe(-1,.4,y)+.2*rausch(x*3,y*3,z*3))-(z>-.05&&y>-1?.16*Math.sin(Math.hypot(x*1.12+.02*Math.sin(y*6),(y-.02)*(y>0?1:.72))*78):0)));return kuppeG=g}

// ---------- Wasserfilm-Hülle: cyan Randlicht, von links nach rechts aufgezogen
const filmMat=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{x:{value:-9},t:{value:0}},vertexShader:'varying vec3 n,v,w;void main(){vec4 q=modelMatrix*vec4(position+normal*.016,1.);w=q.xyz;q=viewMatrix*q;v=-q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
  fragmentShader:'uniform float x,t;varying vec3 n,v,w;void main(){if(w.x+.15*w.y>x)discard;float f=1.-abs(dot(normalize(n),normalize(v)));float k=smoothstep(.22,0.,x-w.x-.15*w.y);float s=pow(.5+.5*sin(w.x*5.+w.y*9.+t*3.5),10.);float a=clamp(.26+.75*pow(f,1.6)+k*.8+s*.22,0.,.95);gl_FragColor=vec4(mix(vec3(.02,.42,1.),vec3(.75,.97,1.),clamp(k+s*.5,0.,1.)),a);\n#include <colorspace_fragment>\n}'});

// ---------- Oberflächen-Querschnitt
const relief=(x,z)=>.1*rausch(x*2.1+3,1.3,z*1.7)+.05*rausch(x*5+1,4.1,z*4)+.018*rausch(x*13,2,z*12);
function schicht(b,unten,oben,mat,{B=2.6,T0=-1.6,T1=.9,n=150,m=60}={}){const P=[],I=[];const add=(f)=>{const o=P.length/3;return o};
  const gitter=(a,c,f)=>{const o=P.length/3;for(let j=0;j<=c;j++)for(let i=0;i<=a;i++)P.push(...f(i/a,j/c));for(let j=0;j<c;j++)for(let i=0;i<a;i++){const p=o+j*(a+1)+i,q=p+a+1;I.push(p,p+1,q,p+1,q+1,q)}};
  gitter(n,m,(u,v)=>{const x=(u*2-1)*B,z=lerp(T1,T0,v);return[x,oben(x,z),z]});gitter(n,6,(u,v)=>{const x=(u*2-1)*B;return[x,lerp(unten(x,T1),oben(x,T1),v),T1]});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap((v,i)=>i%3===0?[v*.4,P[i+1]*.4+P[i+2]*.4]:[]),2));g.setIndex(I);g.computeVertexNormals();return b.netz(g,mat)}
// Klebertropfen als Kuppel, härtet sichtbar aus: setze(breite,höhe,front 0..1,t); modus 'mitte' (vom Einschlag nach außen) oder 'unten'
function kuppel(b,modus){const n=72,m=34,g=new T.SphereGeometry(1,n,m,0,2*Math.PI,0,Math.PI/2),p0=g.attributes.position.array.slice();g.setAttribute('color',new T.BufferAttribute(new Float32Array(p0.length),3));const mat=b.mat('#ffffff',{rau:.1,lack:1,vertexColors:true,emissive:'#b86200',emissiveIntensity:.16});const me=b.netz(g,mat);const a=new T.Color(GOLD),h=new T.Color(HART),c=new T.Color(),w=new T.Color(CYAN);
  me.setze=(R,H,f,t)=>{const P=g.attributes.position.array,C=g.attributes.color.array;for(let i=0;i<P.length;i+=3){const x=p0[i],y=p0[i+1],z=p0[i+2],r=Math.hypot(x,z),q=modus==='mitte'?r:y;const k=1-stufe(f*1.35-.22,f*1.35,q),kante=Math.max(0,1-Math.abs(q-(f*1.35-.12))/.12)*(f>0&&f<1?1:0);
      const fl=(1-k)*.02*Math.sin(r*13-t*11)*(1-f),kr=k*.035*(Math.round(rausch(x*5,y*4+7,z*5)*3)/2);P[i]=x*R*(1+kr);P[i+2]=z*R*(1+kr);P[i+1]=Math.max(0,Math.pow(y,.85)*H*(1+kr*1.5)+fl*y);c.copy(a).lerp(h,k).lerp(w,kante*.75);C[i]=c.r;C[i+1]=c.g;C[i+2]=c.b}
    g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals();mat.roughness=lerp(.1,.45,f);mat.clearcoat=1-.7*f;mat.emissiveIntensity=.16*(1-f)};return me}

export default{
 stimmung:'neugier',
 szenen:[
  {name:'Hook Finger kleben',ab:{satz:0},bau(b){werkbank(b,{w:'#2f9fb0',ziel:[.3,1.5,0],weite:2.4,sonne:[-2,4,5]});
    const g=new T.Group();b.add(g);const geo=handGeo(.03),p0=geo.attributes.position.array.slice(),c0=geo.attributes.color.array.slice(),mat=hautMat(b);b.netz(geo,mat,null,null,g).frustumCulled=false;
    const CX=-.05,zug=(x,y,z,s)=>{const w=1-stufe(.1,1.15,x),q=Math.max(0,Math.hypot(x-CX,z*1.05,Math.max(0,Math.abs(y)-.05)*1.1)-.045);return(y>0?1:-1)*s*w*(1-Math.exp(-q*q/.019))};
    const kG=new T.LatheGeometry([[.0,-.15],[.142,-.15],[.146,-.135],[.128,-.09],[.1,-.045],[.088,0],[.1,.045],[.128,.09],[.146,.135],[.142,.15],[0,.15]].map(p=>new T.Vector2(...p)),64),kp=kG.attributes.position;
    for(let i=0;i<kp.count;i++){const x=kp.getX(i),y=kp.getY(i),z=kp.getZ(i),a=Math.atan2(z,x),q=Math.abs(y)/.15,f=1+.05*Math.sin(a*3+y*9)*q+.05*Math.sin(a*7+(y>0?2:0))*q-.05*q+.04*Math.sin(a*5);kp.setXYZ(i,x*f,y*(1+q*(.22*Math.sin(a*4+(y>0?1:3))+.14*Math.sin(a*9))),z*f)}kG.computeVertexNormals();
    const kl=b.netz(kG,b.mat(GOLD,{rau:.06,lack:1,emissive:'#c46c00',emissiveIntensity:.25,transparent:true,opacity:.9}),[CX,0,0],null,g);
    // Fäden: hängen exakt an Hautpunkten beider Fingerkuppen
    const such=(x,z,s)=>{let n=0,e=9;for(let i=0;i<p0.length;i+=3){const d=(p0[i]-x)**2+(p0[i+2]-z)**2+.12*Math.abs(p0[i+1]);if(p0[i+1]*s>0&&d<e){e=d;n=i}}return n};
    const fm=kleberMat(b),fG=new T.LatheGeometry([[2.6,-.5],[1.5,-.42],[1,-.25],[.75,0],[1,.25],[1.5,.42],[2.6,.5]].map(p=>new T.Vector2(...p)),10),fa=Array.from({length:7},(_,i)=>{const a=[.35,.9,1.7,2.5,-.2,3.0,1.25][i],R=.16+.05*zufall(i);const x=CX+Math.cos(a)*R,z=Math.sin(a)*R;return{o:such(x,z,1),u:such(x,z,-1),m:b.netz(fG,fm,null,null,g),d:.004+.004*zufall(i,3)}}),A=V(),B=V(),Y=V(0,1,0);
    const tu=tube(b,{mitKappe:false});tu.g.scale.setScalar(.95);tu.g.position.set(-1.15,.27,-1.5);tu.g.rotation.set(0,.35,-Math.PI/2+.05);const ta=tasse(b,'#f4574a');ta.position.set(1.25,0,-1.7);
    return(t)=>{const ruck=Math.max(Math.exp(-(((t-.12)/.3)**2)),Math.exp(-(((t-1.0)/.28)**2)),1.1*Math.exp(-(((t-1.75)/.32)**2)),1.15*Math.exp(-(((t-2.6)/.35)**2))),s=.06+.17*ruck+.006*Math.sin(t*38)*ruck;
      const P=geo.attributes.position.array,C=geo.attributes.color.array;for(let i=0;i<P.length;i+=3){const x=p0[i],y=p0[i+1],z=p0[i+2];if(x<1.2){P[i+1]=y+zug(x,y,z,s);const q=Math.exp(-(x*x+y*y+z*z)/.045)*clamp(s*4);C[i]=lerp(c0[i],1,q*.75);C[i+1]=lerp(c0[i+1],.72,q*.75);C[i+2]=lerp(c0[i+2],.55,q*.75)}}geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;geo.computeVertexNormals();
      const e=1-s*1.1;kl.scale.set(e,1+s*.5,e);for(const f of fa){A.fromArray(P,f.o);B.fromArray(P,f.u);f.m.position.copy(A).add(B).multiplyScalar(.5);const l=A.distanceTo(B);f.m.quaternion.setFromUnitVectors(Y,A.sub(B).normalize());f.m.scale.set(f.d*(1-s),l+.01,f.d*(1-s))}
      g.position.set(-.12+.02*Math.sin(t*3),1.52+.03*Math.sin(t*5)+.02*ruck*Math.sin(t*31),0);g.rotation.set(.12,.38+.06*Math.sin(t*2.2),.05*Math.sin(t*4));b.kamera(kf(t,[[0,[-.45,1.75,2.7]],[2.96,[-.3,1.7,3.5]]]),kf(t,[[0,[-.0,1.36,0]],[2.96,[.1,1.28,0]]]),36,{t,schuettel:.006*ruck})}}},

  {name:'Tube innen flüssig',ab:{satz:1},bau(b){b.studio('#2f86c9');b.licht({sonne:[2.2,5,5],weite:2,ziel:[0,1,0],umgebung:.7});const w=new T.Group();b.add(w);const tu=tube(b,{schnitt:true,eltern:w}),R=.62;tu.g.position.y=.12;const f=fuellung(b,tu.g);schnittkante(b,tu.g);
    b.netz(new T.SphereGeometry(R,48,24,0,7,Math.PI/2,Math.PI/2),b.mat('#ff6b4a',{rau:.35,lack:.6}),null,null,w);b.zylinder(R*.96,.03,b.mat('#ffe3c4'),[0,.004,0],null,{eltern:w});
    const bl=b.viele(9,new T.SphereGeometry(1,14,10),b.mat('#fff0b8',{rau:.1,lack:1}),()=>null,{schatten:false});tu.g.add(bl);const fr=b.schrift('?',{hoehe:.62,farbe:'#ffd21f',pos:[.62,2.3,.5],immerVorn:true}),tw=b.zeit(2);
    return(t)=>{const a=.2*Math.sin(t*3.6+.3);w.position.set(-R*a,R,0);w.rotation.z=a;f.setze(.74,-Math.tan(a)*1.25+.12*Math.sin(t*7.2),t);const o=stufe(.3,.85,t);tu.vorn.position.set(o*1.9,o*.15,o*1.0);tu.vorn.rotation.y=o*.9;tu.vorn.visible=o<.99;
      const o2=new T.Object3D();for(let i=0;i<9;i++){const u=(t*.45+zufall(i))%1;o2.position.set((zufall(i,2)-.5)*.4,.1+u*.56,.004);o2.scale.setScalar((.012+zufall(i,3)*.016)*Math.min(1,(1-u)*8));o2.updateMatrix();bl.setMatrixAt(i,o2.matrix)}bl.instanceMatrix.needsUpdate=true;
      const q=clamp((t-tw)/.35);fr.visible=q>0;fr.scale.setScalar(feder(q));const z=stufe(tw-.05,tw+.2,t);b.kamera([lerp(.5,.1,t/2.7),1.9,lerp(6.6,5.9,stufe(0,1.4,t))-z*.25],[z*.12,1.12,0],34,{t});fr.quaternion.copy(b.cam.quaternion)}}},

  {name:'Föhn nein, Wasser ja',ab:{satz:3},bau(b){werkbank(b,{w:'#f08a5b',ziel:[0,.6,0],weite:2.4});b.dreh([[0,.02],[.55,.0],[.62,.03],[1.02,.12],[1.05,.14],[1.0,.15],[.6,.075],[0,.07]],b.mat('#2e6fd6',{rau:.2,lack:1}));
    const k=kuppel(b,'mitte');k.position.y=.07;const fo=new T.Group();b.add(fo);const pk=b.mat('#e83e8c',{rau:.3,lack:.7}),gr=b.mat('#3a4256',{rau:.5}),we=b.mat('#fff4ea',{rau:.4,lack:.4});
    b.dreh([[0,-.62],[.2,-.6],[.3,-.5],[.335,-.3],[.33,-.05],[.26,.25],[.225,.42]],pk,null,[0,0,-Math.PI/2],{eltern:fo});b.dreh([[.235,.38],[.245,.42],[.2,.72],[.18,.72],[.2,.45]],gr,null,[0,0,-Math.PI/2],{eltern:fo});for(let i=0;i<4;i++)b.quader(.02,.34-Math.abs(i-1.5)*.05,.025,gr,[-.615,0,(i-1.5)*.08],null,{r:.005,eltern:fo});b.netz(new T.TorusGeometry(.334,.02,10,48),we,[-.2,0,0],[0,Math.PI/2,0],fo);
    b.rohr([[-.12,-.2,0],[-.14,-.55,0],[-.2,-.98,0]],.115,pk,{eltern:fo});b.quader(.06,.2,.06,we,[-.03,-.48,0],[0,0,-.08],{eltern:fo});fo.rotation.z=-.85;fo.position.set(-.86,1.5,0);fo.scale.setScalar(.85);
    const st=new T.Group();b.add(st);b.zylinder(.05,1.0,we,[-1.6,.5,0],null,{eltern:st});b.zylinder(.3,.07,we,[-1.6,.035,0],null,{eltern:st});b.kugel(.14,we,[-1.6,.99,0],st);
    const dir=V(Math.cos(-.85),Math.sin(-.85),0),qu=V(-dir.y,dir.x,0),luft=b.viele(34,new T.CapsuleGeometry(.014,.2,4,8),b.mat('#fff2d8',{emissive:'#ff7a1a',emissiveIntensity:.75,rau:.9}),(i,t)=>{if(t>1.42)return null;const u=(t*1.9+zufall(i))%1,q=(zufall(i,2)-.5)*(.28+u*.5),l=.64+u*.95,p=V(-.86,1.5,(zufall(i,3)-.5)*(.3+u*.4)).addScaledVector(dir,l).addScaledVector(qu,q+.03*Math.sin(u*14+i));if(p.y<.25)return null;return{p:[p.x,p.y,p.z],r:[0,0,-.85-Math.PI/2],s:Math.sin(u*Math.PI)}},{schatten:false});
    const x=zeichen(b,false,.62),ja=zeichen(b,true,.42),tn=b.zeit(3,'nicht'),t2=b.zeit(4)-.06,tf=b.zeit(4,'Feuchtigkeit');x.position.set(.06,1.78,.45);ja.position.set(.22,1.0,.3);
    const pi=new T.Group();b.add(pi);b.dreh([[.0,0],[.035,0],[.045,.02],[.05,.35],[.14,.5],[.14,1.3],[.0,1.3]],b.mat('#d8f3ff',{rau:.05,lack:1,transparent:true,opacity:.55}),null,null,{eltern:pi});b.dreh([[0,.5],[.115,.52],[.115,1.15],[0,1.15]],wasserMat(b),null,null,{eltern:pi});b.dreh([[.16,1.26],[.18,1.3],[.17,1.4],[.2,1.6],[.17,1.85],[0,1.95]],b.mat('#e3262f',{rau:.4,lack:.4}),null,null,{eltern:pi});pi.position.set(0,1.42,0);
    const tr=b.netz(tropfenGeo(.17),wasserMat(b)),sp=b.viele(16,new T.SphereGeometry(1,12,8),wasserMat(b),(i,t)=>{const q=t-tf;if(q<0||q>.55)return null;const a=i/16*6.283+zufall(i),v=.7+zufall(i,2)*.7;return{p:[Math.cos(a)*(.1+v*q),.36+(1.5+zufall(i,3))*q-4.6*q*q,Math.sin(a)*v*q],s:.02+zufall(i,4)*.025}});
    return(t)=>{const B=t>=t2;for(const o of [fo,st])o.visible=!B;pi.visible=B;luft.setze(t);const f=stufe(tf+.02,tf+.85,t);const wob=B?0:.05*Math.sin(t*16);k.setze(.56*(1+wob*.5),.27*(1-wob),f,t);
      const q=clamp((t-tn)/.3);x.visible=!B&&q>0;x.scale.setScalar(feder(q));fo.position.y=1.5+.006*Math.sin(t*60);
      const w=clamp((t-t2)/(tf-.3-t2)),fa=Math.max(0,t-(tf-.3)),y=1.42-.17*.95-(fa/.3)**2*.93;tr.visible=B&&t<tf;tr.scale.setScalar(lerp(.35,1,raus(w)));tr.position.set(0,fa>0?y:1.42-.95*.17*lerp(.35,1,raus(w))-.05*w,0);sp.setze(t);
      const j=clamp((t-tf-.45)/.35);ja.visible=j>0;ja.scale.setScalar(feder(j));
      if(!B)b.kamera([lerp(-.2,-.5,t/1.4),1.6,lerp(6.3,5.8,t/1.4)],[-.46,.52,0],35,{t});else{const v=t-t2;b.kamera([lerp(.5,.15,v/2),lerp(1.25,1.55,v/2),lerp(3.9,3.4,v/2)],[0,.45,0],37,{t,schuettel:.014*Math.exp(-Math.max(0,t-tf)*8)*(t>tf)})}}}},

  {name:'Lose Moleküle',ab:{satz:5},bau(b){const st=mikrowelt(b,'#6a45b8');const alu=b.mat('#e9eef3',{rau:.3,metall:.3}),in_=b.mat('#ffcf1a',{rau:.4});for(const s of [-1,1]){b.quader(.5,12,1.6,alu,[s*1.78,0,-.6],null,{r:.06});b.quader(.1,12,1.62,in_,[s*2.06,0,-.6],null,{r:.02})}
    const N=18,ort=(i,t)=>{const c=i%3,r=Math.floor(i/3);return{p:[(c-1)*.92+.12*Math.sin(t*1.7+i*2.1),2.75-r*.98+(c%2)*.42+.13*Math.sin(t*1.5+i*1.3),-.5+(zufall(i,3)-.5)*.7+(i%2)*.35],r:[.35*Math.sin(t*.9+i),.45*Math.sin(t*.8+i*2),zufall(i,6)*6.28+t*(.55+zufall(i,7)*.5)*(i%2?1:-1)],s:.43}};
    const m=b.viele(N,bausteinGeo(),bstMat(b),(i,t)=>i===7?null:ort(i,t)),w=new T.Group();b.add(w);const tr=b.netz(tropfenGeo(.27),wasserMat(b),[0,-.05,0],null,w),ring=b.netz(new T.TorusGeometry(.5,.035,12,60),b.leucht('#ffffff'),[0,.03,.2],null,w);ring.castShadow=false;const tk=b.zeit(5,'kaum');
    return(t)=>{st.setze(t);m.setze(t);const o=ort(7,t).p;w.position.set(o[0],o[1],.45);tr.rotation.z=.25*Math.sin(t*3);const q=clamp((t-tk)/.35);ring.visible=q>0;ring.scale.setScalar(feder(q)*(1+.06*Math.sin(t*9)));const z=stufe(tk-.2,tk+.7,t);b.kamera([lerp(.5,-.1,t/3),lerp(.2,.3,z),lerp(8.6,7.0,z)],[0,lerp(-.3,.1,z),0],36,{t})}}},

  {name:'Säure bremst',ab:{satz:5,wort:'und'},bau(b){const st=mikrowelt(b,'#6a45b8'),m=[0,1].map(()=>b.netz(bausteinGeo(),bstMat(b))),hin=b.viele(6,bausteinGeo(),bstMat(b),(i,t)=>({p:[(i%2?1:-1)*(1.5+zufall(i)*.6),2.6-Math.floor(i/2)*2.4+.1*Math.sin(t*2+i),-2.4],r:[.3,.4*Math.sin(t+i),i+t*.5],s:.6}));
    const s=[0,1,2].map(()=>saeure(b)),tr=b.netz(tropfenGeo(.4),wasserMat(b)),ts=b.zeit(5,'Säure'),tb=b.zeit(5,'bremst'),txt=b.schrift('SÄURE',{hoehe:.42,farbe:'#ff5a68',pos:[.35,2.15,.6],immerVorn:true});
    const blitz=b.viele(14,new T.SphereGeometry(1,10,8),b.leucht('#ffffff'),(i,t)=>{for(const th of [ts+.1,tb+.05]){const q=t-th;if(q>0&&q<.35){const a=i/14*6.283;return{p:[1.02+Math.cos(a)*(.25+q*2.4),.62+Math.sin(a)*(.25+q*2.4),.5],s:.05*(1-q/.35)}}}return null},{schatten:false});
    return(t)=>{st.setze(t);hin.setze(t);m[0].position.set(-.72,.62+.05*Math.sin(t*3),0);m[0].rotation.set(0,.25,.14*Math.sin(t*2.2));m[0].scale.setScalar(.92);m[1].position.set(-.55,-.72+.05*Math.sin(t*2.6+1),0);m[1].rotation.set(0,-.2,.5+.14*Math.sin(t*2));m[1].scale.setScalar(.92);
      const t1=ts+.1,x=kf(t,[[0,2.7],[t1-.02,1.42],[t1+.32,1.75],[tb+.05,1.42],[tb+.6,1.95]],u=>u);tr.position.set(x,.55+.04*Math.sin(t*7),.1);tr.rotation.z=.5+.25*Math.sin(t*9);const e=raus(clamp((t-.15)/.45)),st2=.1*(Math.exp(-Math.max(0,t-t1)*9)*(t>t1)+Math.exp(-Math.max(0,t-tb-.05)*9)*(t>tb+.05));
      s[0].position.set(lerp(.6,.66,e)-st2,lerp(3.6,.62,e),.12);s[1].position.set(.62+.05*Math.sin(t*3),lerp(-3.6,-.42,raus(clamp((t-.3)/.5))),.1);s[2].position.set(-1.35,lerp(4,1.55,raus(clamp((t-.45)/.5)))+.05*Math.sin(t*3),.1);s.forEach((g,i)=>g.rotation.z=.12*Math.sin(t*4+i*2));blitz.setze(t);
      const q=clamp((t-ts+.05)/.3);txt.visible=q>0;txt.scale.setScalar(feder(q));b.kamera([lerp(.8,.1,t/2.2),.3,lerp(11.4,10.2,t/2.2)],[.28,-.35,0],36,{t,schuettel:st2*.2});txt.quaternion.copy(b.cam.quaternion)}}},

  {name:'Tropfen auf Wasserfilm',ab:{satz:6},bau(b){b.studio('#f2a03d').position.y=-4;b.licht({sonne:[-2.5,5,4.5],weite:2.6,ziel:[0,.6,0],umgebung:.7});const y0=.75,film=(x,z)=>y0+Math.max(relief(x,z)*.2+.075,relief(x,z)+.03);
    schicht(b,()=>-4,(x,z)=>y0+relief(x,z),b.stoff('beton',{farbe:'#8d97a8',wdh:[1.5,1.5],side:T.DoubleSide}));const w=schicht(b,(x,z)=>y0+relief(x,z),film,b.mat(CYAN,{rau:.05,lack:1,emissive:'#0a86e0',emissiveIntensity:.45,transparent:true,opacity:.86,side:T.DoubleSide}));w.position.z=.004;
    const tu=tube(b,{mitKappe:false});tu.g.scale.setScalar(1.15);const spitze=V(-.16,2.05,.25),rz2=Math.PI-.32;tu.g.rotation.z=rz2;tu.g.position.copy(spitze).sub(V(0,1.7*1.15,0).applyAxisAngle(V(0,0,1),rz2));
    const tr=b.netz(tropfenGeo(.2),kleberMat(b)),k=kuppel(b,'unten');k.position.set(-.16,film(-.16,.25)-.05,.25);const tl=1.12,yf=film(-.16,.25),th=b.zeit(6,'hauchdünne'),tw=b.zeit(6,'Wasserfilm');
    const pf=b.pfeil([.47,1.38,.9],[.43,film(.43,.86)+.015,.86],'#ffffff',.03),gl=b.viele(16,new T.SphereGeometry(1,10,8),b.leucht('#e8fbff'),(i,t)=>{const x=(zufall(i)-.5)*4,z=.85-zufall(i,2)*.9;const s=Math.max(0,Math.sin(t*5+i*1.9));return{p:[x,film(x,z)+.005,z],s:.017*s}},{schatten:false});
    return(t)=>{const g=raus(clamp(t/.72)),fa=Math.max(0,t-.76)/(tl-.76),ya=2.05-.2*lerp(.3,1,g)*1.0;tr.visible=t<tl;tr.scale.setScalar(lerp(.3,1,g));tr.position.set(-.16,lerp(ya,yf+.15,Math.min(1,fa*fa)),.25);
      const q=clamp((t-tl)/.35),e=1+.16*Math.exp(-Math.max(0,t-tl)*5)*Math.sin((t-tl)*22);k.visible=t>=tl;k.setze(lerp(.2,.52,raus(q))*e,lerp(.36,.36,q)/e,stufe(th-.1,tw+.6,t),t);tu.g.position.y+=0;const z=stufe(tl-.1,tl+.8,t),hoch=stufe(tl,tl+.9,t);tu.g.position.copy(spitze).sub(V(0,1.7*1.15,0).applyAxisAngle(V(0,0,1),rz2)).add(V(.3*hoch,1.6*hoch,0));
      const p=clamp((t-th)/.3);pf.visible=p>0;pf.scale.setScalar(feder(p));pf.position.y=1.38+.05*Math.sin(t*9);gl.setze(t);b.kamera([lerp(.4,.12,t/3.5),lerp(2.1,1.62,z),lerp(5.4,3.8,z)],[lerp(-.05,.05,z),lerp(1.22,.7,z),.2],36,{t,schuettel:.01*Math.exp(-Math.max(0,t-tl)*9)*(t>tl)})}}},

  {name:'Film auf jeder Oberfläche',ab:{satz:6,wort:'der',nr:1},bau(b){werkbank(b,{w:'#e9b949',ziel:[0,.5,0],weite:2.4});const fm=filmMat();const huelle=m=>{const h=new T.Mesh(m.geometry,fm);h.renderOrder=3;m.add(h)};
    const ta=tasse(b,'#f4574a');ta.position.set(-.5,0,-.45);ta.rotation.y=2.5;ta.scale.setScalar(1.12);ta.teile.forEach(huelle);
    const ente=netz((x,y,z)=>{let d=ellipsoid(x,y,z,[0,.27,0],[.42,.27,.31]);d=smax(d,-(y-.03),.04);d=smin(d,kapsel(x,y,z,[-.3,.36,0],[-.47,.52,0],.13,.04),.12);d=smin(d,kugel(x,y,z,[.24,.66,0],.235),.1);d=smin(d,ellipsoid(x,y,Math.abs(z),[-.06,.33,.27],[.23,.13,.07]),.03);return d},[[-.66,-.05,-.42],[.62,.98,.42]],.018);
    const en=b.netz(ente,b.mat('#ffd21f',{rau:.35,lack:.5}),[.5,0,-.05],[0,-.75,0]);huelle(en);const or=b.mat('#ff7a1a',{rau:.4,lack:.4});const s1=b.kugel(1,or,[.49,.63,0],en);s1.scale.set(.13,.04,.11);const s2=b.kugel(1,or,[.47,.595,0],en);s2.scale.set(.1,.025,.085);for(const z of [-1,1]){b.kugel(.04,b.mat('#15181f',{rau:.1,lack:1}),[.405,.735,z*.135],en);b.kugel(.012,b.leucht('#fff'),[.437,.755,z*.13],en)}
    const stein=netz((x,y,z)=>smax(ellipsoid(x,y,z,[0,.15,0],[.36,.2,.27])+.025*rausch(x*5,y*5,z*5),-(y-.01),.02),[[-.45,-.03,-.36],[.45,.42,.36]],.016);const ss=b.netz(stein,b.mat('#8f9bb0',{rau:.85}),[-.42,0,.5],[0,.4,0]);huelle(ss);
    const mu=b.form(Array.from({length:6},(_,i)=>[.25*Math.cos(i*Math.PI/3),.25*Math.sin(i*Math.PI/3)]),.14,b.mat('#cfd6de',{metall:.4,rau:.25}),[.4,.17,.75],[-Math.PI/2,0,.3],{fase:.015,loecher:[Array.from({length:32},(_,i)=>[.13*Math.cos(-i/16*Math.PI),.13*Math.sin(-i/16*Math.PI)])]});huelle(mu);
    const tis=new T.Mesh(new T.PlaneGeometry(14,7,1,1),fm);tis.rotation.x=-Math.PI/2;tis.position.y=.0;tis.renderOrder=2;b.add(tis);
    return(t)=>{fm.uniforms.x.value=lerp(-1.6,2.6,stufe(.1,1.55,t));fm.uniforms.t.value=t;const a=lerp(-.32,.3,t/3.1);b.kamera([Math.sin(a)*5.4,lerp(2.2,1.9,t/3.1),Math.cos(a)*lerp(5.9,5.1,t/3.1)],[.02,.12,0],36,{t})}}},

  {name:'Moleküle haken ein',ab:{satz:7},bau(b){const st=mikrowelt(b,'#6a45b8'),n=9,an=i=>.36+i*.36,tr=b.netz(tropfenGeo(.24),wasserMat(b));const S=.62,x=i=>i*PITCH*S;
    const m=b.viele(n,bausteinGeo(),bstMat(b),(i,t)=>{if(i===0)return{p:[0,0,0],r:[0,0,.03*Math.sin(t*3)*0],s:S};const q=clamp((t-an(i)+.42)/.42),e=q*q;return{p:[x(i)+(1-q)*.35,(1-e)*2.5+(q>=1?.05*Math.exp(-(t-an(i))*12)*Math.sin((t-an(i))*50):0),0],r:[0,0,(1-stufe(0,.72,q))*(i%2?1.1:-1.1)],s:S}});
    const lose=b.viele(8,bausteinGeo(),bstMat(b),(i,t)=>({p:[-2+i*1.7+.2*Math.sin(t+i),(i%2?-2.5:2.9)+.2*Math.sin(t*1.3+i),-2.6],r:[.3,.4*Math.sin(t+i),i*1.3+t*.6*(i%2?1:-1)],s:.62}));
    const fu=b.viele(80,new T.SphereGeometry(1,8,6),b.leucht('#fff6c8'),(k,t)=>{const i=1+Math.floor(k/10);if(i>=n)return null;const q=t-an(i);if(q<0||q>.3)return null;const a=k%10/10*6.283;return{p:[x(i)-PITCH*S/2+Math.cos(a)*q*2,Math.sin(a)*q*2,.35],s:.045*(1-q/.3)}},{schatten:false});
    return(t)=>{st.setze(t);m.setze(t);lose.setze(t);fu.setze(t);const q=clamp(t/.32);tr.visible=t<.42;tr.position.set(lerp(-1.6,-.5,q),lerp(1.3,.1,q),.3);tr.rotation.z=-1.2;tr.scale.setScalar(1-stufe(.3,.42,t));const w=(t-.36)/.36*PITCH*S-.85,c=Math.log(1+Math.exp((w+.1)*3))/3-.1;b.kamera([c+.35,.5,lerp(7.8,11.8,stufe(.1,1.3,t))],[c,-.55,0],36,{t})}}},

  {name:'Lange Ketten',ab:{satz:7,wort:'zu'},bau(b){const st=mikrowelt(b,'#6a45b8'),PA=8,K=26,S=.4,hs=b.zeit(7,'zusammen')+.12,mat=b.mat('#ffffff',{rau:.3,lack:.7,emissive:'#a85a00',emissiveIntensity:.16});
    // Jede Kette ist linear. Je zwei winden sich umeinander, die Paare liegen in eigenen Tiefen kreuz und quer übereinander (keine Querverbindung).
    const W=[.5,-.42,.12,-.72,.8,-.14,.36,-.5],Y=[1.5,.9,-1.3,2.3,-.3,2.5,-.8,.9];
    const ort=(q,h,u,tau)=>{const a=W[q],sch=(.42*Math.sin(u*.75+q*2.1+tau*1.1)+.16*Math.sin(u*1.7+q+tau*1.6)),d=u*1.25+q+h*Math.PI+tau*.5,qu=sch+.23*Math.cos(d);return V(u*Math.cos(a)-qu*Math.sin(a),Y[q]+u*Math.sin(a)+qu*Math.cos(a),-3.55+q*.62+.23*Math.sin(d))};
    let L=[];const rechne=t=>{const tau=Math.min(t,hs);L=[];for(let q=0;q<PA;q++)for(let h=0;h<2;h++){const ri=(q+h)%2?1:-1,ein=(1-raus(clamp((t+.45-q*.05)/1.05)))*9*ri;let u=-7.6+ein+tau*.35*ri;for(let k=0;k<K;k++){const a=ort(q,h,u,tau),v=ort(q,h,u+.02,tau).sub(a),l=v.length()/.02;v.normalize();L.push({p:[a.x,a.y,a.z],r:[0,Math.atan2(-v.z,v.x),Math.asin(v.y)],s:S});u+=PITCH*S/l}}};rechne(0);
    const m=b.viele(PA*2*K,bausteinGeo(),mat,i=>L[i]),fa=['#ffbe26','#ff9420','#ffd860'].map(f=>new T.Color(f)),weiss=new T.Color(HART),c=new T.Color();for(let i=0;i<PA*2*K;i++)m.setColorAt(i,fa[0]);
    return(t)=>{st.setze(Math.min(t,hs));rechne(t);m.setze(t);const e=stufe(hs,hs+.12,t);for(let i=0;i<PA*2*K;i++){const n=Math.floor(i/K);m.setColorAt(i,c.copy(fa[(n+(n>>1))%3]).lerp(weiss,e*.3))}m.instanceColor.needsUpdate=true;const r=(t>hs)*Math.exp(-Math.max(0,t-hs)*8);mat.emissiveIntensity=.16+.55*r;b.kamera([lerp(-1.1,.8,t/2),lerp(.1,.4,t/2),lerp(6.2,8.2,stufe(0,1.6,t))-.35*e],[0,.1,0],38,{t,schuettel:.035*r})}}},

  {name:'Haut ist feucht',ab:{satz:8},bau(b){b.studio('#38b6a6');b.licht({sonne:[-3,3.2,4],weite:2.4,ziel:[0,1.3,0],umgebung:.55});const g=new T.Group();b.add(g);b.netz(kuppeGeo(),b.mat('#ffffff',{rau:.38,lack:.35,vertexColors:true}),null,null,g);
    const pts=[];for(let i=0;pts.length<90&&i<900;i++){const x=(zufall(i,1)-.5)*.95,y=lerp(-1.75,.6,zufall(i,2));let z=.75;for(let k=0;k<40;k++){const d=kuppeF(x,y,z);if(d<.002)break;z-=d*.7}if(z<.08)continue;const r=.02+.034*zufall(i,3)**2;if(pts.some(p=>Math.hypot(p.x-x,p.y-y,p.z-z)<p.r+r+.025))continue;const e=.03,n=V(kuppeF(x+e,y,z)-kuppeF(x-e,y,z),kuppeF(x,y+e,z)-kuppeF(x,y-e,z),kuppeF(x,y,z+e)-kuppeF(x,y,z-e)).normalize();pts.push({x,y,z,r,n,s:zufall(i,5)})}
    const m=new T.InstancedMesh(new T.SphereGeometry(1,20,14),b.mat('#8fe3ff',{rau:.03,lack:1,transparent:true,opacity:.78,emissive:'#1490d8',emissiveIntensity:.3}),pts.length);m.castShadow=true;g.add(m);const o=new T.Object3D(),tf=b.zeit(8,'feucht');
    return(t)=>{pts.forEach((p,i)=>{const q=clamp(.35+(t-p.s*1.3)/1.1,0,1),l=p.s>.8?Math.max(0,t-tf+.1)*.12:0;const s=p.r*raus(q)*(1+.05*Math.sin(t*6+i));o.position.set(p.x,p.y-l,p.z).addScaledVector(p.n,s*.25);o.quaternion.setFromUnitVectors(V(0,0,1),p.n);o.scale.set(s,s*(1+l*2),s*.62);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;
      g.position.set(.02,1.95,0);g.rotation.set(-.12,.28*Math.sin(t*1.3-.7),-.14+.03*Math.sin(t*2));const z=stufe(.4,2.3,t);b.kamera([lerp(.5,-.2,t/2.5),lerp(1.9,1.8,z),lerp(4.4,3.3,z)],[0,lerp(1.35,1.4,z),0],36,{t})}}},

  {name:'Deckel drauf',ab:{satz:9},bau(b){werkbank(b,{w:'#4b8fe0',ziel:[0,1,0],weite:2.4,sonne:[-2,5,4.5]});block(b,[0,0,0]);const tu=tube(b,{mitKappe:false});tu.g.position.y=.16;const g=new T.Group();b.add(g);kappe(b,g);const h=b.netz(handGeo(.1),hautMat(b),[.0,.33,0],[0,0,Math.PI/2],g);h.scale.setScalar(.86);
    const td=b.zeit(9,'drauf');const bl=b.viele(12,new T.SphereGeometry(1,8,6),b.leucht('#fff'),(i,t)=>{const q=t-td;if(q<0||q>.35)return null;const a=i/12*6.283;return{p:[Math.cos(a)*(.25+q*1.6),1.3+q*.3,Math.sin(a)*(.25+q*1.6)],s:.035*(1-q/.35)}},{schatten:false});
    return(t)=>{const a=stufe(0,td-.62,t),d=clamp((t-td+.62)/.62);g.position.set(lerp(.35,0,stufe(0,td-.75,t)),1.26+lerp(.82,.16,a)-d*.16,0);g.rotation.y=-.35+.95*stufe(0,1,d)*1.0;tu.g.rotation.z=0;bl.setze(t);b.kamera([lerp(-.5,.1,t/1.7),lerp(1.8,1.65,t/1.7),lerp(5.7,5.0,t/1.7)],[.02,.76,0],36,{t,schuettel:.008*Math.exp(-Math.max(0,t-td)*10)*(t>td)})}}},

  {name:'Steinharte Tube',ab:{satz:9,wort:'sonst'},bau(b){werkbank(b,{w:'#e8604c',ziel:[0,1,0],weite:2.6});b.r.localClippingEnabled=true;block(b,[0,0,0]);const g=new T.Group();g.position.y=.16;b.add(g);tube(b,{mitKappe:false,eltern:g});
    const eb=new T.Plane(V(0,1,0),-3),st=new T.MeshStandardMaterial({map:steinEtikett(),bumpMap:steinEtikett(),bumpScale:3,roughness:.92,side:T.DoubleSide,clippingPlanes:[eb]}),st2=b.mat('#9b978f',{rau:.9,clippingPlanes:[eb]});
    b.netz(mantel(0,2*Math.PI,.012),st,null,null,g);b.quader(.95,.12,.06,st2,[0,-.03,0],null,{eltern:g});b.dreh([[RT+.012,.99],[RT+.016,1.02],[.145,1.1],[.13,1.11],[.13,1.22],[.09,1.28],[.04,1.7],[0,1.72]],st2,null,null,{eltern:g});
    const kr=netz((x,y,z)=>{let d=ellipsoid(x,y,z,[0,1.71,0],[.085,.07,.085]);for(let i=0;i<6;i++){const a=i*1.05+.3,l=.1+zufall(i)*.28;d=smin(d,kapsel(x,y,z,[Math.cos(a)*.045,1.68,Math.sin(a)*.045],[Math.cos(a)*.075,1.68-l,Math.sin(a)*.075],.026,.03),.03)}return d+.008*rausch(x*22,y*22,z*22)},[[-.17,1.22,-.17],[.17,1.84,.17]],.011);const kg=b.netz(kr,b.mat('#fffbe8',{rau:.5,lack:.3}),null,null,g);
    // Hammer: Stielende bleibt rechts außerhalb des Bildes (dort wird er gehalten)
    const ham=new T.Group();b.add(ham);const hk=new T.Group();b.add(hk);const ei=b.mat('#7d8796',{metall:.35,rau:.35}),ho=b.stoff('holz',{farbe:'#ffc98a',wdh:[1,.2]});b.zylinder(.052,1.6,ho,[0,.86,0],null,{eltern:ham});const fst=new T.Group();fst.position.set(0,1.17,0);fst.scale.setScalar(.6);ham.add(fst);b.netz(faustGeo(),hautMat(b),null,null,fst);b.netz(new T.CylinderGeometry(.5,.43,1.8,32),b.mat('#2f6fd0',{rau:.8}),[1.98,.71,-.375],[0,0,-1.135],fst);
    b.quader(.36,.24,.24,ei,[.02,0,0],null,{r:.04,eltern:hk});b.zylinder(.135,.17,ei,[-.24,0,0],[0,0,Math.PI/2],{eltern:hk});b.zylinder(.15,.05,b.mat('#aab4c0',{metall:.35,rau:.25}),[-.335,0,0],[0,0,Math.PI/2],{eltern:hk});b.form([[.18,.11],[.42,.02],[.42,-.02],[.18,-.11]],.2,ei,[0,0,-.1],null,{fase:.01,eltern:hk});
    const t1=b.zeit(9,'ganze'),t2=b.zeit(9,'hart'),tb=t2+.08,piv=V(.675,3.3,.0),L=2.25;const W=t=>kf(t,[[t1-.6,.28],[t1-.18,.36],[t1,0],[t1+.07,0],[t1+.3,.22],[t2-.2,.34],[t2,0],[tb,0],[tb+.3,.2],[t2+.55,.16],[t2+.8,.22],[t2+1.05,.17]],u=>u*u*(2-u));
    const fun=b.viele(26,new T.OctahedronGeometry(1),b.leucht('#ffe04a'),(i,t)=>{for(const th of [t1,t2]){const q=t-th;if(q>=0&&q<.42){const a=(zufall(i,2)-.5)*2.8,v=1.4+zufall(i,3)*2.2;return{p:[.36+Math.cos(a)*v*q,.98+Math.sin(a)*v*q-1.6*q*q,.12+(zufall(i,4)-.3)*q*2],s:.045*(1-q/.42)}}}return null},{schatten:false});
    return(t)=>{const f=stufe(.0,t1-.12,t);eb.constant=-lerp(1.95,-.05,f);kg.scale.set(1,1,1);const tr=Math.exp(-Math.max(0,t-t1)*7)*(t>t1)+Math.exp(-Math.max(0,t-t2)*6)*(t>t2);g.rotation.z=.028*tr*Math.sin(t*75);
      fun.setze(t);ham.visible=hk.visible=t>t1-.62;const w=W(t);const top=V(Math.sin(w)*L,-Math.cos(w)*L,0).add(piv);ham.rotation.z=w;ham.position.copy(top);hk.position.copy(top);hk.rotation.set(0,0,w);
      if(t>tb){const q=t-tb,k=Math.min(q,.42);hk.position.set(piv.x-.3*k,Math.max(.12+.16*Math.sin(clamp((q-.42)/.26)*Math.PI),1.05+.5*k-6.6*q*q),1.65*k);const s=clamp(q/.42);hk.rotation.set(0,.6*s,-6.283*s)}
      b.kamera([lerp(-.55,.15,t/3.4),lerp(1.95,1.6,t/3.4),lerp(4.7,5.7,stufe(.2,1.1,t))-.5*stufe(t2+.35,b.dauer,t)],[lerp(0,.3,stufe(.2,1.1,t))-.02*stufe(t2+.35,b.dauer,t),lerp(.8,.86,stufe(.2,1.1,t)),0],36,{t,schuettel:.022*tr})}}}
 ],
 ton:[{sfx:'boing',ab:{satz:0,wort:'klebt'},vol:.4,versatz:-.1},{sfx:'whoosh',ab:{satz:1},vol:.45,versatz:.25},{sfx:'plopp',ab:{satz:2},vol:.5},{sfx:'wind',ab:{satz:3},vol:.45,versatz:-.05},{sfx:'falsch',ab:{satz:3,wort:'nicht'},vol:.45},
  {sfx:'platsch',ab:{satz:4,wort:'Feuchtigkeit'},vol:.6},{sfx:'blubb',ab:{satz:5},vol:.4},{sfx:'boing',ab:{satz:5,wort:'bremst'},vol:.45,versatz:.05},{sfx:'plopp',ab:{satz:6},vol:.55,versatz:1.06},{sfx:'klick',ab:{satz:7},vol:.55,versatz:.72},{sfx:'klick',ab:{satz:7},vol:.55,versatz:1.08},
  {sfx:'klack',ab:{satz:7,wort:'zusammen'},vol:.6,versatz:.12},{sfx:'blubb',ab:{satz:8,wort:'feucht'},vol:.35},{sfx:'klack',ab:{satz:9,wort:'drauf'},vol:.6},{sfx:'metall',ab:{satz:9,wort:'ganze'},vol:.6},{sfx:'metall',ab:{satz:9,wort:'hart'},vol:.7}]
};
