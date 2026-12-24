// Autobahn als Kulissenteile: Fahrbahn mit Markierungen und Koernung, Leitwand, Laermschutzwand, Wiese, Leitplanke, Schilderbruecke
// Strasse laeuft entlang x, y=0 ist die Fahrbahn. Alle Farben sind Anzeigefarben (siehe himmel.js).
import * as THREE from 'three';
import { rng } from './engine.js';
import { stoff, viereck, leinwand, GEMEINSAM, RUECKWAERTS } from './himmel.js';

const V3 = THREE.Vector3,
  LEER = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); // Fleckenkarte ohne Flecken
LEER.needsUpdate = true;
const rgb = (h) => new V3(((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255);
const glsl = (h) => {
  const v = rgb(h);
  return `vec3(${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)})`;
};
// Deckung eines Streifens a..b bzw. einer Strichfolge, exakt ueber die Bildpunktgroesse gemittelt (flimmert in der Ferne nicht)
const LINIEN = /* glsl */ `
float streif(float v, float h, float a, float b){ return clamp((min(b,v+h)-max(a,v-h))/(2.*h),0.,1.); }
float folge(float v, float h, float periode, float start, float lang){
  if(periode<=0.) return 1.;
  if(h>periode*.45) return lang/periode;
  float q = mod(v-start+periode*.5, periode)-periode*.5;
  return clamp(streif(q,h,0.,lang)+streif(q-periode,h,0.,lang)+streif(q+periode,h,0.,lang),0.,1.);
}
vec3 dunst(vec3 c, float fern, vec3 ton, float a, float b, float k){ return mix(c, ton, smoothstep(a,b,fern)*k); }`;
// Splitt im Asphalt: eckige Steinchen verschiedener Groesse und Helligkeit, daneben kleine schwarze Loecher.
// Ergebnis: x = Stein hell (0..1), y = Loch dunkel (0..1)
const SPLITT = /* glsl */ `
vec2 stein(vec2 p){ p+=vec2(rausch(p*.8),rausch(p*.8+50.))*.9; vec2 i=floor(p), f=fract(p); float s=0., t=0.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), z=zuf2(i+g); float h=zuf(i+g+7.), r=.23+.27*h, a=z.x*6.3, c=cos(a), n=sin(a);
    vec2 d=g+.12+.76*z-f, e=abs(vec2(c*d.x+n*d.y,-n*d.x+c*d.y)); float q=max(e.x+e.y*.45,e.y*1.15+e.x*.2);
    s=max(s,(1.-smoothstep(r-.08,r+.04,q))*(.42+.58*z.y));
    float k=zuf(i+g+3.); t=max(t,(1.-smoothstep(.05,.17,length(d-(r+.06)*vec2(cos(k*40.),sin(k*40.)))))*step(.35,k)); }
  return vec2(s, t*(1.-s)); }`;

export function fahrbahn(
  kulisse,
  { x = [-900, 900], z = [-7, 30], linien = [], ordnung, korn = null, mulde = null, dunst = [40, 330, 0.8], ton = 0xc9d8e2 },
) {
  // linien: {z:[a,b], farbe, periode, start, lang, deckung}
  const n = linien.length,
    uniforms = {
      lz: { value: linien.map((l) => new THREE.Vector4(l.z[0], l.z[1], l.periode ?? 0, l.start ?? 0)) },
      lf: { value: linien.map((l) => new THREE.Vector4(...rgb(l.farbe ?? 0xf6f6f6).toArray(), l.deckung ?? 0.96)) },
      ll: { value: linien.map((l) => l.lang ?? 0) },
      kornAb: { value: korn?.ab ?? 0 },
      schiefe: { value: 0 }, // Kornkante steigt nach rechts um so viele Bildpunkte je Bildbreite
      fleck: { value: LEER },
      fleckKraft: { value: 1 },
      fleckH: { value: new THREE.Matrix3() }, // Boden -> Punkt der Fleckenkarte (0..1)
      kornKraft: { value: 1 },
      kornAnlauf: { value: new THREE.Vector2(1, 100) }, // Kornstaerke am Anfang (Anteil) und Weg bis zur vollen Staerke in Bildpunkten
      kornForm: { value: new THREE.Vector2(1, 1) }, // Streckung der Koerner laengs, quer
      aufhellung: { value: new THREE.Vector3() }, // Zuschlag zum Asphaltton (0..255)
      unten: { value: 0 }, // zusaetzlich ganz vorn im Bild (0..255)
      schraeg: { value: new THREE.Vector3() }, // Linien leicht verdreht: Steigung, Drehpunkt x, Versatz
    };
  const m = kulisse.dazu(
    viereck([x[0], 0, z[1]], [x[1], 0, z[1]], [x[1], 0, z[0]], [x[0], 0, z[0]], 60, 1),
    stoff({
      auge: kulisse.auge,
      uniforms,
      kopf: `${LINIEN} ${korn ? SPLITT : ''} uniform vec4 lz[${n}], lf[${n}]; uniform float ll[${n}], kornAb, kornKraft; uniform vec2 kornForm, kornAnlauf; uniform vec3 aufhellung, schraeg; uniform float unten, schiefe; uniform sampler2D fleck; uniform float fleckKraft; uniform mat3 fleckH;`,
      misch: `
      float hx=max(fwidth(w.x)*.5,1e-4), hz=max(fwidth(w.z)*.5,1e-4), sy=1280.*(1.-gl_FragCoord.y/bild.y), sx=gl_FragCoord.x/bild.x-.5;
      float m1=rausch(w.xz*vec2(.055,.5)), m2=rausch(w.xz*vec2(.9,1.7)+31.);
      c.rgb=${glsl(0xa5a3af)}+aufhellung/255.+vec3((m1-.5)*.028+(m2-.5)*.014*smoothstep(30.,6.,fern)+(rausch(w.xz*vec2(2.1,4.3)+17.)-.5)*.016*smoothstep(14.,4.,fern));
      ${mulde ? `c.rgb=mix(c.rgb, ${glsl(mulde.farbe)}, smoothstep(${mulde.z[1].toFixed(2)},${mulde.z[0].toFixed(2)},w.z)*${mulde.k ?? 0.5});` : ''}
      ${
        korn
          ? `// vorne im Bild wird der Belag koernig und dunkler
      float nah=smoothstep(860.,1000.,sy), ab=kornAb-schiefe*sx, g=smoothstep(ab-12.,ab+45.,sy+(rausch(w.xz*7.)-.5)*30.+(rausch(w.xz*1.3)-.5)*50.);
      c.rgb=mix(c.rgb, ${glsl(0x9a98a4)}+aufhellung/255., nah);
      if(g>0.){ vec2 p=w.xz/(${korn.mass.toFixed(4)}*kornForm); vec2 s=stein(p), t=stein(p*1.75+19.); float voll=smoothstep(ab,ab+140.,sy);
      vec3 grund=mix(${glsl(0x8a8894)}, ${glsl(0x656070)}, smoothstep(ab,1200.,sy));
      vec3 k=mix(grund, mix(${glsl(0xc6c4ce)},${glsl(0xd6d2dc)},voll), max(s.x,t.x*.45));
      k-=vec3(.5,.49,.47)*max(s.y,t.y*.55)*mix(.5,1.,voll); k=mix(mix(${glsl(0x9997a3)},${glsl(0x706c79)},smoothstep(ab,1250.,sy)),k,kornKraft*mix(kornAnlauf.x,1.,smoothstep(ab+20.,ab+20.+kornAnlauf.y,sy)))+aufhellung/255.; k+=unten/255.*smoothstep(1040.,1240.,sy)+(rausch(w.xz*3.1)-.5)*.07;
      // einzelne gelbgruene und violette Stellen im Splitt
      k+=vec3(.007,.014,-.017)*smoothstep(.76,.9,rausch(w.xz*vec2(9.,12.)+60.))+vec3(.006,-.008,.005)*(rausch(w.xz*vec2(6.,9.)+80.)-.45);
      c.rgb=mix(c.rgb, k, g); }`
          : ''
      }
      vec3 fq=fleckH*vec3(w.xz,1.); vec2 fu=fq.xy/fq.z, fa=abs(fu-.5);
      if(fq.z>0.) c.rgb+=(texture2D(fleck,clamp(fu,.02,.98)).r-128./255.)*.25*smoothstep(.62,.5,max(fa.x,fa.y))*fleckKraft;
      float zl=w.z+schraeg.x*(w.x-schraeg.y)+schraeg.z;
      for(int i=0;i<${n};i++){ float a=streif(zl,hz,lz[i].x,lz[i].y)*folge(w.x,hx,lz[i].z,lz[i].w,ll[i]); c.rgb=mix(c.rgb, lf[i].rgb, a*lf[i].a); }
      c.rgb=dunst(c.rgb,fern,${glsl(ton)},${dunst.map((v) => (+v).toFixed(2)).join(',')});`,
    }),
    ordnung,
  );
  m.userData.kornAb = uniforms.kornAb;
  m.userData.kornKraft = uniforms.kornKraft;
  m.userData.unten = uniforms.unten;
  for (const q of ['kornForm', 'kornAnlauf', 'aufhellung', 'schraeg']) m.userData[q] = uniforms[q].value;
  m.userData.schiefe = uniforms.schiefe;
  // Fleckenkarte aus fleckenkarte() auflegen, null = keine
  m.userData.flecken = (karte, kraft = 1) => {
    uniforms.fleckKraft.value = kraft;
    uniforms.fleck.value = karte?.tex ?? LEER;
    if (karte) uniforms.fleckH.value.copy(karte.H);
  };
  // Strichfolge i verschieben / umteilen
  m.userData.strich = (i, { periode, start, lang }) => {
    if (periode !== undefined) uniforms.lz.value[i].z = periode;
    if (start !== undefined) uniforms.lz.value[i].w = start;
    if (lang !== undefined) uniforms.ll.value[i] = lang;
  };
  // Farbe der Linie i zwischen zwei Toenen mischen
  m.userData.tonung = (i, a, b, k) => {
    const v = rgb(a).lerp(rgb(b), k);
    uniforms.lf.value[i].set(v.x, v.y, v.z, uniforms.lf.value[i].w);
  };
  return m;
}

// Fleckenkarte: grossflaechige helle und dunkle Stellen im Belag. blick und box = Bezugsansicht und ihr Ausschnitt [x0,y0,x1,y1],
// zeilen = Helligkeitszuschlaege (0..255) auf einem groben Raster darin; sie kleben am Boden, wandern also mit der Kamera mit
export function fleckenkarte(blick, [x0, y0, x1, y1], zeilen) {
  const W = zeilen.map((z) => z.trim().split(/\s+/).map(Number)),
    [nx, ny] = [W[0].length, W.length],
    k = document.createElement('canvas');
  [k.width, k.height] = [nx, ny];
  const g = k.getContext('2d'),
    im = g.createImageData(nx, ny);
  W.flat().forEach((v, i) => im.data.set([128 + v * 4, 128 + v * 4, 128 + v * 4, 255], i * 4));
  g.putImageData(im, 0, 0);
  const tex = leinwand(nx * 12, ny * 12, (c, b, h) => {
    c.imageSmoothingQuality = 'high';
    c.filter = 'blur(5px)';
    c.drawImage(k, 0, 0, b, h);
    c.globalCompositeOperation = 'destination-over'; // Rand: ohne Unschaerfe auffuellen
    c.filter = 'none';
    c.drawImage(k, 0, 0, b, h);
  });
  // Boden (x, z, 1) -> Bildpunkt der Bezugsansicht -> 0..1 im Ausschnitt
  const zeile = (v) => [v.x, v.z, -v.dot(blick.p)],
    [r, o, t] = [blick.rechts, blick.oben, blick.vor].map(zeile),
    [mx, my] = blick.mitte,
    [b, h] = [x1 - x0, y1 - y0],
    H = new THREE.Matrix3().set(
      ...t.map((v, i) => (blick.f * r[i] + (mx - x0) * v) / b),
      ...t.map((v, i) => v - (-blick.f * o[i] + (my - y0) * v) / h),
      ...t,
    );
  return { tex, H };
}

// Fuge / Reifenspur: weiches dunkles Band entlang eines Linienzugs [[x,z],...]
export function spur(kulisse, punkte, { breite = 0.03, farbe = 0x6d6a78, deckung = 0.55, ordnung, y = 0, aus = 0.2 }) {
  const pos = [],
    uv = [],
    idx = [];
  punkte.forEach(([x, z], i) => {
    const a = punkte[Math.max(0, i - 1)],
      b = punkte[Math.min(punkte.length - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = (-(b[1] - a[1]) / l) * breite,
      nz = ((b[0] - a[0]) / l) * breite;
    pos.push(x + nx, y, z + nz, x - nx, y, z - nz);
    uv.push(i / (punkte.length - 1), 1, i / (punkte.length - 1), 0);
    if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return kulisse.dazu(
    g,
    stoff({
      farbe,
      deckung,
      auge: kulisse.auge,
      misch: `c.a*=(1.-abs(u.y-.5)*2.)*smoothstep(0.,${aus.toFixed(2)}+1e-4,u.x)*smoothstep(1.,1.-${aus.toFixed(2)}-1e-4,u.x)*(.7+.6*rausch(vec2(w.x*3.,1.)));`,
    }),
    ordnung,
  );
}

// Heller Staub, der flach auf der Fahrbahn liegt: Dichte an den Stellen DECKE_X (laengs), zur Wand hin voller
export const DECKE_X = [-9, -12, -15, -18, -21, -25, -30, -36, -42];
export function staubdecke(kulisse, { z = [-6.47, 2], farbe = 0xecebe9, ordnung }) {
  const dichte = { value: DECKE_X.map(() => 0) },
    n = DECKE_X.length;
  const m = kulisse.dazu(
    viereck([-90, 0, z[1]], [-5, 0, z[1]], [-5, 0, z[0]], [-90, 0, z[0]], 40, 1),
    stoff({
      farbe,
      auge: kulisse.auge,
      uniforms: { dichte, zeit: { value: 0 }, kante: { value: -1.7 } },
      kopf: `uniform float dichte[${n}], zeit, kante; const float dx[${n}]=float[${n}](${DECKE_X.map((v) => v.toFixed(1)).join(',')});`,
      misch: `float a=dichte[0]*smoothstep(dx[0]+4.,dx[0],w.x); if(w.x<dx[${n - 1}]) a=dichte[${n - 1}];
      for(int i=0;i<${n - 1};i++) if(w.x<=dx[i]&&w.x>dx[i+1]) a=mix(dichte[i],dichte[i+1],smoothstep(0.,1.,(dx[i]-w.x)/(dx[i]-dx[i+1])));
      a+=(rausch(w.xz*vec2(.28,1.3)+vec2(-zeit*1.6,0.))-.5)*.3*a*(1.-a)*2.;
      c.a=clamp(a,0.,1.)*mix(.06,1.,smoothstep(kante,kante-1.6,w.z))*mix(1.,1.18,smoothstep(-2.8,-5.2,w.z)); c.a=min(c.a,.98); if(c.a<.004) discard;`,
    }),
    ordnung,
  );
  m.userData.dichte = dichte.value;
  m.userData.zeit = m.material.uniforms.zeit;
  m.userData.kante = m.material.uniforms.kante; // z, ab dem der Staub zur Wand hin zunimmt
  return m;
}

// Heller Schleier auf der Fahrbahn; mit ein=[von, bis] gleichmaessig ab dieser Entfernung, sonst rechts einer Bodenlinie z = z0 + steigung * (x - x0); breite = Uebergang je Meter Abstand
export function bodenschleier(
  kulisse,
  { x, z, linie: [x0, z0, steigung], breite = 0.09, farbe = 0xd8d7dc, deckung = 0.95, aus = [10, 14], ein = null, ordnung },
) {
  return kulisse.dazu(
    viereck([x[0], 0, z[1]], [x[1], 0, z[1]], [x[1], 0, z[0]], [x[0], 0, z[0]], 20, 1),
    stoff({
      farbe,
      auge: kulisse.auge,
      misch: ein
        ? `c.a=${deckung.toFixed(2)}*smoothstep(${ein[0].toFixed(1)},${ein[1].toFixed(1)},w.x);`
        : `float q=(w.z-(${z0.toFixed(3)}+${steigung.toFixed(3)}*(w.x-${x0.toFixed(3)})))/(w.x*${breite.toFixed(3)})+(rausch(w.xz*vec2(1.4,2.2))-.5)*.35;
      c.a=${deckung.toFixed(2)}*smoothstep(-.45,.75,q)*smoothstep(${aus[1].toFixed(1)},${aus[0].toFixed(1)},w.x)*(.92+.16*rausch(w.xz*3.)); if(c.a<.004) discard;`,
    }),
    ordnung,
  );
}

// Leitwand aus hellem Beton in der Mitte
// (schreibt als einziges Kulissenteil Tiefe: Autos der Gegenrichtung verschwinden dahinter)
export function leitwand(kulisse, { x = [-900, 900], z = -6.465, h = 0.8, ordnung, ton = 0xdfe6ea, dunst = [60, 320, 0.8] }) {
  const m = kulisse.dazu(
    viereck([x[0], 0, z], [x[1], 0, z], [x[1], h, z + 0.065], [x[0], h, z + 0.065], 60, 1),
    stoff({
      auge: kulisse.auge,
      kopf: LINIEN,
      misch: `float v=w.y/${h.toFixed(3)}; c.rgb=mix(${glsl(0xefede9)},${glsl(0xf7f6f4)},smoothstep(0.,.55,v))+(rausch(w.xy*vec2(.35,2.))-.5)*.012;
      c.rgb=dunst(c.rgb,fern,${glsl(ton)},${dunst.map((q) => (+q).toFixed(2)).join(',')});`,
    }),
    ordnung,
  );
  m.material.depthTest = m.material.depthWrite = true;
  m.material.depthFunc = THREE.AlwaysDepth;
  // tiefe > 0: die Wand schreibt eine feste Entfernung (m) statt ihrer eigenen, damit nahe Wagen immer davor stehen
  m.material.uniforms.tiefe = m.userData.tiefe = { value: 0 };
  m.material.vertexShader = m.material.vertexShader
    .replace('void main', 'uniform float tiefe; void main')
    .replace(/}$/, 'if(tiefe>0.) gl_Position.z=(projectionMatrix[3][2]/tiefe-projectionMatrix[2][2])*gl_Position.w; }');
  return m;
}

// Laermschutzwand: helle Platten zwischen schmalen Pfosten (alle 4,2 m), dunkle Oberkante, kraeftiger Endpfosten
export function laermwand(kulisse, { x0 = -49.5, x1 = -640, z = -32.25, unten = 0.36, oben = 4.43, teilung = 4.2, ordnung }) {
  const nah = { value: 0 }; // 0 = im Dunst, 1 = klar aus der Naehe (kraeftige Pfosten, warmer Beton)
  const m = kulisse.dazu(
    viereck([x1, unten, z], [x0, unten, z], [x0, oben, z], [x1, oben, z], 60, 1),
    stoff({
      auge: kulisse.auge,
      uniforms: { nah },
      kopf: `${LINIEN} uniform float nah;`,
      misch: `float hx=max(fwidth(w.x)*.5,1e-4), hy=max(fwidth(w.y)*.5,1e-4), s=${x0.toFixed(2)}-w.x;
      c.rgb=mix(${glsl(0xf6f4f1)},${glsl(0xf4eeee)},nah)+(rausch(vec2(w.x*2.2,w.y*.25))-.5)*.022+nah*((rausch(vec2(w.x*.3,w.y*.5)+7.)-.5)*vec3(.03,.024,.03)+(zuf(vec2(floor(s/${teilung.toFixed(2)}),3.))-.5)*.016);
      c.rgb=mix(c.rgb, ${glsl(0xe6dfdb)}, folge(s,hx,1.4,.5,.06)*.35*(1.-nah));
      c.rgb=mix(c.rgb, vec3(1.), folge(s,hx,${teilung.toFixed(2)},.42,.2)*nah*.95);
      float p=folge(s,hx,${teilung.toFixed(2)},.25,mix(.12,.17,nah)); c.rgb=mix(c.rgb, mix(${glsl(0x64666c)},${glsl(0x5a5460)},nah), p*.95);
      c.rgb=mix(c.rgb, ${glsl(0xdcd6d2)}, folge(s,hx,${teilung.toFixed(2)},.42,.16)*.6*(1.-nah));
      c.rgb=mix(c.rgb, ${glsl(0x2f4854)}, streif(s,hx,0.,.13+.6*nah)*.95);
      c.rgb=mix(c.rgb, ${glsl(0xf7f7f6)}, streif(s,hx,.13+.6*nah,.42+1.2*nah)*.9);
      c.rgb=mix(c.rgb, ${glsl(0x4a5560)}, streif(s,hx,.42+1.2*nah,.5+1.8*nah)*.9);
      c.rgb=mix(c.rgb, mix(${glsl(0x5d6c6e)},vec3(1.),smoothstep(0.,.3,nah)), streif(w.y,hy,${(oben - 0.07).toFixed(2)}-.12*nah,${(oben + 0.02).toFixed(2)})*.85);
      c.rgb=mix(c.rgb, mix(${glsl(0xc9cfc0)},${glsl(0xc0dfa2)},nah), streif(w.y,hy,${(unten - 0.1).toFixed(2)},${unten.toFixed(2)}+mix(.1,.24,nah))*mix(.6,.95,nah));
      c.rgb=dunst(c.rgb,fern,${glsl(0xe3ebee)},70.,330.,.85*(1.-nah));`,
    }),
    ordnung,
  );
  m.userData.nah = nah;
  return m;
}

// Wiesenflaeche als Vieleck in der Draufsicht: rand = [[x,y,z],...] (faecherfoermig um den ersten Punkt)
export function wiesenflaeche(
  kulisse,
  rand,
  { ordnung, kante = -20.6, hell = 0xc4e892, satt = 0xb3dc80, gelb = 0xdbe4be, weit = [38, 100], dunst = [120, 330, 0.7], aus = null },
) {
  const g = new THREE.BufferGeometry(),
    idx = [];
  for (let i = 2; i < rand.length; i++) idx.push(0, i - 1, i);
  g.setAttribute('position', new THREE.Float32BufferAttribute(rand.flat(), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(rand.length * 2), 2));
  g.setIndex(idx);
  const uniforms = {
    weit: { value: new THREE.Vector2(...weit) },
    rand: { value: new THREE.Vector2(aus?.von ?? 1e4, aus?.bis ?? 2e4) },
    saum: { value: 0.75 },
    hell: { value: rgb(hell) },
    satt: { value: rgb(satt) },
  };
  const m = kulisse.dazu(
    g,
    stoff({
      auge: kulisse.auge,
      uniforms,
      kopf: `${LINIEN} uniform vec2 weit, rand; uniform vec3 hell, satt; uniform float saum;`,
      misch: `float a=rausch(w.xz*vec2(.12,.6)), b=rausch(w.xz*vec2(1.1,3.)), e=rausch(w.xz*vec2(5.,9.));
      c.rgb=mix(hell,satt,a*.75+(b-.5)*.5);
      c.rgb+=((e-.5)*.09)*smoothstep(60.,18.,fern);
      c.rgb=mix(c.rgb,${glsl(gelb)},smoothstep(weit.x,weit.y,fern)*(.75+.25*b));
      // Uebergang zum grauen Randstreifen
      float r=abs(w.z-(${kante.toFixed(2)}))+(rausch(vec2(w.x*2.3,3.))-.5)*.35; c.rgb=mix(${glsl(0x9fae93)},c.rgb,smoothstep(.0,saum,r));
      c.rgb=dunst(c.rgb,fern,${glsl(0xd3dfe0)},${dunst.map((q) => (+q).toFixed(2)).join(',')});${aus ? `\n      c.a*=1.-smoothstep(rand.x,rand.y,dot(w.xz-vec2(15.82,-1.78),vec2(${aus.n[0].toFixed(4)},${aus.n[1].toFixed(4)}))+(b-.5)*6.)*smoothstep(-33.,-34.5,w.z);` : ''}`,
    }),
    ordnung,
  );
  m.userData.weit = uniforms.weit.value;
  m.userData.rand = uniforms.rand.value;
  m.userData.farben = (a, b, s = 0.75) => {
    uniforms.saum.value = s;
    uniforms.hell.value.copy(rgb(a));
    uniforms.satt.value.copy(rgb(b));
  };
  return m;
}

// Viele kleine stehende Halme/Blueten als ein Netz; orte: [x,y,z,breite,hoehe]
export function halme(kulisse, orte, { farbe, deckung = 0.9, ordnung, quer = [0.35, 0, -0.94], spitz = 0.3 }) {
  const pos = [],
    uv = [],
    idx = [];
  orte.forEach(([x, y, z, b, h, s = 0], i) => {
    const dx = quer[0] * b * 0.5,
      dz = quer[2] * b * 0.5;
    pos.push(x - dx, y, z - dz, x + dx, y, z + dz, x + dx * spitz + s, y + h, z + dz * spitz, x - dx * spitz + s, y + h, z - dz * spitz);
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return kulisse.dazu(g, stoff({ farbe, deckung, auge: kulisse.auge }), ordnung);
}

// Leitplanke: gewelltes blaugraues Band auf Pfosten
export function leitplanke(kulisse, { x = [6, 260], z = 8.35, h = 0.78, teilung = 1.22, ordnung }) {
  const orte = [];
  for (let k = x[0]; k < Math.min(x[1], x[0] + 170); k += teilung) orte.push([k, 0, z + 0.12, 0.19, h - 0.08]);
  halme(kulisse, orte, { farbe: 0x3f5474, ordnung, quer: [0.25, 0, 0.97], deckung: 1 });
  kulisse.dazu(
    viereck([x[0], h - 0.26, z], [x[1], h - 0.26, z], [x[1], h, z], [x[0], h, z], 40, 1),
    stoff({
      auge: kulisse.auge,
      kopf: LINIEN,
      misch: `float v=(w.y-${(h - 0.26).toFixed(2)})/.26; vec3 a=${glsl(0x4a68a0)}, b=${glsl(0xa3b8d6)}, d=${glsl(0x2f4774)};
      c.rgb=mix(a,b,smoothstep(.62,.8,v)*(1.-smoothstep(.9,1.,v))); c.rgb=mix(c.rgb,d,smoothstep(.62,.5,v)*smoothstep(.38,.5,v)); c.rgb=mix(c.rgb,b*.9,smoothstep(.2,.3,v)*(1.-smoothstep(.34,.4,v))*.7);
      c.rgb=mix(c.rgb,d*.9,1.-smoothstep(0.,.12,v)); c.rgb=dunst(c.rgb,fern,${glsl(0xb9c8d4)},25.,170.,.8);`,
    }),
    ordnung + 0.5,
  );
}

// Ruettelstreifen quer am Fahrbahnrand
export function ruettelstreifen(kulisse, { x = [3, 60], z = [-6.2, -5.85], teilung = 0.31, weit = [11, 6], deckung = 0.8, ordnung }) {
  return kulisse.dazu(
    viereck([x[0], 0, z[1]], [x[1], 0, z[1]], [x[1], 0, z[0]], [x[0], 0, z[0]], 20, 1),
    stoff({
      farbe: 0x737280,
      auge: kulisse.auge,
      kopf: LINIEN,
      misch: `float hx=max(fwidth(w.x)*.5,1e-4), hz=max(fwidth(w.z)*.5,1e-4);
      c.a=folge(w.x+(w.z)*.12,hx,${teilung.toFixed(3)},0.,${(teilung * 0.5).toFixed(3)})*streif(w.z,hz,${z[0].toFixed(2)},${z[1].toFixed(2)})*smoothstep(${weit[0].toFixed(1)},${weit[1].toFixed(1)},fern)*${deckung.toFixed(2)};`,
    }),
    ordnung,
  );
}

// Reifenstaub, der als heller Schleier ueber Leitwand und Fahrbahn haengt (liegt fest im Bild, hinter den Autos).
// userData.staerke.value 0..1; rand = Unterkante links/rechts in Bildpunkten
export function staubschleier(kulisse, { ordnung }) {
  const staerke = { value: 0 },
    zeit = { value: 0 };
  const m = stoff({
    auge: kulisse.auge,
    uniforms: { staerke, zeit },
    kopf: 'uniform float staerke, zeit;',
    misch: `vec2 p=vec2(u.x*720.,(1.-u.y)*1280.); float n=rausch(p*vec2(.012,.022)+vec2(-zeit*1.3,0.)), k=rausch(p*vec2(.03,.05)+vec2(-zeit*2.,7.));
      float unten=668.+p.x*.14+(n-.5)*36.+(k-.5)*20., oben=mix(588.,620.,smoothstep(100.,280.,p.x));
      float boden=1.-smoothstep(unten-75.,unten+15.,p.y);
      c.rgb=mix(vec3(1.,.986,.978),vec3(.905,.905,.91),smoothstep(604.,628.,p.y-p.x*.1));
      c.a=staerke*smoothstep(oben-24.,oben+20.,p.y)*boden*(1.-smoothstep(330.,520.,p.x)*.75)*mix(.75,1.,n)*mix(1.,mix(.6,.85,smoothstep(0.,150.,p.x))*.35,smoothstep(606.,630.,p.y));
      if(c.a<.004) discard;`,
  });
  m.vertexShader = 'varying vec2 u; varying vec3 w; void main(){ u=uv; w=position; gl_Position=vec4(position.xy,.5,1.); }';
  const o = kulisse.dazu(viereck([-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]), m, ordnung);
  o.frustumCulled = false;
  o.userData.staerke = staerke;
  o.userData.zeit = zeit;
  return o;
}

// ---------- Splitterfilm ----------
// Fliegende und liegende Bruchstuecke, je Bild als kleine Vielecke in Bildpunkten (Format siehe umrisse.js). Sie stehen in der
// festen Entfernung 'tiefe' (m) vor der Szenenkamera: naehere Wagen verdecken sie, fernere nicht.
export function splitterfilm(kulisse, film, { ordnung, rate = 30 }) {
  const tiefe = { value: 5 };
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.SrcAlphaFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...GEMEINSAM, tiefe },
    vertexShader: `attribute vec4 ton; varying vec4 f; uniform float tiefe;
      void main(){ f=ton; gl_Position=vec4(position.x/360.-1.,1.-position.y/640.,(projectionMatrix[3][2]-projectionMatrix[2][2]*tiefe)/tiefe,1.); }`,
    fragmentShader: `varying vec4 f; ${RUECKWAERTS} void main(){ gl_FragColor=vec4(anzeige(f.rgb),f.a); }`,
  });
  const netz = (zeilen) => {
    const ort = [],
      ton = [],
      punkt = (x, y, f) => (ort.push(x, y, 0), ton.push(...f));
    for (const z of zeilen) {
      const [k, ...w] = z.split(' '),
        p = w.map(Number),
        hex = k.replace('~', ''),
        f = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
      // sattes Rot verliert bei der Rueckrechnung der Bildfarbe an Kraft (Gruen kann nicht unter 0): vorher anheben
      if (f[1] < 0.1 && f[0] > 0.5) [f[0], f[2]] = [Math.min(0.92, f[0] * 1.16), f[2] * 1.16];
      if (k[0] === '~') {
        // weicher Fleck: aussen durchsichtig
        const [x, y, rx, ry] = p,
          a = parseInt(hex.slice(6, 8), 16) / 255,
          ring = (i, r) => [x + Math.cos((i / 24) * 6.2832) * rx * r, y + Math.sin((i / 24) * 6.2832) * ry * r];
        for (let i = 0; i < 24; i++)
          for (const [r0, r1, a0, a1] of [
            [0, 0.35, 1, 0.8],
            [0.35, 0.7, 0.8, 0.25],
            [0.7, 1, 0.25, 0],
          ])
            for (const [j, r, d] of [
              [i, r0, a0],
              [i, r1, a1],
              [i + 1, r1, a1],
              [i, r0, a0],
              [i + 1, r1, a1],
              [i + 1, r0, a0],
            ])
              punkt(...ring(j, r), [...f, a * d]);
        continue;
      }
      const q = [];
      for (let i = 0; i < p.length; i += 2) q.push(new THREE.Vector2(p[i], p[i + 1]));
      THREE.ShapeUtils.triangulateShape(q, []).forEach((d) => d.forEach((i) => punkt(q[i].x, q[i].y, [...f, 1])));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(ort, 3));
    g.setAttribute('ton', new THREE.Float32BufferAttribute(ton, 4));
    return g;
  };
  const leer = netz([]),
    fertig = {},
    o = kulisse.dazu(leer, m, ordnung);
  o.frustumCulled = false;
  // t: Zeit in s, d: Entfernung in m
  o.userData.zeige = (t, d) => {
    const i = Math.round(t * rate);
    o.visible = !!film[i];
    if (!o.visible) return;
    o.geometry = fertig[i] ??= netz(film[i]);
    tiefe.value = d;
  };
  return o;
}

// Kleiner Wagen in der Ferne als gemaltes Bild, Masse 0..1 im Kasten. Toene: dach, scheibe, rumpf, falte, unten
const WAGENBILD = {
  // niedriger Wagen schraeg von vorn
  front(c, f) {
    c.fillStyle = f.unten;
    c.fill(new Path2D('M4,78 L10,66 L82,66 L96,60 L98,80 L90,96 L80,98 L76,90 L20,90 L16,98 L6,96Z'));
    c.fillStyle = f.dach;
    c.fill(new Path2D('M20,30 L34,8 L66,4 L82,10 L92,34 L98,48 L97,66 L80,78 L8,78 L4,62 L8,44Z'));
    c.fillStyle = f.scheibe;
    c.fill(new Path2D('M26,34 L37,16 L68,13 L74,30Z'));
    c.fillStyle = f.rumpf;
    c.fill(new Path2D('M6,54 L76,52 L95,44 L96,64 L80,78 L8,78Z'));
    c.fillStyle = f.falte;
    c.fill(new Path2D('M6,58 L76,56 L76,62 L6,64Z'));
  },
  // Limousine von hinten
  heck(c, f) {
    c.fillStyle = f.unten;
    c.fill(new Path2D('M8,66 L92,66 L94,84 L88,92 L30,94 L22,100 L8,98Z'));
    c.fillStyle = f.rumpf;
    c.fill(new Path2D('M14,26 L22,6 L70,2 L84,10 L92,32 L98,44 L96,70 L86,80 L10,78 L4,60 L6,40Z'));
    c.fillStyle = f.dach;
    c.fill(new Path2D('M16,24 L23,7 L70,3 L82,10 L80,16 L26,17Z'));
    c.fillStyle = f.scheibe;
    c.fill(new Path2D('M18,30 L25,16 L74,15 L82,30Z'));
    c.fillStyle = f.falte;
    c.fill(new Path2D('M8,48 L88,48 L88,56 L8,56Z'));
  },
  // hoher Wagen von hinten: heller Rahmen, dunkle Heckscheibe
  kasten(c, f) {
    c.fillStyle = f.dach;
    c.fill(new Path2D('M2,58 L12,10 Q14,3 24,3 L82,3 Q90,3 92,10 L99,58 L99,100 L2,100Z'));
    c.fillStyle = f.scheibe;
    c.fill(new Path2D('M14,70 L21,14 Q22,9 27,9 L86,9 Q90,9 91,14 L96,70Z'));
    c.fillStyle = f.falte;
    c.fill(new Path2D('M22,20 L90,20 L90,25 L21,25Z'));
    c.fillStyle = f.rumpf;
    c.fill(new Path2D('M3,72 L99,72 L99,100 L3,100Z'));
  },
};
// Verkehr in der Ferne: liste = [{ bild, toene, weich, a, kaesten: [[bild, xl, xr, yo, yu], ...] }] in Bildpunkten 720x1280.
// userData.zeige(t) setzt alle Wagen auf die Zeit t (s); ausserhalb ihrer Zeiten sind sie unsichtbar.
export function fernverkehr(kulisse, liste, { ordnung, rate = 30 }) {
  const wagen = liste.map(({ bild, toene, weich = 3, a = 1, kaesten }, n) => {
    const kasten = { value: new THREE.Vector4() };
    const m = stoff({
      auge: kulisse.auge,
      map: leinwand(128, 128, (c, b, h) => {
        c.scale(b / 116, h / 116);
        c.translate(8, 8);
        c.filter = `blur(${weich}px)`;
        WAGENBILD[bild](c, toene);
      }),
      uniforms: { kasten },
      misch: `c.a*=${a.toFixed(2)};`,
    });
    m.vertexShader = `varying vec2 u; varying vec3 w; uniform vec4 kasten;
      void main(){ u=uv; w=position; vec2 p=mix(kasten.xz,kasten.yw,position.xy*1.16-.08); gl_Position=vec4(p.x/360.-1.,1.-p.y/640.,.5,1.); }`;
    m.depthTest = m.depthWrite = false;
    const o = kulisse.dazu(viereck([0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]), m, ordnung + n * 0.01);
    o.frustumCulled = false;
    return { o, kasten, kaesten };
  });
  wagen.zeige = (t) => {
    const i = t * rate;
    for (const { o, kasten, kaesten } of wagen) {
      o.visible = i >= kaesten[0][0] - 0.5 && i <= kaesten.at(-1)[0] + 0.5;
      if (!o.visible) continue;
      const n = Math.max(
          1,
          kaesten.findIndex((k) => k[0] >= i),
        ),
        [v, w] = [kaesten[n - 1], kaesten[n]],
        q = Math.min(1, Math.max(0, (i - v[0]) / (w[0] - v[0])));
      kasten.value.set(...[1, 2, 3, 4].map((j) => v[j] + (w[j] - v[j]) * q));
    }
  };
  return wagen;
}

// ---------- Riss in der Scheibe ----------
// strahlen, aussen, innen: Linienzuege in Bildpunkten ab der Einschlagstelle; feld: Halbmesser des zersplitterten Kerns
export function glasriss(c, { strahlen, aussen, innen, feld: [fx, fy] }) {
  const R = rng(6);
  c.lineCap = c.lineJoin = 'round';
  const zug = (p, d = 0) => {
    c.beginPath();
    c.moveTo(p[0] + d, p[1] + d);
    for (let i = 2; i < p.length - 2; i += 2) c.quadraticCurveTo(p[i] + d, p[i + 1] + d, (p[i] + p[i + 2]) / 2 + d, (p[i + 1] + p[i + 3]) / 2 + d);
    c.lineTo(p.at(-2) + d, p.at(-1) + d);
    c.stroke();
  };
  // Kern: truebes Glas mit vielen kurzen Spruengen auf Kreisen und Strahlen
  c.save();
  c.scale(fx, fy);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, 'rgba(206,202,196,.85)');
  g.addColorStop(0.75, 'rgba(158,152,150,.6)');
  g.addColorStop(1, 'rgba(90,92,98,.1)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 1, 0, 7);
  c.fill();
  c.restore();
  for (let i = 0; i < 760; i++) {
    const a = R() * 6.2832,
      r = 0.25 + 0.8 * Math.sqrt(R()),
      quer = R() < 0.55,
      da = quer ? 0.08 + 0.12 * R() : 0.01 * (R() - 0.5),
      dr = quer ? 0.03 * (R() - 0.5) : 0.1 + 0.12 * R();
    c.strokeStyle = R() < 0.5 ? 'rgba(44,42,46,.6)' : 'rgba(222,218,212,.6)';
    c.lineWidth = 0.35 + 0.35 * R();
    c.beginPath();
    c.moveTo(Math.cos(a) * r * fx, Math.sin(a) * r * fy);
    c.lineTo(Math.cos(a + da) * (r + dr) * fx, Math.sin(a + da) * (r + dr) * fy);
    c.stroke();
  }
  // dunkle Haarrisse, die oben und seitlich ueber den Kern hinausschiessen
  for (let i = 0; i < 46; i++) {
    const a = -Math.PI * (0.02 + 0.96 * R()) + (R() < 0.2 ? Math.PI : 0),
      r1 = 1.12 + 0.35 * R() * R();
    c.strokeStyle = `rgba(24,30,38,${0.35 + 0.35 * R()})`;
    c.lineWidth = 0.4 + 0.4 * R();
    c.beginPath();
    c.moveTo(Math.cos(a) * 0.9 * fx, Math.sin(a) * 0.9 * fy);
    c.lineTo(Math.cos(a + 0.04) * r1 * fx, Math.sin(a + 0.04) * r1 * fy);
    c.stroke();
  }
  // helle Linien mit dunklem Saum
  const alle = [...strahlen.map((p) => [p, 1]), ...aussen.map((p) => [p, 0.9]), ...innen.map((p) => [p, 0.8])];
  c.strokeStyle = 'rgba(4,20,24,.88)';
  for (const [p, b] of alle.slice(0, strahlen.length + aussen.length)) ((c.lineWidth = 4.4 * b), zug(p, 0.2));
  c.strokeStyle = 'rgba(232,255,248,.97)';
  for (const [p, b] of alle) ((c.lineWidth = 1.05 * b), zug(p));
  const h = c.createRadialGradient(0, 0, 0, 0, 0, 9);
  h.addColorStop(0, 'rgba(250,255,240,.95)');
  h.addColorStop(0.3, 'rgba(250,255,240,.5)');
  h.addColorStop(1, 'rgba(255,255,250,0)');
  c.fillStyle = h;
  c.beginPath();
  c.ellipse(0, 0, 9, 6, 0, 0, 7);
  c.fill();
}

// ---------- Schilderbruecke ----------
function schildgrund(c, b, h, r = 10) {
  c.fillStyle = '#cfe8dc';
  c.beginPath();
  c.roundRect(0, 0, b, h, r);
  c.fill();
  const g = c.createLinearGradient(0, 0, b, h);
  g.addColorStop(0, '#2f8d6e');
  g.addColorStop(0.5, '#20895f');
  g.addColorStop(1, '#2b9670');
  c.fillStyle = g;
  c.beginPath();
  c.roundRect(b * 0.01, b * 0.01, b * 0.98, h - b * 0.02, r * 0.7);
  c.fill();
}
// Schrift mit Serifen, im Bild vom Filmkorn leicht verwaschen; Text wird genau auf die gemessene Breite [x0, x1] gezogen
const SCHILDSCHRIFT = "'Liberation Serif','Times New Roman',Times,serif";
function zeile(c, text, x0, x1, y, hoch, { gewicht = 700, ton = '#eef8f1', bl = 2.6 } = {}) {
  c.save();
  c.font = `${gewicht} ${hoch}px ${SCHILDSCHRIFT}`;
  c.textAlign = 'left';
  c.textBaseline = 'middle';
  c.fillStyle = ton;
  c.filter = `blur(${bl}px)`;
  c.translate(x0, y);
  c.scale((x1 - x0) / c.measureText(text).width, 1);
  c.fillText(text, 0, 0);
  c.globalAlpha *= 0.55; // zweiter Auftrag haelt die Balken trotz Weichheit hell
  c.fillText(text, 0, 0);
  c.restore();
}
export function schild(art, texte) {
  return leinwand(512, art === 'nummer' ? 352 : 340, (c, b, h) => {
    schildgrund(c, b, h);
    if (art === 'nummer') {
      const [nr, richtung, ort] = texte;
      // Wappen: rote Haube, blauer Schild
      c.save();
      c.translate(184, 116);
      c.scale(1.08, 1.04);
      c.filter = 'blur(2px)';
      c.lineWidth = 5;
      c.strokeStyle = '#d5e4ee';
      const w = new Path2D('M-56,-62 Q-28,-50 0,-64 Q28,-50 56,-62 Q80,-20 60,20 Q38,54 0,68 Q-38,54 -60,20 Q-80,-20 -56,-62Z');
      c.stroke(w);
      c.fillStyle = '#2b4fae';
      c.fill(w);
      c.clip(w);
      c.fillStyle = '#dc5468';
      c.fillRect(-90, -80, 180, 44);
      c.fillStyle = '#eef3f8';
      c.fillRect(-90, -38, 180, 12);
      c.restore();
      zeile(c, nr, 146, 222, 130, 92, { bl: 2.4 });
      zeile(c, richtung, 278, 390, 98, 44, { bl: 3 });
      zeile(c, ort, 100, 418, 251, 76);
      c.filter = 'blur(3px)';
      c.fillStyle = 'rgba(220,240,230,.8)';
      c.fillRect(156, 305, 212, 11);
      c.filter = 'none';
    } else {
      const [a, d, weit] = texte;
      zeile(c, a, 34, 302, 84, 82);
      zeile(c, d, 34, 316, 172, 82);
      zeile(c, weit, 190, 316, 270, 60, { bl: 3 });
    }
  });
}
// Fachwerktraeger ueber die Fahrbahn mit zwei Schildern; quer = z-Bereich, schilder: {z:[a,b], y:[a,b], tex}
export function schilderbruecke(kulisse, { x, quer = [-24.1, 11.1], y = [5.9, 7.38], schilder = [], kasten = null, lot = 1.3, ordnung }) {
  const balken = (a, b, d, farbe = 0x5f7386, o = 0) => {
    // Stab in der Ebene x=const, Dicke d in Metern
    const dz = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dz, dy),
      nz = ((-dy / l) * d) / 2,
      ny = ((dz / l) * d) / 2;
    return kulisse.dazu(
      viereck([x, a[1] - ny, a[0] - nz], [x, b[1] - ny, b[0] - nz], [x, b[1] + ny, b[0] + nz], [x, a[1] + ny, a[0] + nz]),
      stoff({ farbe, auge: kulisse.auge }),
      ordnung + o,
    );
  };
  const [z0, z1] = quer,
    [y0, y1] = y,
    feld = 1.62;
  // zwischen den Gurten steht der Himmel etwas blasser
  kulisse.dazu(
    viereck([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]),
    stoff({ farbe: 0xdce4f6, deckung: 0.3, auge: kulisse.auge }),
    ordnung - 0.1,
  );
  let auf = true;
  for (let z = z0 + feld; z < z1; z += feld, auf = !auf) {
    const fern = z < z0 + 0.45 * (z1 - z0) - 4; // links verschwimmt das Fachwerk vor den Baeumen
    balken([z, y0], [z, y1], 0.085, fern ? 0x86a5a8 : auf ? 0x54687c : 0x7e92a6);
    balken(auf ? [z - feld, y0] : [z - feld, y1], auf ? [z, y1] : [z, y0], 0.075, fern ? 0x8fb0ae : auf ? 0x62768a : 0x94a6b8);
  }
  balken([z0, y0], [z1, y0], 0.16, 0x3a4d60);
  balken([z0, y1], [z1, y1], 0.18, 0x2c3d50);
  for (const z of quer) {
    // Fuss leicht versetzt: im Bild stehen die Pfosten senkrecht, obwohl die Kamera nach unten blickt
    const f = z + (z - lot) * 0.038;
    balken([f, 0], [z, y1 + 0.3], 0.34, 0xa3b9be, 0.1);
    for (const [dz, b] of [
      [-0.13, 0.12],
      [0.13, 0.07],
    ])
      balken([f + dz, 0], [z + dz, y1 + 0.3], b, 0x3f5569, 0.2);
  }
  // Betonsockel mit heller Kante unter dem linken Pfosten
  balken([quer[0] - 0.75, 0], [quer[0] - 0.75, 1.05], 1.1, 0x9fb2ba, 0.05);
  balken([quer[0] - 0.05, 0], [quer[0] - 0.05, 1.1], 0.3, 0xe6f0f0, 0.06);
  for (const s of schilder) {
    kulisse.dazu(
      viereck([x, s.y[0], s.z[0]], [x, s.y[0], s.z[1]], [x, s.y[1], s.z[1]], [x, s.y[1], s.z[0]]),
      stoff({ map: s.tex, auge: kulisse.auge }),
      ordnung + 0.4,
    );
    // heller Halter neben dem Schild, dunkle Schellen an den Traegern
    balken([s.z[0] - 0.2, s.y[0]], [s.z[0] - 0.2, s.y[1] - 0.1], 0.26, 0xcfe0e8, 0.25);
    for (const yy of y) balken([s.z[0] - 0.32, yy], [s.z[0] - 0.1, yy], 0.2, 0x3f5662, 0.3);
  }
  if (kasten)
    kulisse.dazu(
      viereck([x, kasten.y[0], kasten.z[0]], [x, kasten.y[0], kasten.z[1]], [x, kasten.y[1], kasten.z[1]], [x, kasten.y[1], kasten.z[0]]),
      stoff({ map: kasten.tex, auge: kulisse.auge }),
      ordnung + 0.45,
    );
}
export function ausfahrt(nr) {
  return leinwand(512, 64, (c, b, h) => {
    c.fillStyle = '#8b9cad';
    c.fillRect(0, 0, b, h);
    c.fillStyle = '#7d8fa0';
    c.fillRect(0, 0, b, 7);
    c.fillStyle = '#d3ebdf';
    c.fillRect(0, h - 5, b * 0.67, 5);
    c.fillStyle = '#23906a';
    c.fillRect(b * 0.67, 9, b * 0.32, h);
    zeile(c, `EXIT ${nr}`, b * 0.69, b * 0.965, h * 0.56, 46, { bl: 2.6 });
  });
}

// verstreute Orte fuer Halme
export function streu(n, seed, [x0, x1], [z0, z1], hoehe, boden = () => 0, breite = [0.02, 0.05]) {
  const R = rng(seed);
  return Array.from({ length: n }, () => {
    const x = x0 + R() * (x1 - x0),
      z = z0 + R() ** 1.4 * (z1 - z0),
      h = hoehe[0] + R() * (hoehe[1] - hoehe[0]);
    return [x, boden(x, z), z, breite[0] + R() * (breite[1] - breite[0]), h, (R() - 0.5) * h * 0.4];
  });
}

// Grasbueschel: mehrere Halme aus einem Punkt
export function bueschel(n, seed, x, z, hoehe, boden = () => 0) {
  const R = rng(seed);
  return streu(n, seed + 100, x, z, hoehe, boden, [0.02, 0.04]).flatMap(([px, py, pz, b, h]) =>
    Array.from({ length: 4 + ((R() * 6) | 0) }, () => [px + (R() - 0.5) * 0.35, py, pz, b, h * (0.35 + 0.65 * R()), (R() - 0.5) * h * 0.7]),
  );
}
