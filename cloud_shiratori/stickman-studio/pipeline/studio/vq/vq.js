// vq.js – Bildqualität für die Stickman-Studio-Filme (film.js), 14.12.2026. Opt-in: ?vq=1 oder regie.json "vq": true.
// Ohne vq bleibt jedes Bild genau wie vorher. Vier Module, einzeln abschaltbar über regie.json "vq": {farbe, ao, licht, material}:
//  1 farbe    AgX-Tonkurve (keine ausgebrannten Flächen), Weißabgleich gegen Gelbstich, Vibrance statt pauschaler Sättigung, S-Kurve
//  2 ao       Kontaktschatten und Ecken-Verschattung aus der Tiefe (SSAO, 24 Proben, fester Seed = deterministisch)
//  3 licht    weniger flaches Umgebungslicht innen, Lampen kräftiger und mit echten Schatten (die 2 nächsten zur Kamera)
//  4 material Glanzlichter (Phong) je Oberfläche, feine Struktur (Mikro-Rauschen), Fresnel-Schimmer auf glatten Böden
// Figurenschutz: Figurentafeln schreiben Alpha 0 in den Puffer; die Nachbearbeitung lässt sie (fast) wie bisher –
// Gesichter, Farben und Strich bleiben Alis Stil. Master-Kopie: stickman-studio\pipeline\studio\vq\vq.js
import * as THREE from 'three';

export function vqEinstellungen(PARAM, rg) {
  const q = PARAM.get('vq'); const r = rg.vq;
  const an = q !== null ? q !== '0' : !!r;
  const o = { an, farbe: true, ao: true, licht: true, material: true };
  if (r && typeof r === 'object') Object.assign(o, r);
  for (const k of ['farbe', 'ao', 'licht', 'material']) { const p = PARAM.get('vq_' + k); if (p !== null) o[k] = p !== '0'; }
  if (!an) for (const k of ['farbe', 'ao', 'licht', 'material']) o[k] = false;
  return o;
}

// ---------- 3 licht: je Stimmung Umgebung runter, Lampen hoch (mehr Hell-Dunkel im Raum, Licht hat eine Richtung)
export const VQ_LICHT = { ambInnen: .70, ambAussen: .88, lampe: 1.22, sonne: 1.1, schattenLampen: 2, schattenKarte: 1024 };
export function vqLampenSchatten(LAMPEN, cp) {                       // die 2 nächsten aktiven Lampen werfen Schatten
  const akt = LAMPEN.filter(L => L.a > .01).sort((a, b) => a.l.position.distanceToSquared(cp) - b.l.position.distanceToSquared(cp));
  for (const L of LAMPEN) L.l.castShadow = false;
  akt.slice(0, VQ_LICHT.schattenLampen).forEach(L => {
    L.l.castShadow = true; L.l.shadow.mapSize.set(VQ_LICHT.schattenKarte, VQ_LICHT.schattenKarte);
    L.l.shadow.bias = -0.0015; L.l.shadow.normalBias = 0.02; L.l.shadow.radius = 6; L.l.shadow.camera.near = .05; L.l.shadow.camera.far = 25; });
}

// ---------- 4 material: Glanz je Oberflächenart (Stärke, Härte) + GLSL-Zusatz für „gemalt“
export const VQ_GLANZ = { glatt: [.16, 46], holz: [.10, 24], tapete: [.05, 10], fassade: [.10, 30], asphalt: [.06, 12], feld: [.0, 8], gold: [.0, 60], lack: [.0, 90], chrom: [.0, 40] };
export const vqMikro = art => art === 'feld' || art === 'fassade' ? '' : `a *= .955 + .09*fb(wp*vec3(9.,9.,7.));`;
export const vqGlanz = art => { const [k] = VQ_GLANZ[art] || [0, 10]; return k > 0 ? `
      { vec3 Vg = normalize(cameraPosition - wp); float fg = pow(1. - max(dot(N, Vg), 0.), 5.);
        float hz = smoothstep(.6, .92, N.z);                         // Glanz nur auf Böden/Platten – Schilder und Wände bleiben matt und lesbar
        col += (reflectedLight.directSpecular * ${k.toFixed(3)} + S*uAmb*a*fg*${art === 'glatt' ? '.22' : '.08'}) * hz; }` : ''; };

// ---------- Figurenschutz: Tafel schreibt Farbe wie bisher, aber Alpha 0 (Marke für die Nachbearbeitung)
export function vqFigurMaterial(m) {
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.SrcAlphaFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation;
  m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; m.blendEquationAlpha = THREE.AddEquation;
  return m;
}

// ---------- 1+2 farbe/ao: Uniforms und GLSL für den Nachbearbeitungs-Shader
export const vqUniforms = () => ({ vqFarbe: { value: 0 }, vqAo: { value: 0 }, vqTan: { value: new THREE.Vector2(1, 1) }, vqWb: { value: new THREE.Vector3(1, 1, 1) },
  vqBel: { value: .9 }, vqVib: { value: .28 }, vqKontrast: { value: 1.10 }, vqAoR: { value: .5 }, vqAoK: { value: 1.35 }, vqSchutz: { value: .88 } });
export const VQ_GLSL = `
vec3 vqTx(sampler2D b,vec2 p){ return clamp(texture2D(b,p).rgb,0.,48.); }
uniform float vqFarbe,vqAo,vqBel,vqVib,vqKontrast,vqAoR,vqAoK,vqSchutz; uniform vec2 vqTan; uniform vec3 vqWb;
vec3 vqPos(vec2 p){ float d=z(p); return vec3((p*2.-1.)*vqTan*d, -d); }
float vqIgn(vec2 f){ return fract(52.9829189*fract(dot(f,vec2(.06711056,.00583715)))); }
float vqSsao1(vec2 vv, float rot0){                                // Ebenen-Vorhersage: verdeckt nur, was vor der eigenen Fläche liegt
  float d0=z(vv); if(d0>300.) return 1.;
  vec2 px=1./vec2(2160.,3840.);
  float a1=z(vv+vec2(px.x,0.))-d0, a2=d0-z(vv-vec2(px.x,0.)), b1=z(vv+vec2(0.,px.y))-d0, b2=d0-z(vv-vec2(0.,px.y));
  float gx=abs(a1)<abs(a2)?a1:a2, gy=abs(b1)<abs(b2)?b1:b2;          // Tiefe je Pixel (x, y)
  float rs=vqAoR/(d0*vqTan.y*2.);
  float rot=rot0*6.2832, occ=0., eps=.012+d0*.004;
  for(int i=0;i<24;i++){ float fi=float(i); float a=fi*2.39996+rot, rr=.15+.85*sqrt((fi+.5)/24.);
    vec2 o=vec2(cos(a),sin(a))*rr*rs*vec2(1.7778,1.);
    float erw=d0+gx*o.x/px.x+gy*o.y/px.y, dS=z(vv+o), df=erw-dS;
    occ+=smoothstep(eps,eps*3.,df)*(1.-smoothstep(vqAoR*.7,vqAoR*1.6,df)); }
  return clamp(1.-vqAoK*occ/24.,.3,1.);
}
float vqSsao(vec2 vv){ float r=vqIgn(gl_FragCoord.xy); vec2 h=.5/vec2(1080.,1920.);
  return .25*(vqSsao1(vv+vec2(-h.x,-h.y),r)+vqSsao1(vv+vec2(h.x,-h.y),fract(r+.25))+vqSsao1(vv+vec2(-h.x,h.y),fract(r+.5))+vqSsao1(vv+h,fract(r+.75))); }
// Filmische Schulter auf der Helligkeit (Farbton bleibt): bis 0,62 linear wie bisher, darüber weich abgerundet statt ausgebrannt
vec3 vqTon(vec3 c){
  float L=dot(c,vec3(.2126,.7152,.0722)); const float k=.56;
  float Lt = L<k ? L : k+(1.-k)*(1.-exp(-(L-k)/(1.-k)));
  c*=Lt/max(L,1e-5);
  float mx=max(c.r,max(c.g,c.b)); if(mx>1.) c=mix(c/mx,vec3(1.),clamp((mx-1.)*.5,0.,.6));   // Spitzen entsättigen statt Farbe kippen
  return mix(c,vec3(Lt),smoothstep(.82,1.,Lt)*.35);
}
vec3 vqGrade(vec3 c){
  c*=vqWb*vqBel; c=vqTon(c);
  float l=dot(c,vec3(.2126,.7152,.0722)); float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b)); float sa=(mx-mn)/max(mx,1e-4);
  c=max(vec3(0.),mix(vec3(l),c,1.+vqVib*(1.-sa)));                  // Vibrance: blasse Farben kräftiger, bunte nicht übersättigt
  c=max(vec3(0.),(c-.18)*vqKontrast+.18);                           // leichte Kontrast-Spreizung um Mittelgrau
  return c;
}`;
// Stimmungen: Weißabgleich (Gelbstich raus), eigene Belichtung (AgX braucht mehr Licht als die alte Kurve)
export const VQ_WB = { warm: [.965, .995, 1.05], neutral: [.985, 1, 1.02], nacht: [1, 1, 1], kalt: [1.02, 1, .97] };
export function vqStimmung(L) {                                      // aus der gemischten Lichtstimmung: wie warm ist sie?
  const w = (L.amb[0] - L.amb[2]) + (L.sf[0] - L.sf[2]) * .5;        // > 0 warm
  const nacht = L.himmel[0] + L.himmel[1] + L.himmel[2] < .5;
  if (nacht) return VQ_WB.nacht; if (w > .18) return VQ_WB.warm; if (w < -.15) return VQ_WB.kalt; return VQ_WB.neutral;
}
