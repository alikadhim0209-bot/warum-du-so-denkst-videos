// Bühne: Szene, Licht, Kamera, Material- und Requisiten-Helfer. Jede Szene bekommt eine eigene Buehne (b).
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {rausch} from './sdf.js';
import {ladeHdri,shDrehen,flachMachen,vorTon,UMGEBUNGEN} from './licht.js';
import {STOFFE,stoffMaterial,glasMaterial,wasserMaterial,rauschTex,holTex,wartenAufStoffe} from './stoffe.js';
import {EFFEKTE,teilchen} from './effekte.js';
import {Nachbild,LOOKS} from './nachbild.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const lerp=T.MathUtils.lerp,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),stufe=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const raus=u=>1-Math.pow(1-clamp(u),3),rein=u=>clamp(u)**3,feder=u=>{u=clamp(u);return u===0?0:u===1?1:1+Math.pow(2,-9*u)*Math.sin((u*8-.75)*2.094)*-1*-1};
// Schlüsselbilder: kf(t,[[0,a],[1.2,b],...]) – Zahlen oder Arrays, weich dazwischen
export const kf=(t,k,e=u=>u*u*(3-2*u))=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=e((t-k[i-1][0])/(k[i][0]-k[i-1][0])),a=k[i-1][1],b=k[i][1];return Array.isArray(a)?a.map((v,j)=>v+(b[j]-v)*u):a+(b-a)*u}return k[k.length-1][1]};
export const zufall=(i,s=0)=>{const x=Math.sin(i*127.1+s*311.7+13.7)*43758.5453;return x-Math.floor(x)};
export {rausch,T,RoundedBoxGeometry};
const texC=new Map();
export function malTex(key,w,h,fn,{wdh=[1,1],farbe=true}={}){const k=key+wdh.join();if(texC.has(k))return texC.get(k);const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(farbe)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...wdh);t.anisotropy=8;texC.set(k,t);return t}
export {LOOKS,UMGEBUNGEN,STOFFE};
// Wartet auf alles, was noch lädt (Umgebungen, Stoffe). film.html ruft das nach bau() auf; Testseiten: await b.bereit()
export class Buehne{
  constructor(renderer,W,H){this.r=renderer;this.W=W;this.H=H;this.s=new T.Scene();this.cam=new T.PerspectiveCamera(32,W/H,.05,400);this.cam.layers.enable(1);this.s.background=new T.Color('#9fc8ea');this.s.environmentIntensity=.6;this.laden=[];this.effekte=[];this._umg={name:'studio',vorgabe:true};this._bild={blende:.8,ao:1,kontakt:1,bloom:1};this._look=null;this._ziel=V(0,1,0);this._uhr={value:0};this.stimmung='neugier';
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.toneMapping=T.NoToneMapping}
  add(...o){this.s.add(...o);return o[0]}
  // Umgebungslicht aus HDRI: name siehe UMGEBUNGEN. staerke (1 = normal), drehung in rad (ohne Angabe: heller Fleck dreht sich zur Sonne von licht()), hintergrund: true oder Unschärfe 0–1
  umgebung(name,{staerke,drehung,hintergrund=false}={}){this._umg={name,drehung,hintergrund};if(staerke!==undefined)this.s.environmentIntensity=staerke;else this.s.environmentIntensity=Math.max(this.s.environmentIntensity,.8);return this}
  async bereit(){const u=this._umg;if(u&&u.name&&u!==this._umgDa){const e=await ladeHdri(this.r,u.name);let w=u.drehung;if(w===undefined){w=0;if(this.sonne){const d=this.sonne.position.clone().sub(this.sonne.target.position);w=Math.atan2(e.sonne.z,e.sonne.x)-Math.atan2(d.z,d.x)}}
      this.s.environment=this._pm=e.pmrem;this.s.environmentRotation.set(0,w,0);if(!this._probe){this._probe=new T.LightProbe();this.s.add(this._probe)}this._probe.sh.copy(shDrehen(e.sh,w));if(u.hintergrund){this.s.background=e.pmrem;this.s.backgroundRotation.set(0,w,0);this.s.backgroundBlurriness=u.hintergrund===true?.3:u.hintergrund;this.s.backgroundIntensity=1}this._umgDa=u}
    await wartenAufStoffe();await Promise.all(this.laden);this.laden.length=0;return this}
  // Licht: sonne=Richtung/Position, weite = halbe Breite des Schattenbereichs um ziel, weich = Größe der Lichtquelle (0 hart … 5 normal … 15 sehr weich), kante = Kantenlicht von hinten (0 = aus)
  licht({sonne=[3,6,4],farbe='#fff0dc',staerke=3,umgebung=.55,weite=4,ziel=[0,.8,0],himmel:hi,weich=5,kante=.35,kantenfarbe='#cfe4ff'}={}){const l=this.sonne=new T.DirectionalLight(farbe,staerke*.95);l.position.set(...sonne).add(V(...ziel));l.target.position.set(...ziel);l.castShadow=true;l.shadow.mapSize.set(2048,2048);const c=l.shadow.camera;c.left=c.bottom=-weite;c.right=c.top=weite;c.near=.1;c.far=40;l.shadow.radius=-weich*.006*39.9/(2*weite);l.shadow.bias=-.0002;l.shadow.normalBias=weite*.004;this.s.add(l,l.target);this.s.environmentIntensity=umgebung*.86;if(hi)this.s.add(new T.HemisphereLight(hi[0],hi[1],hi[2]??1));
    if(kante>0){const k=this.kante=new T.DirectionalLight(kantenfarbe,-staerke*kante*1.25);this.s.add(k,k.target)}return l}
  // Aufhelllicht aus Kamerarichtung, ohne Schatten: rettet Gesichter bei Gegenlicht und Nacht (Stärke .3–1.2)
  aufheller(staerke=.6,farbe='#ffe8d2'){const k=this._auf=new T.DirectionalLight(farbe,staerke);this.s.add(k,k.target);return this}
  punkt(pos,farbe='#ffd9a0',staerke=6,weite=6){const l=new T.PointLight(farbe,staerke,weite,1.6);l.position.set(...pos);this.s.add(l);return l}
  // Himmel mit Verlauf, Sonnenhof und Wolken (wolken 0–1) + optional Nebel in Horizontfarbe
  himmel(oben='#4f97dc',unten='#dcecf5',{nebel=.01,wolken=.45,umgebung='park'}={}){if(this._umg.vorgabe)this._umg={name:umgebung,vorgabe:true};const un=vorTon(new T.Color(unten));const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,defines:{FLACH:''},uniforms:{a:{value:new T.Color(oben)},b:{value:new T.Color(unten)},w:{value:rauschTex()},wo:{value:wolken},so:this._sonnenRichtung={value:V(.4,.6,.5)},zt:this._uhr},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 a,b,so;uniform sampler2D w;uniform float wo,zt;varying vec3 p;
      void main(){vec3 d=normalize(p);float h=max(d.y,0.);vec3 c=mix(b,a,1.-exp(-h*4.2));float s=max(dot(d,normalize(so)),0.);c+=(vec3(1.,.93,.8)-c)*(pow(s,8.)*.22+pow(s,90.)*.4);
      if(wo>0.&&d.y>.015){vec2 q=d.xz/(d.y+.16)*.11+vec2(zt*.0006,.13);float n=texture2D(w,q).r*.62+texture2D(w,q*2.7+.3).g*.27+texture2D(w,q*7.1).b*.11;float t=smoothstep(.62-wo*.24,.80-wo*.12,n);vec2 l=normalize(so.xz+1e-4)*.012;float n2=texture2D(w,q+l).r*.62+texture2D(w,(q+l)*2.7+.3).g*.27+.055;float li=clamp(.72+(n-n2)*3.2,0.,1.);float lb=dot(b,vec3(.3,.6,.1));vec3 wk=mix(mix(a,b,.55)*.82,mix(b,mix(b/max(lb,.05),vec3(1.),.6),smoothstep(.1,.8,lb)),li);c=mix(c,wk,t*smoothstep(.015,.16,d.y)*.92);}
      gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n}`});const k=new T.Mesh(new T.SphereGeometry(180,48,24),m);k.frustumCulled=false;k.renderOrder=-10;this.s.add(k);if(nebel)this.s.fog=new T.FogExp2(un,nebel);return k}
  hintergrund(farbe){this.s.background=new T.Color(farbe)}
  // Studio-Hohlkehle in einer Farbe (für Nahaufnahmen/Querschnitte)
  studio(farbe='#3f7fb8',{rund=1}={}){this.hintergrund(farbe);const pts=[];for(let i=0;i<=16;i++){const a=i/16*Math.PI/2;pts.push([-6-Math.sin(a)*3*rund,3*rund-Math.cos(a)*3*rund])}const g=new T.BufferGeometry(),P=[],I=[];const all=[[12,0],...pts,[-6-3*rund,30]];all.forEach(([z,y])=>P.push(-40,y,z,40,y,z));for(let i=0;i<all.length-1;i++)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:farbe,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;this.s.add(m);return m}
  mat(farbe,{rau=.6,metall=0,lack=0,...x}={}){return new T.MeshPhysicalMaterial({color:farbe,roughness:rau,metalness:metall,clearcoat:lack,clearcoatRoughness:.15,...x})}
  // PBR-Stoff. wdh = Wiederholungen je Fläche (alt) oder meter:true = echte Größe über Kastenprojektion (kein Verzerren, empfohlen); meter:2 = doppelt so groß. nass 0–1 = Regen/Pfützen
  stoff(name,o={}){return stoffMaterial(name,o)}
  glas(farbe='#dff3ff',o={}){return glasMaterial(farbe,o)}
  // Wasserfläche: w×t Meter; hoehe = Wellenhöhe der Geometrie. Läuft mit der Zeit von selbst
  wasser(w,t,pos=[0,0,0],{hoehe=0,...o}={}){const m=this.netz(new T.PlaneGeometry(w,t,1,1),wasserMaterial(this._uhr,o),pos,[-Math.PI/2,0,0]);m.castShadow=false;return m}
  // Selbstleuchtend mit Lichthof; staerke 1 = normal, 3 = grell, 0.4 = nur Farbe ohne Hof
  leucht(farbe,staerke=1){const m=new T.MeshBasicMaterial({color:farbe,toneMapped:false});m.userData.glut=staerke*2.2;return m}
  netz(geo,mat,pos,rot,eltern){const m=new T.Mesh(geo,typeof mat==='string'?this.mat(mat):mat);m.castShadow=!m.material.transparent;m.receiveShadow=true;if(pos)m.position.set(...pos);if(rot)m.rotation.set(...rot);(eltern||this.s).add(m);return m}
  quader(w,h,t,mat,pos,rot,{r=.012,eltern}={}){return this.netz(new RoundedBoxGeometry(w,h,t,3,Math.min(r,w/2.01,h/2.01,t/2.01)),mat,pos,rot,eltern)}
  kugel(r,mat,pos,eltern){return this.netz(new T.SphereGeometry(r,40,28),mat,pos,null,eltern)}
  zylinder(r,h,mat,pos,rot,{oben=r,seg=48,offen=false,eltern}={}){return this.netz(new T.CylinderGeometry(oben,r,h,seg,1,offen),mat,pos,rot,eltern)}
  rohr(punkte,r,mat,{seg=64,eltern,zu=false}={}){return this.netz(new T.TubeGeometry(new T.CatmullRomCurve3(punkte.map(p=>p.isVector3?p:V(...p)),zu),seg,r,14,zu),mat,null,null,eltern)}
  dreh(profil,mat,pos,rot,{seg=64,eltern}={}){return this.netz(new T.LatheGeometry(profil.map(p=>new T.Vector2(...p)),seg),mat,pos,rot,eltern)}
  form(punkte,tiefe,mat,pos,rot,{fase=.01,loecher=[],eltern}={}){const s=new T.Shape(punkte.map(p=>new T.Vector2(...p)));loecher.forEach(l=>s.holes.push(new T.Path(l.map(p=>new T.Vector2(...p)))));return this.netz(new T.ExtrudeGeometry(s,{depth:tiefe,bevelEnabled:fase>0,bevelSize:fase,bevelThickness:fase,bevelSegments:3,curveSegments:32}),mat,pos,rot,eltern)}
  boden(mat,gr){gr??=mat?.userData?.stoff&&mat.customProgramCacheKey().startsWith('stoffB')?300:60;const u=mat?.userData?.stoff;if(u&&!mat.customProgramCacheKey().startsWith('stoffB')){/* alte wdh-Angaben: Kachel nicht größer als in echt */const m=STOFFE[mat.userData.name].m*1.1;u.uSk.value.set(Math.max(u.uSk.value.x,gr/m),Math.max(u.uSk.value.y,gr/m))}const m=this.netz(new T.PlaneGeometry(gr,gr),mat,null,[-Math.PI/2,0,0]);m.castShadow=false;return m}
  // Schrift als Fläche (Schilder, Etiketten). hoehe in m. rahmen/hinter = Farben
  schrift(text,{hoehe=.12,farbe='#fff',hinter=null,rand='#111',dicke=.16,eltern,pos=[0,0,0],immerVorn=false}={}){const z=String(text).split('\n'),c=document.createElement('canvas'),g=c.getContext('2d'),F='900 120px Montserrat';g.font=F;const w=Math.max(...z.map(s=>g.measureText(s).width))+90;c.width=w;c.height=z.length*140+50;g.font=F;if(hinter){g.fillStyle=hinter;g.beginPath();g.roundRect(4,4,c.width-8,c.height-8,34);g.fill()}g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';z.forEach((s,i)=>{const y=95+i*140;if(rand&&!hinter){g.strokeStyle=rand;g.lineWidth=120*dicke*1.6;g.strokeText(s,w/2,y)}g.fillStyle=farbe;g.fillText(s,w/2,y)});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const h=hoehe*z.length*1.35,m=new T.Mesh(new T.PlaneGeometry(h*c.width/c.height,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:!immerVorn,depthWrite:!immerVorn,alphaTest:immerVorn?0:.3,side:T.DoubleSide}));if(immerVorn){m.renderOrder=20;m.layers.set(1)}m.position.set(...pos);(eltern||this.s).add(m);return m}
  pfeil(von,nach,farbe='#ff3b30',r=.018,{eltern}={}){const a=V(...von),d=V(...nach).sub(a),l=d.length(),g=new T.Group(),m=new T.MeshStandardMaterial({color:farbe,roughness:.4,emissive:farbe,emissiveIntensity:.35});const s=new T.Mesh(new T.CylinderGeometry(r,r,l-r*4,16),m),k=new T.Mesh(new T.ConeGeometry(r*2.6,r*5,24),m);s.position.y=(l-r*4)/2;k.position.y=l-r*2.5;g.add(s,k);g.position.copy(a);g.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());(eltern||this.s).add(g);return g}
  // Viele gleiche Teile: fn(i,t)->{p:[x,y,z],s:Zahl|[x,y,z],r:[x,y,z]} ; im tick .setze(t) rufen
  viele(n,geo,mat,fn,{schatten=true}={}){const m=new T.InstancedMesh(geo,typeof mat==='string'?this.mat(mat):mat,n),o=new T.Object3D();m.castShadow=m.receiveShadow=schatten;m.frustumCulled=false;m.setze=t=>{for(let i=0;i<n;i++){const q=fn(i,t);if(!q){o.scale.setScalar(0)}else{o.position.set(...q.p);o.rotation.set(...(q.r||[0,0,0]));Array.isArray(q.s)?o.scale.set(...q.s):o.scale.setScalar(q.s??1)}o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true};m.setze(0);this.s.add(m);return m}
  // Kamera setzen; wackeln = Handkamera-Stärke
  kamera(pos,ziel,fov=32,{t=0,wackeln=.004,roll=0,schuettel=0}={}){const c=this.cam;this._wisch=null;c.fov=fov;c.position.set(...pos);const w=V(...pos).distanceTo(V(...ziel))*wackeln;c.position.x+=w*(Math.sin(t*1.1)+.5*Math.sin(t*2.3));c.position.y+=w*(Math.sin(t*1.4+1)+.4*Math.sin(t*2.9));if(schuettel){c.position.x+=schuettel*Math.sin(t*83);c.position.y+=schuettel*Math.sin(t*97+2)}c.lookAt(...ziel);c.rotateZ(roll);c.updateProjectionMatrix();this._ziel.set(...ziel)}
  // Kamerafahrt als Funktion von t (Sekunden seit Beginn der Fahrt), im Tick rufen: b.fahrt('orbit',t,{ziel:[0,1,0],abstand:4,hoehe:1.5,dauer:3,fov:32})
  // arten: orbit kran zoomcrash schwenk hand anflug rueckzug vertigo reissschwenk topdown enthuellung
  fahrt(art,t,{ziel=[0,1,0],von,nach,zielVon,abstand=4,abstandNach,hoehe=.4,hoeheNach,winkel=.4,winkelNach,dauer=this.dauer||3,fov=32,fovNach,start=0,kurve='weich',wackeln=.004,schuettel=0,roll=0,wisch}={}){
    const K={weich:u=>u*u*(3-2*u),linear:u=>u,rein:u=>u*u*u,raus:u=>1-(1-u)**3,knall:u=>u<.5?16*u**5:1-((-2*u+2)**5)/2,ueber:u=>{const c=1.4;return 1+(c+1)*(u-1)**3+c*(u-1)**2},feder:u=>u<=0?0:u>=1?1:1-Math.exp(-6.5*u)*Math.cos(u*11)}[kurve]||(u=>u*u*(3-2*u));
    const lage=t=>{let u=clamp((t-start)/dauer),e=K(u),Z=V(...ziel),f=fov,r=roll,wk=wackeln;const P=(w,d,h)=>V(Z.x+Math.sin(w)*d,Z.y+h,Z.z+Math.cos(w)*d);let p;
      if(art==='orbit'){const w1=winkelNach??winkel+1.1;p=P(lerp(winkel,w1,e),lerp(abstand,abstandNach??abstand,e),lerp(hoehe,hoeheNach??hoehe,e))}
      else if(art==='kran'){const d=lerp(abstand,abstandNach??abstand*1.15,e);p=P(lerp(winkel,winkelNach??winkel*.4,e),d,lerp(hoehe,hoeheNach??hoehe+2.2,e));if(zielVon)Z.lerpVectors(V(...zielVon),V(...ziel),e)}
      else if(art==='zoomcrash'){const e2=1-Math.pow(1-clamp((t-start)/Math.min(dauer,.45)),4);p=P(winkel,lerp(abstand,abstandNach??abstand*.42,e2),lerp(hoehe,hoeheNach??hoehe*.5,e2));f=lerp(fov*1.15,fovNach??fov*.8,e2);wk*=1+2*(1-e2);r+=.05*(1-e2)}
      else if(art==='schwenk'||art==='reissschwenk'){const k=art==='schwenk'?e:(u<.5?.5*Math.pow(2*u,4):1-.5*Math.pow(2-2*u,4));Z.lerpVectors(V(...(zielVon||[ziel[0]-3,ziel[1],ziel[2]])),V(...ziel),k);p=von?V(...von):V(ziel[0]+Math.sin(winkel)*abstand,ziel[1]+hoehe,ziel[2]+Math.cos(winkel)*abstand)}
      else if(art==='hand'){p=P(winkel+.05*u,lerp(abstand,abstandNach??abstand*.94,u),hoehe);const s=(a,b,c)=>Math.sin(t*a+b)*.6+Math.sin(t*a*2.17+c)*.3+Math.sin(t*a*4.3+b*3)*.1,q=abstand*.014;p.add(V(s(1.3,0,2)*q,s(1.7,4,1)*q,0));Z.add(V(s(1.1,3,5)*q*.8,s(1.5,7,2)*q*.8,0));r+=s(.9,1,6)*.008;wk=0}
      else if(art==='anflug')p=von?V(...von).lerp(V(...(nach||P(winkel,abstand*.5,hoehe).toArray())),e):P(winkel,lerp(abstand,abstandNach??abstand*.6,e),lerp(hoehe,hoeheNach??hoehe,e));
      else if(art==='rueckzug')p=P(winkel,lerp(abstand,abstandNach??abstand*1.9,e),lerp(hoehe,hoeheNach??hoehe+.6,e));
      else if(art==='vertigo'){const d=lerp(abstand,abstandNach??abstand*.45,e);p=P(winkel,d,hoehe);f=2*Math.atan(Math.tan(fov*Math.PI/360)*abstand/d)*180/Math.PI}
      else if(art==='topdown'){p=V(Z.x+.001,Z.y+lerp(abstand,abstandNach??abstand*.8,e),Z.z+.02);r+=lerp(0,winkel,e)}
      else if(art==='enthuellung'){p=P(lerp(winkel-.5,winkel,e),lerp(abstand*.5,abstand,e),lerp(-ziel[1]+.12,hoehe,e))}
      else throw new Error('fahrt: '+art+' gibt es nicht');
      if(fovNach!==undefined&&art!=='zoomcrash')f=lerp(fov,fovNach,e);return{p,Z,f,r,wk}};
    const a=lage(t);this.kamera(a.p.toArray(),a.Z.toArray(),a.f,{t,wackeln:a.wk,roll:a.r,schuettel});
    // Wischer: Bewegungsunschärfe der Kamera (halbe Belichtung), nur bei schnellen Fahrten
    this._wisch=null;if(wisch??(art==='zoomcrash'||art==='reissschwenk')){const c=this.cam;c.updateMatrixWorld();const jetzt=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).invert(),v=lage(t-1/50),c2=this._cam2??=new T.PerspectiveCamera();c2.aspect=c.aspect;c2.near=c.near;c2.far=c.far;c2.fov=v.f;c2.position.copy(v.p);c2.lookAt(v.Z);c2.rotateZ(v.r);c2.updateProjectionMatrix();c2.updateMatrixWorld();const x=v.p.distanceTo(a.p)/Math.max(.1,a.p.distanceTo(a.Z))+Math.abs(v.f-a.f)/a.f+v.Z.distanceTo(a.Z)/Math.max(.1,a.p.distanceTo(a.Z));if(x>.004)this._wisch=new T.Matrix4().multiplyMatrices(c2.projectionMatrix,c2.matrixWorldInverse).multiply(jetzt)}
    return this}
  // Schärfe auf Objekt, Punkt oder null (= Kameraziel). blende 0 = alles scharf, .8 = Vorgabe, 2–3 = kräftiges Bokeh. tiefe = scharfer Bereich (Anteil am Abstand)
  fokus(ziel=null,{blende,tiefe}={}){this._fok=ziel;if(blende!==undefined)this._bild.blende=blende;if(tiefe!==undefined)this._bild.tiefe=tiefe;return this}
  // Farbstimmung: neugier spannung lustig dunkel warm kalt alt neutral, dazu Feinwerte {belichtung,kontrast,saett,vignette,bloom,korn,ao,…}
  look(name,mehr={}){this._look=name;this._mehr=mehr;for(const k of ['bloom','korn','ao','vignette','kontakt','aoRadius'])if(mehr[k]!==undefined)this._bild[k]=mehr[k];return this}
  // Höhennebel/Dunst: dichte je m, hoehe = Oberkante des dichten Bereichs, abfall je m darüber, sonne = Gegenlichtschein
  dunst(farbe='#cfe0ec',{dichte=.03,hoehe=0,abfall=.35,sonne=.5,max=1,sonnenfarbe}={}){this._bild.dunst=farbe?{farbe,dichte,hoehe,abfall,sonne,max,sonnenfarbe}:null;return this}
  // Überblendung zu einer Farbe (Blitz, Schwarzblende): im Tick rufen
  blende(farbe,anteil){const c=new T.Color(farbe).getRGB({r:0,g:0,b:0},T.SRGBColorSpace);this._bild.blenden=[c.r,c.g,c.b,anteil];return this}
  // Bild mit Nachbearbeitung auf die Leinwand
  zeichne(t=0,tg=t){const s=this.s,c=this.cam;for(const e of this.effekte)e.setze(t);s.updateMatrixWorld(true);c.updateMatrixWorld();let vorn=false;s.traverse(o=>{if(o.material)flachMachen(o.material);if(o.layers.mask===2)vorn=true});if(this._probe){this._probe.visible=s.environment===this._pm;this._probe.intensity=s.environmentIntensity}
    const p=V(),f=this._fok;if(f)f.isObject3D?f.getWorldPosition(p):p.set(...(f.isVector3?f.toArray():f));else p.copy(this._ziel);const d=c.getWorldDirection(V()),fo=Math.max(.05,p.sub(c.getWorldPosition(V())).dot(d));let sonne=null;
    if(this.sonne){sonne=this.sonne.getWorldPosition(V()).sub(this.sonne.target.getWorldPosition(V())).normalize();if(this._sonnenRichtung)this._sonnenRichtung.value.copy(sonne)}this._uhr.value=t;
    if(this._auf){const r=V(1,0,0).applyQuaternion(c.quaternion);this._auf.target.position.copy(this._ziel);this._auf.position.copy(this._ziel).addScaledVector(d,-3).addScaledVector(r,-1.1).add(V(0,1.1,0))}
    if(this.kante&&this.sonne){const r=V(1,0,0).applyQuaternion(c.quaternion),se=Math.sign(r.dot(sonne))||1;this.kante.target.position.copy(this._ziel);this.kante.position.copy(this._ziel).addScaledVector(d,3).addScaledVector(r,-se*2.6).add(V(0,2.2,0))}
    if(this._teilU){const U=this._teilU,k=this.sonne;U.uS.value.copy(sonne||V(.3,.8,.5)).transformDirection(c.matrixWorldInverse);if(k)U.uSF.value.set(k.color.r,k.color.g,k.color.b).multiplyScalar(k.intensity*.30);U.uU.value.setScalar(.75*s.environmentIntensity)}
    Nachbild.fuer(this.r,this.W,this.H).zeichne(s,c,{look:this._look||this.stimmung,lookMehr:this._mehr,fokus:fo,sonne,t:tg,vorn,...this._bild,wisch:this._wisch})}
}
// Effekte als Methoden: b.rauch b.feuer b.explosion b.funken b.spritzer b.regen b.schneefall b.staub b.staubwolke b.konfetti b.strahl b.nebel b.teilchen
Object.assign(Buehne.prototype,EFFEKTE,{teilchen(n,art,fn,o){return teilchen(this,n,art,fn,o)}});