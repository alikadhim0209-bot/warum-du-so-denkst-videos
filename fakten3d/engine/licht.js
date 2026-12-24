// Lichtkern: Filmkurve, weiche Schatten (PCSS), Umgebungslicht aus HDRI. Wird von buehne.js und nachbild.js benutzt.
import * as T from 'three';
import {EXRLoader} from 'three/addons/loaders/EXRLoader.js';
// ---------- Filmkurve (Lottes, umkehrbar): f(x)=x^a/(x^a*b+c) ----------
const a=1.22,mi=.18,mo=.205,mx=8,pm=mi**a,px=mx**a,b=(px*mo-pm)/((px-pm)*mo),c=(px*pm-px*pm*mo)/((px-pm)*mo);
export const TON={a,b,c,max:.93,f:x=>{const q=Math.pow(Math.max(0,x),a);return q/(q*b+c)},inv:y=>{y=Math.min(.93,Math.max(0,y));return Math.pow(y*c/(1-y*b),1/a)}};
// Farbe so vorverzerren, dass sie nach der Filmkurve wieder wie angegeben aussieht
export const vorTon=k=>{k.r=TON.inv(k.r);k.g=TON.inv(k.g);k.b=TON.inv(k.b);return k};
const C=T.ShaderChunk;
C.tonemapping_fragment=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#elif defined( FLACH )
	{ vec3 q = clamp( gl_FragColor.rgb, 0., ${TON.max.toFixed(3)} ); gl_FragColor.rgb = pow( q * ${c.toFixed(6)} / ( 1. - q * ${b.toFixed(6)} ), vec3( ${(1/a).toFixed(6)} ) );
	#ifdef GLUT
		gl_FragColor.rgb *= GLUT;
	#endif
	}
#else
	gl_FragColor.rgb = min( gl_FragColor.rgb, vec3( 40. ) );
#endif`;
// Beim Rendern in den HDR-Puffer: Material mit toneMapped:false als FLACH kennzeichnen
export const flachMachen=o=>{const f=m=>{if(m.toneMapped===false&&!m.isShaderMaterial&&!(m.defines&&'FLACH' in m.defines)){m.defines={...(m.defines||{}),FLACH:''};if(m.userData.glut)m.defines.GLUT=m.userData.glut.toFixed(2);m.needsUpdate=true}};Array.isArray(o)?o.forEach(f):f(o)};
// ---------- Schatten: Halbschatten wächst mit dem Abstand (PCSS). shadow.radius<0: |radius| = uv je Tiefeneinheit; >=0: feste Weichheit in Texeln ----------
{const s=C.shadowmap_pars_fragment,i=s.indexOf('float getShadow('),j=s.indexOf('vec2 cubeToUV(');if(i<0||j<0)throw new Error('three-Version: shadowmap_pars_fragment passt nicht');
C.shadowmap_pars_fragment=s.slice(0,i)+`
#ifdef HAARKARTEN
#define ST_A 2
#define ST_B 4
#else
#define ST_A 4
#define ST_B 8
#endif
#if defined( EIGENMITTEL ) || defined( HAARKARTEN )
#define ST_E 0.
#else
#define ST_E .00004
#define ST_STOFF
#endif
	float stS(sampler2D m,vec2 p){return unpackRGBAToDepth(texelFetch(m,clamp(ivec2(p),ivec2(0),textureSize(m,0)-1),0));}
	float schattenRoh( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		vec3 q=shadowCoord.xyz/shadowCoord.w;q.z+=shadowBias;
		if(q.x<=0.||q.x>=1.||q.y<=0.||q.y>=1.||q.z>=1.)return 1.;
		float tx=1./shadowMapSize.x;
		ivec2 vq=ivec2(gl_FragCoord.xy);float vi=float((vq.x&1)+2*(vq.y&1)),vr=(vi+.5)*.25;/* 2x2-Block ergänzt sich zu 32 Proben, bei Haarkarten zu 16 (alle Stoffe mitteln darüber) */
		float n=(fract(52.9829189*fract(dot(vec2(vq>>1),vec2(.06711056,.00583715))))+vi*.2360680)*6.2831853;
		vec2 r0=vec2(cos(n),sin(n)),r=r0;const mat2 G=mat2(-.7373688,.6754903,-.6754903,-.7373688);
		float R=shadowRadius*tx;vec2 pt=q.xy*shadowMapSize;
		if(shadowRadius<0.){
			float S=min(-shadowRadius*.055,.035);float d=0.,k=0.;{float z=stS(shadowMap,pt);if(z<q.z-.00004){d=z;k=1.;}}/* Mitte zählt immer: keine hellen Einzelpunkte im Schatten */
			for(int i=0;i<ST_A;i++){r=G*r;float z=stS(shadowMap,pt+r*sqrt((float(i)+.06+vr*.5)/float(ST_A))*(S*shadowMapSize.x));if(z<q.z-.00004){d+=z;k+=1.;}}
			// Nachbarpunkte der 2x2-Gruppe mitfragen: sonst bleiben im Halbschatten einzelne helle Punkte stehen
			float w=k>.5?q.z-d/k:0.;
			#ifdef ST_STOFF
			float nw=max(abs(dFdx(w)),abs(dFdy(w)));if(k<.5){if(nw<=0.)return 1.;w=min(nw,.5);}
			#else
			if(k<.5)return 1.;
			#endif
			R=clamp(w*-shadowRadius,tx*1.3,S);
			if(k>float(ST_A)+.5&&w*-shadowRadius>S*2.)return 1.-shadowIntensity;
		}
		float s=0.;r=r0;
		for(int i=0;i<ST_B;i++){r=G*r;s+=step(q.z-ST_E,stS(shadowMap,pt+r*sqrt((float(i)+vr)/float(ST_B))*(R*shadowMapSize.x)));}
		s/=float(ST_B);s=s*s*(3.-2.*s)*.5+s*.5;
		return mix(1.,s,shadowIntensity);
	}
	// Mittel über den 2x2-Block für alle Stoffe; Haut und Haar (EIGENMITTEL, HAARKARTEN) mitteln selbst
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float s=schattenRoh(shadowMap,shadowMapSize,shadowIntensity,shadowBias,shadowRadius,shadowCoord);
		#ifdef ST_STOFF
		vec2 vk=.5-vec2(ivec2(gl_FragCoord.xy)&1);s+=dFdx(s)*vk.x;s+=dFdy(s)*vk.y;s=clamp(s,0.,1.);
		#endif
		return s;
	}
	`+s.slice(j);}
// Diffuses Umgebungslicht kommt aus Kugelfunktionen (LightProbe) statt aus der Umgebungskarte: gleiches Bild, deutlich billiger
C.envmap_physical_pars_fragment=C.envmap_physical_pars_fragment.replace('#ifdef ENVMAP_TYPE_CUBE_UV','#if defined( USE_LIGHT_PROBES )\n\t\t\treturn vec3( 0.0 );\n\t\t#elif defined( ENVMAP_TYPE_CUBE_UV )');
// Schatten nur dort rechnen, wo das Licht überhaupt auftrifft
{const k='directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap';if(!C.lights_fragment_begin.includes(k))throw new Error('three-Version: lights_fragment_begin passt nicht');C.lights_fragment_begin=C.lights_fragment_begin.replace(k,'directLight.color *= ( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap');
// Kantenlicht (negative Stärke als Kennzeichen) trifft keine nach oben zeigenden Flächen – sonst blendet der Boden
const g='getDirectionalLightInfo( directionalLight, directLight );';if(!C.lights_fragment_begin.includes(g))throw new Error('three-Version: Richtungslicht passt nicht');C.lights_fragment_begin=C.lights_fragment_begin.replace(g,g+'\n\t\tif( directLight.color.r < 0.0 ) directLight.color *= -1.0 + smoothstep( 0.45, 0.85, inverseTransformDirection( geometryNormal, viewMatrix ).y );');}
// Sehr raue Flächen spiegeln nur noch Weichlicht: Kugelfunktion statt zwei Abtastungen der Umgebungskarte
{const k='radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );';if(!C.lights_fragment_maps.includes(k))throw new Error('three-Version: lights_fragment_maps passt nicht');C.lights_fragment_maps=C.lights_fragment_maps.replace(k,`#if defined( USE_LIGHT_PROBES ) && defined( ENVMAP_TYPE_CUBE_UV )
			if( material.roughness > 0.74 ){ vec3 rv = normalize( mix( reflect( - geometryViewDir, geometryNormal ), geometryNormal, material.roughness * material.roughness ) ); radiance += max( shGetIrradianceAt( inverseTransformDirection( rv, viewMatrix ), lightProbe ), vec3( 0. ) ) * RECIPROCAL_PI; } else
		#endif
		`+k);}
// ---------- HDRI ----------
const NAMEN={park:'park',studio:'studio',sonnenuntergang:'sunset',sonnenaufgang:'sunrise',daemmerung:'dawn',nacht:'night',himmel:'sky',wald:'forest',stadt:'city',bruecke:'bridge',venedig:'venice',promenade:'esplanade',wohnung:'apartment',halle:'hall',lobby:'lobby',labor:'lab',werkstatt:'workshop',lager:'warehouse'};
export const UMGEBUNGEN=Object.keys(NAMEN);
const lager=new Map(),basis=new URL('./daten/hdri/',import.meta.url).href;
export function ladeHdri(r,name){if(lager.has(name))return lager.get(name);const d=NAMEN[name];if(!d)throw new Error(`Umgebung "${name}" gibt es nicht: ${UMGEBUNGEN.join(', ')}`);
  const p=(async()=>{const buf=await(await fetch(basis+d+'.exr')).arrayBuffer(),e=new EXRLoader().setDataType(T.FloatType).parse(buf),W=e.width,H=e.height,D=e.data,n=e.format===T.RGBAFormat?4:3;
    // Mittelwert (raumwinkelgewichtet), Sonne kappen (das Führungslicht liefert die Bühne), auf einheitliche Helligkeit normieren
    let su=0,ws=0;const L=new Float32Array(W*H);for(let y=0;y<H;y++){const w=Math.sin((y+.5)/H*Math.PI);for(let x=0;x<W;x++){const i=(y*W+x)*n,l=.2126*D[i]+.7152*D[i+1]+.0722*D[i+2];L[y*W+x]=l;su+=Math.min(l,50)*w;ws+=w}}const m=su/ws;
    const kap=14*m;
    // Die verkleinerten HDRIs haben um Sonne und Lampen negative Werte (Überschwinger des Filters): auf Glas und Chrom sonst gelbgrüne oder schwarze Punkte. Aus einem gesunden Nachbarn (ab 5x5) füllen
    {const krank=[],blau=i=>D[i+2]>m&&D[i]+D[i+1]<.05*D[i+2]/* Sonnenkern ohne Rot und Grün */;for(let q=0;q<W*H;q++){const i=q*n;if(D[i]<0||D[i+1]<0||D[i+2]<0||blau(i))krank.push(q)}const neu=krank.map(q=>{const x=q%W,y=q/W|0,N=[];if(!blau(q*n)&&Math.min(D[q*n],D[q*n+1],D[q*n+2])>-.05*m)return[0,1,2].map(j=>Math.max(0,D[q*n+j]));
      for(let R=2;R<8&&N.length<8;R++){N.length=0;for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const Y=y+v;if(Y<0||Y>=H)continue;const p=Y*W+(x+u+W)%W,i=p*n;if(D[i]>=0&&D[i+1]>=0&&D[i+2]>=0&&!blau(i))N.push(p)}}
      /* unteres Viertel: mitten in der Sonne hell, an Kanten der dunklen Seite gleich */const p=N.sort((a,b)=>L[a]-L[b])[N.length>>2];return p===undefined?[0,0,0]:[0,1,2].map(j=>D[p*n+j])});
      krank.forEach((q,a)=>{const i=q*n;for(let j=0;j<3;j++)D[i+j]=neu[a][j];L[q]=.2126*D[i]+.7152*D[i+1]+.0722*D[i+2]})}
    let s2=0;const o=new Float32Array(W*H*4);
    for(let y=0;y<H;y++){const th=(y+.5)/H*Math.PI,w=Math.sin(th);for(let x=0;x<W;x++){const q=y*W+x,i=q*n,l=L[q],k=l>kap?kap/l*(1+.25*Math.log2(l/kap)):1;for(let j=0;j<3;j++)o[q*4+j]=D[i+j]*k;o[q*4+3]=1;s2+=l*k*w}}
    const f=({night:.26,sunset:.8,dawn:.8,sunrise:.85}[d]??1)/(s2/ws),mf=[0,0,0];let mw=0;for(let y=H>>1;y<H;y++){const w=Math.sin((y+.5)/H*Math.PI);for(let x=0;x<W;x++){const i=(y*W+x)*4;for(let j=0;j<3;j++)mf[j]+=o[i+j]*w;mw+=w}}
    // Weißabgleich zur Hälfte (Stimmungs-HDRIs fast gar nicht), Bodenhälfte entsättigen: der echte Boden der Szene hat eine andere Farbe
    const ml=(.2126*mf[0]+.7152*mf[1]+.0722*mf[2]),wa={sunset:.15,night:.25,dawn:.3,sunrise:.3}[d]??.8,wb=mf.map(v=>Math.pow(ml/v,wa)*f);
    for(let y=0;y<H;y++){const u=Math.min(1,Math.max(0,(H*.49-y)/(H*.06)))*.8;for(let x=0;x<W;x++){const i=(y*W+x)*4;let r=o[i]*wb[0],g=o[i+1]*wb[1],b=o[i+2]*wb[2];const l=.2126*r+.7152*g+.0722*b,he=Math.min(1,Math.max(0,L[y*W+x]/kap-.12)*2.5);/* ausgefressene Sonne: im Bild farblos, nach Weißabgleich sonst violett */r+=(l*1.05-r)*he;g+=(l-g)*he;b+=(l*.86-b)*he;o[i]=r+(l*1.03-r)*u;o[i+1]=g+(l-g)*u;o[i+2]=b+(l*.94-b)*u}}
    // EXRLoader: Zeile 0 = unten
    const t=new T.DataTexture(o,W,H,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.colorSpace=T.LinearSRGBColorSpace;t.needsUpdate=true;
    // Kugelfunktionen
    const sh=new T.SphericalHarmonics3(),ba=[0,0,0,0,0,0,0,0,0],v=new T.Vector3(),c3=sh.coefficients;let hell=[0,0,0,-1];for(let y=0;y<H;y+=2){const th=Math.PI*(y+.5)/H,w=Math.sin(th);for(let x=0;x<W;x+=2){const ph=((x+.5)/W-.5)*2*Math.PI;/* uv.x=atan(z,x)/2pi+.5, uv.y=asin(y)/pi+.5 */v.set(Math.cos(ph)*w,-Math.cos(th),Math.sin(ph)*w);const q=(y*W+x)*4;T.SphericalHarmonics3.getBasisAt(v,ba);const dw=w*(2*Math.PI/W*2)*(Math.PI/H*2);for(let j=0;j<9;j++){c3[j].x+=o[q]*ba[j]*dw;c3[j].y+=o[q+1]*ba[j]*dw;c3[j].z+=o[q+2]*ba[j]*dw}const l=L[y*W+x];if(l>hell[3]&&v.y>-.1)hell=[v.x,v.y,v.z,l]}}
    const g=new T.PMREMGenerator(r),pm=g.fromEquirectangular(t).texture;g.dispose();
    return{name,pmrem:pm,equi:t,sh,sonne:new T.Vector3(hell[0],hell[1],hell[2])}})();lager.set(name,p);return p}
// SH um die Hochachse drehen (Winkel w wie environmentRotation.y)
export function shDrehen(sh,w){const c=Math.cos(w),s=Math.sin(w),q=sh.coefficients,o=new T.SphericalHarmonics3(),p=o.coefficients;
  // numerisch über Stützrichtungen neu projizieren
  const N=64,B=[],v=new T.Vector3(),ba=new Array(9).fill(0);const acc=Array.from({length:9},()=>new T.Vector3());for(let i=0;i<N*8;i++){const y=1-2*(i+.5)/(N*8),r=Math.sqrt(1-y*y),ph=i*2.39996323;v.set(Math.cos(ph)*r,y,Math.sin(ph)*r);T.SphericalHarmonics3.getBasisAt(new T.Vector3(c*v.x-s*v.z,v.y,s*v.x+c*v.z),ba);const val=new T.Vector3();for(let j=0;j<9;j++)val.addScaledVector(q[j],ba[j]);T.SphericalHarmonics3.getBasisAt(v,ba);for(let j=0;j<9;j++)acc[j].addScaledVector(val,ba[j]*4*Math.PI/(N*8))}for(let j=0;j<9;j++)p[j].copy(acc[j]);return o}
