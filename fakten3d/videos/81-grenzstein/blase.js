// Comic-Blase: eine zweite Welt (Bild 1) wird gerechnet und auf eine Fläche gelegt, die den ganzen Bildschirm füllen oder über einem Kopf schweben kann
import {T,V,Buehne,lerp,clamp,stufe,zufall} from 'fakten3d';import {Nachbild} from '/engine/nachbild.js';import {bild1} from './bild1.js';
const CR='#fff7e6',DU='#2a211c';
export async function blase(b){const W=b.W,H=b.H,c=new Buehne(b.r,W,H);c.stimmung=b.stimmung;c._nr=b._nr;c.dauer=9;c.zeit=()=>0;c.worte=()=>[];const B1=bild1(c);await c.bereit();
  const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4,depthBuffer:true,generateMipmaps:false});rt.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);
  const seite=W/H,U={tB:{value:rt.texture},tD:{value:rt.depthTexture},rund:{value:0},zt:{value:0},nf:{value:new T.Vector2()},fk:{value:2},px:{value:new T.Vector2(1/W,1/H)},seite:{value:seite},ry:{value:.315},cy:{value:.045}};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:true,toneMapped:false,uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tB,tD;uniform float rund,zt,fk,seite,ry,cy;uniform vec2 nf,px;
   float zv(vec2 p){float d=texture2D(tD,p).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
   float coc(float z){float d=1.-fk/z;return min(max(0.,abs(d)-.09)*(d<0.?8.:18.),15.);}
   vec3 bild(vec2 p){float z=zv(p),k=coc(z);vec3 s=texture2D(tB,p).rgb;float w=1.;for(int i=0;i<26;i++){float r=sqrt((float(i)+.5)/26.),a=float(i)*2.39996;vec2 q=p+vec2(cos(a),sin(a))*r*vec2(.0078,.0078*seite)*.9;float kq=coc(zv(q));float g=smoothstep(r*15.-1.5,r*15.+1.5,min(kq,max(k,kq*.0+k)));s+=min(texture2D(tB,q).rgb,vec3(8.))*g;w+=g;}return s/w;}
   void main(){float r=rund;vec2 p=vec2((u.x-.5)*seite,u.y-.5-cy*r);float rx=mix(seite*.78,seite*.485,r),h=mix(.78,ry,r),n=mix(9.,2.5,r);float a=atan(p.y/h,p.x/rx);
     float k=pow(pow(abs(p.x)/rx,n)+pow(abs(p.y)/h,n),1./n);float amp=.075*smoothstep(.0,.5,r);k+=amp*(1.-abs(sin(a*5.5+.3*sin(zt*1.3))))+.012*r*sin(a*3.+zt*5.);
     float f=fwidth(k)+1e-5;float al=1.-smoothstep(1.-f,1.+f,k);if(al<.004)discard;float bw=.075*smoothstep(0.,.35,r),dk=.022*smoothstep(0.,.35,r);
     vec3 c=bild(u);float rand=smoothstep(1.-bw-f,1.-bw+f,k)*step(.001,r);c=mix(c,vec3(1.35,1.27,1.12),rand);float ko=smoothstep(1.-dk-f,1.-dk+f,k)*step(.001,r);c=mix(c,vec3(.030,.022,.017),ko);float ki=smoothstep(f*1.5,0.,abs(k-(1.-bw)))*step(.001,r);c=mix(c,vec3(.05,.035,.03),ki*.6);gl_FragColor=vec4(c,al);}`});
  const q=new T.Mesh(new T.PlaneGeometry(1,1),m);q.frustumCulled=false;q.renderOrder=30;b.s.add(q);
  // drei Punkte zum Kopf
  const pt=[0,1,2].map(()=>{const g=new T.Group();for(const [r,f,z] of [[1,DU,0],[.82,'#fff4dc',.002]]){const mt=new T.MeshBasicMaterial({color:f,toneMapped:false,fog:false});const o=new T.Mesh(new T.CircleGeometry(r,40),mt);o.position.z=z;g.add(o)}b.s.add(g);g.visible=false;return g});
  const O={B1,c,q,U,pt};O.zeichen=u=>B1.tr.zeichen.forEach(z=>z.traverse(o=>{if(o.material){o.material.transparent=true;o.material.opacity=u}o.visible=u>.02}));
  // Innenbild zur Innenzeit ti rechnen
  O.rechne=ti=>{B1.tick(ti);c.weltTicks?.forEach(f=>f(ti));B1.tick(ti);B1.kam(ti);const P=Nachbild.prototype,alt=P.zeichne;P.zeichne=function(s,cam,o){const r=b.r,za=r.getRenderTarget(),st=[r.toneMapping,r.autoClear];r.toneMapping=T.NoToneMapping;r.autoClear=true;const lm=cam.layers.mask;cam.layers.set(0);r.setRenderTarget(rt);r.render(s,cam);cam.layers.mask=lm;r.setRenderTarget(za);[r.toneMapping,r.autoClear]=st;U.nf.value.set(cam.near,cam.far);U.fk.value=o.fokus||2};try{c.zeichne(ti,ti)}finally{P.zeichne=alt}};
  // voll 1 = füllt das Bild der Kamera, 0 = schwebt bei ort (Mitte der Form) mit Höhe hoch. rund = Form
  O.lege=(t,{voll=0,rund=1,ort=[0,2.7,0],hoch=2.3,skal=1}={})=>{const k=b.cam;k.updateMatrixWorld(true);const d=.42,hv=2*d*Math.tan(k.fov*Math.PI/360),z=V(0,0,-d).applyMatrix4(k.matrixWorld);U.rund.value=rund;U.zt.value=t;
    // Blick in Kamerarichtung, Größe und Ort im Sichtraum mischen (Bildschirmgröße weich)
    const A=V(...ort).applyMatrix4(k.matrixWorldInverse),da=-A.z,sa=hoch*skal/(2*da*Math.tan(k.fov*Math.PI/360)),va=[A.x/(da),A.y/(da)-U.cy.value*rund*hoch*skal/da];const e=voll,s=sa*Math.pow(1/sa,e),dd=Math.exp(lerp(Math.log(da),Math.log(d),e)),x=va[0]*(1-e)*dd,y=va[1]*(1-e)*dd;q.position.set(x,y,-dd).applyMatrix4(k.matrixWorld);q.quaternion.copy(k.quaternion);const hh=s*2*dd*Math.tan(k.fov*Math.PI/360);q.scale.set(hh*seite,hh,1)};
  O.punkte=(L,skal)=>pt.forEach((g,i)=>{const [p,r]=L[i],s=skal[i];g.visible=s>.01;g.position.set(...p);g.quaternion.copy(b.cam.quaternion);g.scale.setScalar(r*Math.max(.001,s))});
  return O}
