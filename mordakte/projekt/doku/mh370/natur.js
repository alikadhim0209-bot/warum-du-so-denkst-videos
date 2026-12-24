// Himmel, Meer, Wolkenmeer, Sterne fuer MH370. Alles nur aus t.
import*as T from'three';import{cl,mix,rnd,noise,cv}from'/lib.js';import{K}from'/figur.js';
import{S,PI,D3,mat,add,tex,weich}from'/bau.js';
const C=c=>new T.Color(c);
export const GL=`uniform vec3 uH,uZ,uS,uSd,uG;uniform float uMw,uWo,uT,uDisc,uEx;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
vec3 luft(vec3 d){float y=max(d.y,0.);vec3 c=mix(uH,uZ,pow(y,uEx));float s=max(dot(d,uSd),0.);c+=uS*(.5*pow(s,5.)*exp(-y*5.)+.45*pow(s,50.)*exp(-y*2.)+.5*pow(s,600.));return c;}`;
// Himmelslicht: H Horizont, Z Zenit, S Sonne (Farbe,Staerke), d Richtung, G unter dem Horizont, mw Milchstrasse, wo Schleierwolken
export const luftbild=()=>({uH:{value:C('#0a1424')},uZ:{value:C('#02040a')},uS:{value:C('#000')},uSd:{value:new T.Vector3(1,.1,0).normalize()},uG:{value:C('#05080f')},uMw:{value:0},uWo:{value:0},uT:{value:0},uDisc:{value:0},uEx:{value:.42},uDeep:{value:C('#04101c')},uAmp:{value:.5},uSch:{value:1},uFog:{value:.0016},uFoam:{value:0},uLift:{value:0}});
export const stimmung=(U,o)=>{U.uH.value.set(o.H);U.uZ.value.set(o.Z);U.uS.value.set(o.S||'#000').multiplyScalar(o.k??1);U.uSd.value.set(...(o.d||[1,.1,0])).normalize();U.uG.value.set(o.G||o.H);U.uMw.value=o.mw||0;U.uWo.value=o.wo||0;U.uDisc.value=o.disc||0;U.uEx.value=o.ex||.42;U.uDeep.value.set(o.deep||'#04101c');U.uAmp.value=o.amp??.5;U.uSch.value=o.sch??1;U.uFog.value=o.fog??.0016;U.uFoam.value=o.foam||0;U.uLift.value=o.lift||0};
export const kuppel=(U,R=1500)=>{const G=new T.Group(),q=new T.Mesh(new T.SphereGeometry(R,48,32),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:GL+`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=luft(d);if(uWo>0.){float w=fb(d.xz/(max(d.y,0.)+.14)*1.3+vec2(uT*.006,3.));c=mix(c,uH*1.05+uS*.1+.03,smoothstep(.42,.78,w)*uWo*smoothstep(.0,.16,d.y)*(1.-.5*d.y));}
 if(uMw>0.){float b=dot(d,normalize(vec3(.35,.45,-.8)));vec2 q=vec2(atan(d.z,d.x)*2.4,d.y*3.);float n=fb(q*2.2+4.),n2=fb(q*5.+9.);c+=uMw*exp(-b*b*22.)*(.25+1.3*n*n)*(.55+.9*n2)*vec3(.030,.036,.056)*smoothstep(.0,.25,d.y);c+=uMw*exp(-b*b*120.)*n2*vec3(.026,.02,.02)*smoothstep(.0,.25,d.y);}
 float s=dot(d,uSd);c+=uDisc*uS*9.*smoothstep(.99972,.99985,s);c=mix(c,uG,smoothstep(.002,-.05,d.y));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));q.renderOrder=-20;q.frustumCulled=false;G.add(q);
 const ma=(n,a,b,sz,o)=>{const p=[],c=[];for(let i=0;i<n;i++){const y=rnd(i+a)*1.02-.02,f=rnd(i+b)*6.2832,r=Math.sqrt(Math.max(0,1-y*y));p.push(Math.cos(f)*r*R*.97,y*R*.97,Math.sin(f)*r*R*.97);const h=.35+.65*Math.pow(rnd(i+a+.7),2.2),w=rnd(i+b+.4)*Math.min(1,.25+y*4);c.push(h*w*(rnd(i+.9)>.7?1:.82),h*w*.9,h*w)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Points(g,new T.PointsMaterial({size:sz,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:o,depthWrite:false,fog:false,blending:T.AdditiveBlending,map:weich(),toneMapped:false}));m.frustumCulled=false;m.renderOrder=-19;G.add(m);return m};
 G.userData.st=[ma(2600,.13,.57,2.6,.95),ma(420,.33,.77,4.6,1)];S.add(G);return G};
export const sterne=(G,o)=>G.userData.st.forEach(m=>{m.material.opacity=o;m.visible=o>.01});
/* Meer: Wellen als Summe gerichteter Sinus, Spiegelung des Himmels nach Blickwinkel */
const WE=[[.8,.6,.11,1,.55],[-.45,.89,.17,.62,.8],[.98,-.18,.29,.34,1.05],[.2,-.98,.43,.2,1.35]];
export const hub=(x,z,t,A,sc=1)=>{let h=0;for(const[a,b,f,k,s]of WE)h+=k*Math.sin((x*a+z*b)*f*sc+t*s);return h*A};
export const meer=(U,L=1600,n=120,A=0,sc=1)=>{const g=new T.PlaneGeometry(L,L,n,n);g.rotateX(-PI/2);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/L*2,z=p.getZ(i)/L*2,f=v=>Math.sign(v)*(A?Math.pow(Math.abs(v),2.4):Math.abs(v))*L/2;p.setX(i,f(x));p.setZ(i,f(z))}}
 const V={...U,uA:{value:A},uSc:{value:sc},uWs:{value:new T.Vector2()}};const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:V,extensions:{derivatives:true},vertexShader:`uniform float uT,uA,uSc;varying vec3 vW;varying float vH;
 void main(){vec4 w=modelMatrix*vec4(position,1.);float h=0.;${WE.map(([a,b,f,k,s])=>`h+=${k.toFixed(3)}*sin((w.x*${a.toFixed(3)}+w.z*${b.toFixed(3)})*${f.toFixed(3)}*uSc+uT*${s.toFixed(3)});`).join('')}float d=distance(w.xz,cameraPosition.xz);w.y+=h*uA*exp(-d*.006);vH=h;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:GL+`uniform vec3 uDeep;uniform float uAmp,uSch,uFog,uFoam,uLift,uA,uSc;varying vec3 vW;varying float vH;
 void main(){vec3 E=cameraPosition-vW;float D=length(E);vec3 V=E/D;vec2 p=vW.xz;vec2 g=vec2(0.);
 ${WE.map(([a,b,f,k,s])=>`g+=vec2(${a.toFixed(3)},${b.toFixed(3)})*${(k*f).toFixed(4)}*uSc*uA*exp(-D*.006)*cos((p.x*${a.toFixed(3)}+p.y*${b.toFixed(3)})*${f.toFixed(3)}*uSc+uT*${s.toFixed(3)});`).join('')}
 vec2 q=p*uSch;float px=max(length(fwidth(q)),1e-4);float f=.35,a=.17;float an=.6;for(int i=0;i<9;i++){vec2 d=vec2(cos(an),sin(an));float w=a/(1.+pow(px*f*1.1,2.)*3.);float ph=dot(q+vec2(vn(q*.13*f+float(i))*2.6/(1.+f*.9)),d)*f+uT*sqrt(f)*1.5;g+=d*cos(ph)*w*uAmp;an+=2.39996;f*=1.62;a*=.88;}
 vec3 N=normalize(vec3(-g.x,1.,-g.y));float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.);F*=mix(1.,.72,smoothstep(200.,900.,D));vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;R=normalize(R);vec3 sk=luft(R);
 float s=max(dot(R,uSd),0.);vec3 c=mix(uDeep*(1.+uLift*max(vH,0.)),sk,F);c+=uS*(pow(s,900.)*16.+pow(s,160.)*1.6)*min(1.,.25+F*6.);
 if(uFoam>0.){float n=fb(q*1.7+vec2(uT*.05,0.))*fb(q*6.+3.);float k=smoothstep(.75,1.5,vH+n*2.4-1.1+.0*D);c=mix(c,vec3(.55,.6,.63)*(uH*1.2+.12),k*uFoam*smoothstep(500.,60.,D));}
 c=mix(luft(normalize(vec3(-V.x,.004,-V.z))),c,exp(-D*uFog));gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));m.frustumCulled=false;S.add(m);return m};
/* Wolkenmeer: periodisches Hoehenfeld, wird unter dem Flugzeug durchgezogen */
const pn=(x,z,N,s)=>{const xi=Math.floor(x),zi=Math.floor(z),fx=x-xi,fz=z-zi,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),w=(a,b)=>rnd(((a%N+N)%N)*1.7+((b%N+N)%N)*57.31+s*13.7);return mix(mix(w(xi,zi),w(xi+1,zi),u),mix(w(xi,zi+1),w(xi+1,zi+1),u),v)};
export const wolkenmeer=(P=300,H=26,c0='#ffffff',Lh=3)=>{const n=Lh*78,L=P*Lh,g=new T.PlaneGeometry(L,L,n,n);g.rotateX(-PI/2);const p=g.attributes.position,co=[],hf=(x,z)=>{let h=0,a=1,N=5;for(let i=0;i<4;i++){const v=pn(x/P*N+i*3.1,z/P*N,N,i);h+=a*(i>0?1-Math.pow(Math.abs(2*v-1),.8)*0-Math.abs(1-2*v)*0-(1-Math.min(1,Math.abs(2*v-1)*2.2))*.9:v);a*=i?.34:.36;N*=i?2:2}return h/1.75};for(let i=0;i<p.count;i++){const h=hf(p.getX(i),p.getZ(i)),k=cl((h-.3)/.55);p.setY(i,H*Math.pow(k,1.1));const q=.5+.5*Math.pow(k,.8);co.push(q,q,q)}g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeVertexNormals();{const N=g.attributes.normal,v=new T.Vector3();for(let i=0;i<N.count;i++){v.fromBufferAttribute(N,i);v.y+=.75;v.normalize();N.setXYZ(i,v.x,v.y,v.z)}}const U={uDu:{value:C('#888')},uH1:{value:H}},M=new T.MeshLambertMaterial({color:c0,vertexColors:true});
 // Taeler verschwinden im Dunst, streifende Kanten loesen sich in Dunst auf
 M.onBeforeCompile=h=>{Object.assign(h.uniforms,U);h.vertexShader=h.vertexShader.replace('#include <common>','#include <common>\nvarying float vHo;varying vec3 vNo,vPo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHo=position.y;vNo=normalize(mat3(modelMatrix)*normal);vPo=(modelMatrix*vec4(position,1.)).xyz;');h.fragmentShader=h.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uDu;uniform float uH1;varying float vHo;varying vec3 vNo,vPo;').replace('#include <opaque_fragment>','float fa=abs(dot(normalize(vNo),normalize(cameraPosition-vPo)));float du=1.-smoothstep(.05,.62,vHo/uH1);float ka=1.-smoothstep(.10,.62,fa);outgoingLight=min(outgoingLight,uDu*2.6+.05);outgoingLight=mix(outgoingLight,uDu,clamp(du*.85+ka*.55,0.,.94));\n#include <opaque_fragment>')};
 const m=new T.Mesh(g,M);m.frustumCulled=false;m.userData.P=P;m.userData.U=U;S.add(m);
 // Weiche Watte auf den Kuppen: bricht die harten Raender
 const ft=tex(128,128,g=>{for(let i=0;i<46;i++){const a=rnd(i+.7)*6.28,r=Math.pow(rnd(i+.2),.7)*34,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r*.8,q=12+rnd(i+.6)*18,l=g.createRadialGradient(x,y,0,x,y,q);l.addColorStop(0,'rgba(255,255,255,.15)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,128,128)}});
 const fp=[],fc=[];for(let i=0,k=0;k<3800&&i<20000;i++){const x=(rnd(i+.17)-.5)*L,z=(rnd(i+.53)-.5)*L,h=hf(x,z),q=cl((h-.3)/.55);if(q<.28+.3*rnd(i+.9))continue;k++;fp.push(x,H*Math.pow(q,1.1)+1.2,z);const b=.80+.2*q;fc.push(b,b,b)}const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setAttribute('color',new T.Float32BufferAttribute(fc,3));const f=new T.Points(fg,new T.PointsMaterial({size:50,map:ft,vertexColors:true,transparent:true,opacity:.42,depthWrite:false}));f.frustumCulled=false;f.renderOrder=2;m.add(f);m.userData.f=f;return m};
export const zieh=(m,s,y,z=0)=>{const P=m.userData.P;m.position.set(-(((s%P)+P)%P)+P/2,y,z)};
// Kuppel zur Kamera holen; nach K.look aufrufen
export const mitKamera=(...L)=>{for(const q of L)q.position.copy(K.cam.position)};
export const weit=(f=3000,n=.3)=>{K.cam.far=f;K.cam.near=n};
export const schein=(c,s,x,y,z,P=S,o=1)=>{const q=new T.Sprite(new T.SpriteMaterial({map:WT||(WT=tex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=12;i++){const u=i/12;q.addColorStop(u,`rgba(255,255,255,${Math.pow(1-u,2.6)*(.35+.65*Math.exp(-u*9))})`)}g.fillStyle=q;g.fillRect(0,0,128,128)})),color:C(c).multiplyScalar(1),transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,fog:false}));q.scale.setScalar(s);q.position.set(x,y,z);P.add(q);return q};let WT;
let LT;export const lichtT=()=>LT||(LT=tex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);for(let i=0;i<=10;i++){const u=i/10;q.addColorStop(u,`rgba(255,255,255,${u<.14?1:.55*Math.pow(1-u,2.4)})`)}g.fillStyle=q;g.fillRect(0,0,64,64)}));
