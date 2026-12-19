// atm01 („Da fehlen hundert!“) in three.js, Grundlage strasse01. Neu für atm01 (Abschnitt „atm01“ unten):
// Lichtstimmungen mittag/abend/wohnzimmer/nacht/regen (mischbar), Punktlichter (Laterne, Lampen), Automaten-Bildschirme (Canvas),
// REC-Lämpchen, 3D-Geldscheine (Flug, Regen, Berg, Säule, Schlitz), Regen + nasser Boden, Glasscheibe mit Tropfen (Filiale),
// Tauben, Fliege, Spritzer (Schweiß), vibrierendes Handy, Überwachungs-Look (s/w, Zeilen, Rauschen, Zeitstempel, Zähler, roter Kreis).
// Vorlage strasse01: Welt aus Blender (geo.bin + szene.json, Namen/Punkte in namen.json), Ablauf aus regie.json
// (oder ?regie=<datei> im Ordner voll\). Gemaltes Licht wie blitz01 + Dunst, Feld-/Asphalt-/Fassaden-/Tapeten-/Gold-/Lack-/Chrom-Shader,
// wachsende Gerade (Asphalt, Strich, Leitplanken, Laternen, Blumen), Plattwalzen (Schluss), Statue bricht (Trümmer ballistisch),
// Bürotür, rote Linie + Lineal auf dem Modell, Fahrzeuge mit Rädern (sichtbar max 0,5 rad/Bild), Lenkrad, Walzentrommel, Staub,
// Figurentafeln (Schnittstelle wie blitz01: ebenen\<name>_<00000>.png, 1200x1600, 560 px/m, Bodenpunkt 600/1470, im Auto = Hüfte).
import * as THREE from 'three';
import * as VQM from './vq.js';
const W = 1080, H = 1920;
const PARAM = new URLSearchParams(location.search);
const sz = await (await fetch('szene.json')).json();
const rg = await (await fetch('../' + (PARAM.get('regie') || 'regie.json'))).json();
const NM = await (await fetch('../namen.json')).json().catch(() => ({}));
const bin = await (await fetch('geo.bin')).arrayBuffer();
const VQ = VQM.vqEinstellungen(PARAM, rg);
const FPS = rg.fps || 30, B = rg.bilder, N = rg.n || B.length;
const OI = NM.objekte || {}, NA = NM.autos || {};

const r = new THREE.WebGLRenderer({ canvas: document.getElementById('gl'), preserveDrawingBuffer: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
r.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(50, W / H, 0.12, 8000); cam.up.set(0, 0, 1);
const s = sz.sonne, sv = new THREE.Vector3(...s.v).normalize();
const SFARBE = new THREE.Color().setRGB(...s.farbe);
const sonne = new THREE.DirectionalLight(SFARBE.clone(), s.staerke * Math.PI);
sonne.castShadow = true; sonne.shadow.mapSize.set(8192, 8192); sonne.shadow.bias = -0.0002; sonne.shadow.normalBias = 0.02; sonne.shadow.radius = 4;
Object.assign(sonne.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 1600 }); sonne.shadow.camera.updateProjectionMatrix();
scene.add(sonne, sonne.target);

const hash = (a, b = 0, c = 0) => { let h = (Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sm = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const lerp = (a, b, u) => a + (b - a) * u;
const V3 = a => new THREE.Vector3(...a);
const M4 = () => new THREE.Matrix4();
const RAD = g => g * Math.PI / 180;
const wert = (w, k, d) => (w && w[k] !== undefined && w[k] !== null) ? w[k] : d;

function schattenMitte(zp, ext) {                                   // Schattenkarte auf ganze Texel einrasten (kein Zittern)
  const d = sv.clone().normalize(), up = new THREE.Vector3(0, 1, 0);
  const re = new THREE.Vector3().crossVectors(up, d).normalize(), ob = new THREE.Vector3().crossVectors(d, re).normalize();
  const tx = 2 * ext / sonne.shadow.mapSize.x, p = new THREE.Vector3(zp.x, zp.y, 0);
  const a = Math.round(p.dot(re) / tx) * tx, b = Math.round(p.dot(ob) / tx) * tx, c = p.dot(d);
  const q = re.multiplyScalar(a).add(ob.multiplyScalar(b)).add(d.multiplyScalar(c));
  sonne.target.position.copy(q); sonne.position.copy(q).addScaledVector(sv, 800);
}

// ---------- Wachsen / Plattwalzen (Gerade) – Werte je Bild, im Shader nach Welt-x
const WX = (OI.wachsen || {}); const X0 = WX.x0 ?? 0, LG = WX.laenge ?? 1150, LP = (WX.platt_zone || [0, 420])[1];
const RAMPE = Object.assign({ leitplanken: 18, laternen: 10, blumen: 14 }, WX.rampe || {});
const U = { uZeit: { value: 0 }, uSonne: { value: sv }, uSFarbe: { value: new THREE.Vector3(...s.farbe) }, uKam: { value: new THREE.Vector3() },
  uDunst: { value: V3(sz.dunst || [0.65, 0.75, 0.9]) }, uAmb: { value: new THREE.Vector3(1, 1, 1) }, uNass: { value: 0 } };
const WU = {};                                                    // je Wachs-Art: Front (x), Rampe, Platt-Front
const wachsU = k => (WU[k] = WU[k] || { uFront: { value: 1e9 }, uRampe: { value: 10 }, uPlatt: { value: -1e9 }, uModus: { value: 0 } });

const RAUSCH = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return vn(p)*.6+vn(p*2.1)*.28+vn(p*4.3)*.12;}`;
// art: holz glatt feld asphalt fassade tapete gold lack chrom
// wachs: '' | 'hoch' (z skaliert: grow*(1-flat)) | 'klipp' (discard x>front oder x<platt) | 'feld' (Büschel weichen dem Asphalt) | 'n2' (Nudel2 erscheint x<platt) | 'n2feld' | 'linie' (uv.x>front)
function gemalt(art, wind = 0, wachs = '', wkey = '') {
  const m = VQ.material ? new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, specular: 0xffffff, shininess: (VQM.VQ_GLANZ[art] || [0, 10])[1] })
    : new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const WK = wachs ? wachsU(wkey + ':' + art) : null;
  m.userData.wk = WK;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, WK || {}, { sBoden: { value: V3(sz.boden) }, sHimmel: { value: V3(sz.himmel) }, st: { value: s.staerke }, uWindAmp: { value: wind } });
    let vx = wachs === 'nudel' && art !== 'feld' ? `
        if (uv2x.x > uFront || uv2x.x < uPlatt) transformed.z = .012;` : '';   // noch nicht ausgerollt: bündig mit dem Grasstreifen (keine Stufe)
    if (wachs === 'hoch' || wachs === 'feld' || wachs === 'n2feld') vx = `
        { vec3 ow0 = (modelMatrix*vec4(transformed,1.)).xyz; float g;
          ${wachs === 'hoch' ? 'g = smoothstep(0.,1.,(uFront-ow0.x)/uRampe) * (1.-smoothstep(0.,1.,(uPlatt-ow0.x)/8.));'
          : wachs === 'feld' ? 'g = 1.-smoothstep(0.,1.,(uFront-ow0.x)/3.);'
          : 'g = smoothstep(0.,1.,(ow0.x-uPlatt)/4.);'}
          transformed.z = transformed.z*g - .08*(1.-g); }`;
    sh.vertexShader = 'uniform float uZeit,uWindAmp,uFront,uRampe,uPlatt; varying vec3 wp; varying vec3 wn; varying vec2 muv; attribute vec2 uv2x;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (uWindAmp > 0.) { vec3 ow = (modelMatrix*vec4(0.,0.,0.,1.)).xyz + position; float h = max(position.z, 0.);
          float sw = sin(uZeit*1.3 + ow.x*.23 + ow.y*.17) + .35*sin(uZeit*3.1 + ow.x*.7 + ow.y*.5);
          transformed.x += uWindAmp*.25*h*sw; transformed.y += uWindAmp*.1*h*cos(uZeit*1.1 + ow.y*.3 + ow.x*.1); }
        ${vx}`)
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n wp=(modelMatrix*vec4(transformed,1.)).xyz; wn=normalize(mat3(modelMatrix)*objectNormal); muv=uv2x;');
    const albedo = {
      holz: `vec3 a=diffuseColor.rgb; float mas=fb(vec3(muv.x*1.1,muv.y*26.,0.)); a=mix(a*vec3(.72,.68,.70),a,smoothstep(.38,.72,mas));
             float fl=fb(vec3(muv.x*.65,muv.y*3.9,3.)); a=mix(a*vec3(.86,.84,.88),mix(a,vec3(1.,.92,.76),.1),smoothstep(.3,.75,fl));`,
      glatt: `vec3 a=diffuseColor.rgb; a=mix(a*vec3(.9,.89,.93),a,smoothstep(.3,.7,fb(wp*1.6)));`,
      // Feld: Saatreihen (uv in Metern, je Feld gedreht), große Flecken, Windwellen; Reihen verblassen mit der Entfernung (kein Flimmern)
      feld: `vec3 a=diffuseColor.rgb;
             float ws=fwidth(muv.y*1.6); float reihe=.5+.5*sin(muv.y*6.2832/0.62); reihe=mix(reihe,.5,clamp(ws*1.6,0.,1.));
             a*=mix(.92,1.04,reihe);
             float fl=fb(vec3(wp.xy*.018,1.)); a=mix(a*vec3(.88,.90,.84),a*vec3(1.06,1.04,.98),smoothstep(.3,.75,fl));
             float wel=fb(vec3(wp.x*.03-uZeit*.35,wp.y*.03+uZeit*.12,5.)); a*=mix(.94,1.07,smoothstep(.35,.75,wel));
             a=mix(a,a*vec3(1.05,1.0,.92),smoothstep(.45,.8,fb(wp*.35)));`,
      asphalt: `vec3 a=diffuseColor.rgb; a*=.86+.22*fb(wp*vec3(3.,3.,1.)); a=mix(a,a*vec3(.85,.86,.9),smoothstep(.45,.8,fb(wp*.12)));`,
      fassade: `vec3 a=diffuseColor.rgb; vec2 q=vec2(muv.x/2.6, muv.y/3.4); vec2 f=fract(q);
             float fen=step(.22,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.80);
             float ws=max(fwidth(q.x),fwidth(q.y)); fen=mix(fen,.30,clamp(ws*2.5-.4,0.,1.));
             vec3 glas=mix(vec3(.30,.52,.82),vec3(.66,.84,.98),clamp(.25+.6*h3(vec3(floor(q),2.)),0.,1.));
             a=mix(a,glas,fen*.9);`,
      tapete: `vec3 a=diffuseColor.rgb; vec2 q=muv*vec2(2.4,1.9); vec2 f=fract(q)-.5; float d=length(f*vec2(1.,.75));
             float mot=smoothstep(.30,.26,d)-smoothstep(.20,.16,d)*.6 + smoothstep(.07,.04,abs(f.x))*smoothstep(.45,.3,abs(f.y))*.4;
             a=mix(a,a*vec3(1.35,1.28,1.05)+vec3(.04,.05,.02),clamp(mot,0.,1.)*.55);`,
      gold: `vec3 a=diffuseColor.rgb;`, lack: `vec3 a=diffuseColor.rgb;`, chrom: `vec3 a=diffuseColor.rgb;`,
    }[art];
    const glanz = { gold: 1, lack: 2, chrom: 3 }[art] || 0;
    sh.fragmentShader = 'uniform vec3 sBoden,sHimmel,uSonne,uSFarbe,uDunst,uAmb; uniform float st,uZeit,uFront,uRampe,uPlatt,uNass; varying vec3 wp; varying vec3 wn; varying vec2 muv;\n'
      + RAUSCH + '\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      ${wachs === 'klipp' ? 'if (wp.x > uFront || wp.x < uPlatt) discard;' : ''}
      ${wachs === 'n2' ? 'if (wp.x > uPlatt) discard;' : ''}
      ${wachs === 'linie' ? 'if (muv.x > uFront) discard;' : ''}
      ${albedo}
      ${VQ.material ? VQM.vqMikro(art) : ''}
      ${wachs === 'nudel' && art !== 'feld' ? 'if (muv.x > uFront || muv.x < uPlatt) { a = vec3(.107,.479,.043); a=mix(a*vec3(.88,.90,.84),a*vec3(1.06,1.04,.98),smoothstep(.3,.75,fb(vec3(wp.xy*.018,1.)))); a=mix(a,a*vec3(1.05,1.0,.92),smoothstep(.45,.8,fb(wp*.35))); }' : ''}
      vec3 N = normalize(wn) * (gl_FrontFacing ? 1. : -1.);
      vec3 C = (reflectedLight.directDiffuse) / max(diffuseColor.rgb, vec3(1e-4));
      float t = clamp(dot(C, vec3(.2126,.7152,.0722)) / max(.2, st*.8), 0., 1.);
      vec3 S = mix(sBoden, sHimmel, smoothstep(-.9,.9,N.z)) * mix(vec3(.80,.77,.86), vec3(1.), smoothstep(0.,.5,wp.z));
      vec3 col = a * (mix(S*uAmb, vec3(0.), t) + C);
      ${VQ.material ? VQM.vqGlanz(art) : ''}
      if (uNass > 0.) {                                             // nasser Boden (Regen): dunkler + Glanz/Pfützen zum Himmel hin
        float nas = uNass * smoothstep(.75,.95,N.z) * (1.-smoothstep(.35,.7,wp.z)) * (.55 + .45*smoothstep(.35,.7,fb(wp*.45)));
        vec3 Vn = normalize(cameraPosition - wp); float frn = pow(1.-max(dot(N,Vn),0.),4.);
        col = col*mix(1.,.6,nas) + uDunst*nas*(.08 + .85*frn); }
      ${glanz ? `
      vec3 Vd = normalize(cameraPosition - wp); vec3 Rf = reflect(-Vd, N);
      vec3 env = mix(vec3(.55,.62,.35), mix(vec3(.80,.88,1.), vec3(.30,.55,.95), smoothstep(.1,.8,Rf.z)), smoothstep(-.15,.12,Rf.z));
      float sp = pow(max(dot(Rf, uSonne), 0.), ${glanz === 2 ? '90.' : glanz === 1 ? '60.' : '40.'}) * (.35 + .65*t);
      float fr = pow(1. - max(dot(N, Vd), 0.), 3.);
      ${glanz === 1 ? 'vec3 envG = mix(vec3(.30,.22,.10), vec3(1.05,1.0,.92), smoothstep(-.25,.55,Rf.z)); col = col*.50 + a*envG*.75*(.55+.45*fr) + a*a*.6*smoothstep(.55,1.,dot(Rf,uSonne)) + uSFarbe*vec3(1.,.95,.78)*(sp*3.0 + pow(max(dot(Rf,uSonne),0.),300.)*5.);' : ''}
      ${glanz === 2 ? 'col = col + env*(.06 + .30*fr) + uSFarbe*sp*1.3;' : ''}
      ${glanz === 3 ? 'col = mix(col, env*.95 + a*.1, .72) + uSFarbe*sp*2.;' : ''}` : ''}
      float dk = length(wp - cameraPosition);
      float du = (1. - exp(-dk/3400.)) * .68 * (1. - .45*smoothstep(80., 420., wp.z));
      col = mix(col, uDunst, du);
      gl_FragColor = vec4(col, 1.);`);
  };
  m.customProgramCacheKey = () => (VQ.material ? 'vq' : '') + art + (wind > 0 ? 'w' + wind : '') + wachs + wkey;
  return m;
}
function himmelMat() {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
  m.customProgramCacheKey = () => 'himmel';
  return m;
}
const MAT = {
  Holz: gemalt('holz'), Glatt: gemalt('glatt'), Feld: gemalt('feld'), Asphalt: gemalt('asphalt'), Fassade: gemalt('fassade'), Tapete: gemalt('tapete'),
  Gold: gemalt('gold'), Lack: gemalt('lack'), Chrom: gemalt('chrom'), Schrift: gemalt('glatt'),
  Leucht: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
  Glas: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
  Additiv: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }),
  Tinte: new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(...sz.tinte) }),
};
const ART = { Holz: 'holz', Glatt: 'glatt', Feld: 'feld', Asphalt: 'asphalt', Fassade: 'fassade', Tapete: 'tapete', Gold: 'gold', Lack: 'lack', Chrom: 'chrom', Schrift: 'glatt' };
const HIMMEL = himmelMat();
const HIMMEL_OBJ = new Set(['Himmel', 'Wolken', 'Ferne', 'Berge', 'Skyline_Himmel']);
// ---------- atm01: Automaten-Bildschirme (Canvas je Gerät), REC-Lämpchen, flackerndes Bankschild, Fernseher aus
const ATM_STIL = {                                                   // Kopfzeile + Farben je Gerät (keine echten Bankmarken)
  A: { kopf: 'STADTBANK', bg: ['#0d3b7a', '#1c63b8'], text: '#ffffff', akz: '#ffd23a' },
  B: { kopf: 'SB 24h', bg: ['#0f4a6e', '#1f7fae'], text: '#ffffff', akz: '#7df0ff' },
  C: { kopf: 'GELDAUTOMAT', bg: ['#031a07', '#06300e'], text: '#5dff7a', akz: '#5dff7a', crt: true },
  D: { kopf: 'CITY CASH', bg: ['#2a1250', '#4b2a8a'], text: '#ffffff', akz: '#ff9a3c' },
  E: { kopf: 'STADTBANK', bg: ['#0d3b7a', '#1c63b8'], text: '#ffffff', akz: '#ffd23a' },
  F: { kopf: 'BANKHAUS ALTSTADT', bg: ['#173a3a', '#2c6460'], text: '#f4efe0', akz: '#ffcf6a' },
};
const BILD = {};                                                     // Buchstabe -> {c, tex, mat, alt}
function bildMat(L) {
  if (BILD[L]) return BILD[L].mat;
  const c = document.createElement('canvas'); c.width = 640; c.height = 480;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const fl = (OI['ATM_' + L + '_Bild'] || {}).uv_flip || NM.bild_uv_flip;   // Welt kann die UV-Richtung melden
  if (fl === 'x' || fl === 'xy') { tex.wrapS = THREE.RepeatWrapping; tex.repeat.x = -1; tex.offset.x = 1; }
  if (fl === 'y' || fl === 'xy') { tex.wrapT = THREE.RepeatWrapping; tex.repeat.y = -1; tex.offset.y = 1; }
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }); mat.userData.keinSchatten = true;
  BILD[L] = { c, tex, mat, alt: '' };
  return mat;
}
function schrift(x, txt, px, maxB, gew = 900) {                     // Schrift passt immer ganz hinein (A2)
  x.font = `${gew} ${px}px "Arial Black", Arial, sans-serif`;
  while (x.measureText(txt).width > maxB && px > 10) { px -= 2; x.font = `${gew} ${px}px "Arial Black", Arial, sans-serif`; }
  return px;
}
function maleBild(L, zu, t) {                                        // zu: 'aus'|'start'|'pin'|'betrag'|'geld'|'zaehlt'|'traurig'|'danke' oder {z, wert}
  const B_ = BILD[L]; if (!B_) return;
  const z = typeof zu === 'string' ? { z: zu } : (zu || { z: 'start' });
  const st = ATM_STIL[z.stil || L] || ATM_STIL.A, ph = Math.floor(t * 3) % 2, fl = st.crt ? Math.floor(t * 12) % 3 : 0;
  const key = JSON.stringify(z) + ph + fl;
  if (key === B_.alt) return; B_.alt = key;
  const x = B_.c.getContext('2d'), w = 640, h = 480;
  if (z.z === 'aus') { x.fillStyle = '#05070a'; x.fillRect(0, 0, w, h); B_.tex.needsUpdate = true; return; }
  if (/^[ph]_/.test(String(z.z))) { maleTV(x, z, t, w, h); B_.tex.needsUpdate = true; return; }
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, st.bg[0]); g.addColorStop(1, st.bg[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = st.text; x.shadowColor = st.crt ? st.text : 'rgba(0,0,0,0)'; x.shadowBlur = st.crt ? 14 : 0;
  x.fillStyle = st.akz; x.fillRect(0, 0, w, 70); x.fillStyle = st.crt ? '#021004' : '#0b1a33';
  schrift(x, st.kopf, 44, w * .9); x.fillText(st.kopf, w / 2, 37); x.fillStyle = st.text;
  const mitte = (txt, y, px, gew) => { schrift(x, txt, px, w * .88, gew); x.fillText(txt, w / 2, y); };
  if (z.z === 'start') { mitte('Willkommen', 170, 64); mitte('Bitte Karte einführen', 280, 40, 700); if (ph) mitte('▼', 380, 60); }
  else if (z.z === 'pin') { mitte('Geheimzahl', 170, 56); mitte('●  ●  ●  ●'.slice(0, 3 * Math.max(1, z.wert || 4) - 2), 290, 70); }
  else if (z.z === 'betrag') { mitte('Betrag', 150, 50, 700); x.fillStyle = st.akz; mitte((z.wert || 500) + ' €', 270, 120); x.fillStyle = st.text; mitte('bestätigen ✓', 400, 40, 700); }
  else if (z.z === 'geld') { mitte('Bitte Geld', 170, 60); mitte('entnehmen', 250, 60); x.fillStyle = st.akz; if (ph) mitte('▼  ▼  ▼', 380, 56); }
  else if (z.z === 'zaehlt') { mitte('Geld wird gezählt', 190, 48, 800); x.strokeStyle = st.text; x.lineWidth = 6; x.strokeRect(120, 280, 400, 50);
    x.fillStyle = st.akz; x.fillRect(126, 286, 388 * ((t * .8) % 1), 38); }
  else if (z.z === 'danke') { mitte('Vielen Dank!', 220, 66); mitte('Auf Wiedersehen', 320, 40, 700); }
  else if (z.z === 'traurig') {                                      // Übertreibung s16: der Automat ist traurig (Gesicht im Bildschirm)
    const cx = w / 2, cy = 275; x.strokeStyle = st.text; x.fillStyle = st.text; x.lineWidth = 16; x.lineCap = 'round';
    for (const s of [-1, 1]) { x.beginPath(); x.arc(cx + s * 95, cy - 50, 22, 0, 7); x.fill();
      x.beginPath(); x.moveTo(cx + s * 60, cy - 128); x.lineTo(cx + s * 135, cy - 100); x.stroke(); }   // traurige Brauen: innen hoch
    x.beginPath(); x.arc(cx, cy + 115, 95, Math.PI * 1.15, Math.PI * 1.85); x.stroke();   // Mund nach unten
    const tr = ((t * .7) % 1); x.fillStyle = '#7fd4ff'; x.beginPath(); x.ellipse(cx - 95, cy - 20 + tr * 120, 13, 20, 0, 0, 7); x.fill();   // Träne läuft
  }
  if (st.crt) { x.shadowBlur = 0; x.fillStyle = 'rgba(0,0,0,.28)'; for (let y = fl; y < h; y += 4) x.fillRect(0, y, w, 2); }
  else { x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(w * .55, 0); x.lineTo(w * .25, h); x.lineTo(0, h); x.fill(); }   // Glas-Spiegelung
  B_.tex.needsUpdate = true;
}
// paket01: Fernsehbilder (gezeichnet, keine echten Marken): p_verschwindet, p_schuld_shop, p_aussage, p_schuld_bote, p_regen
function kartonIcon(x, cx, cy, s, a = 1) {
  x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(s, s); x.lineJoin = 'round';
  x.fillStyle = '#d8ab72'; x.beginPath(); x.moveTo(-60, -30); x.lineTo(-40, -50); x.lineTo(80, -50); x.lineTo(60, -30); x.fill();
  x.fillStyle = '#c08a50'; x.fillRect(-60, -30, 120, 90); x.fillStyle = '#9a6a38'; x.beginPath(); x.moveTo(60, -30); x.lineTo(80, -50); x.lineTo(80, 40); x.lineTo(60, 60); x.fill();
  x.fillStyle = '#efdcae'; x.fillRect(-9, -30, 18, 90); x.strokeStyle = '#3a2a1a'; x.lineWidth = 5; x.strokeRect(-60, -30, 120, 90); x.restore();
}
function shopIcon(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = '#f4efe6'; x.fillRect(-80, -20, 160, 110); x.fillStyle = '#3a6ea8'; x.fillRect(-30, 30, 60, 60);
  for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? '#ffffff' : '#e0392f'; x.beginPath(); x.moveTo(-90 + k * 30, -20); x.lineTo(-60 + k * 30, -20); x.lineTo(-60 + k * 30, -60); x.lineTo(-90 + k * 30, -60); x.fill(); }
  x.fillStyle = '#1a1a22'; x.font = '900 30px "Arial Black", Arial'; x.textAlign = 'center'; x.fillText('SHOP', 0, -75); x.restore();
}
function boteIcon(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = '#f2c418'; x.beginPath(); x.ellipse(0, 60, 55, 70, 0, 0, 7); x.fill();
  x.fillStyle = '#f7f2ee'; x.beginPath(); x.arc(0, -30, 45, 0, 7); x.fill(); x.strokeStyle = '#2a2230'; x.lineWidth = 5; x.stroke();
  x.fillStyle = '#c8262e'; x.beginPath(); x.arc(0, -42, 46, Math.PI, 0); x.fill(); x.fillRect(-8, -50, 70, 12);
  x.fillStyle = '#2a2230'; x.beginPath(); x.arc(-15, -28, 5, 0, 7); x.arc(15, -28, 5, 0, 7); x.fill(); x.restore();
}
function kochIcon(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = '#f4f4f0'; x.beginPath(); x.ellipse(0, 60, 55, 70, 0, 0, 7); x.fill();
  x.fillStyle = '#f7f2ee'; x.beginPath(); x.arc(0, -30, 45, 0, 7); x.fill(); x.strokeStyle = '#2a2230'; x.lineWidth = 5; x.stroke();
  x.fillStyle = '#ffffff'; x.beginPath(); x.rect(-36, -96, 72, 40); x.fill(); x.stroke(); x.beginPath(); x.arc(-26, -100, 24, 0, 7); x.arc(0, -110, 28, 0, 7); x.arc(26, -100, 24, 0, 7); x.fill();
  x.fillStyle = '#2a2230'; x.beginPath(); x.arc(-15, -28, 5, 0, 7); x.arc(15, -28, 5, 0, 7); x.fill();
  x.strokeStyle = '#8a8a8a'; x.lineWidth = 7; x.beginPath(); x.moveTo(-20, -8); x.quadraticCurveTo(0, -18, 20, -8); x.stroke(); x.restore();
}
function gastIcon(x, cx, cy, s) {
  x.save(); x.translate(cx, cy); x.scale(s, s);
  x.fillStyle = '#1c2c5a'; x.beginPath(); x.ellipse(0, 60, 55, 70, 0, 0, 7); x.fill(); x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(-14, 0); x.lineTo(14, 0); x.lineTo(0, 50); x.fill(); x.fillStyle = '#8a1f2e'; x.fillRect(-5, 6, 10, 40);
  x.fillStyle = '#f7f2ee'; x.beginPath(); x.arc(0, -30, 45, 0, 7); x.fill(); x.strokeStyle = '#2a2230'; x.lineWidth = 5; x.stroke();
  x.fillStyle = '#2a1c14'; x.beginPath(); x.arc(0, -44, 46, Math.PI, 0); x.fill();
  x.fillStyle = '#2a2230'; x.beginPath(); x.arc(-15, -28, 5, 0, 7); x.arc(15, -28, 5, 0, 7); x.fill();
  x.strokeStyle = '#2a1c14'; x.lineWidth = 7; x.beginPath(); x.moveTo(-18, -8); x.quadraticCurveTo(0, -16, 18, -8); x.stroke(); x.restore();
}
function stempel(x, txt, cx, cy, a, farbe = '#e0392f') {
  if (a <= 0) return; x.save(); x.globalAlpha = Math.min(1, a); x.translate(cx, cy); x.rotate(-.18); const sk = 1 + 1.2 * Math.max(0, 1 - a * 1.6); x.scale(sk, sk);
  x.font = '900 72px "Arial Black", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; const b = Math.min(560, x.measureText(txt).width + 40);
  x.strokeStyle = farbe; x.lineWidth = 10; x.strokeRect(-b / 2, -50, b, 100); x.fillStyle = farbe; schrift(x, txt, 72, b - 30); x.fillText(txt, 0, 4); x.restore();
}
function maleTV(x, z, t, w, h) {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#20305a'); g.addColorStop(1, '#0e1530'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'middle'; const u = z.u ?? 1;
  if (z.z === 'p_verschwindet') {                                       // Paket wird durchsichtig -> Puff -> Shop bekommt den Stempel SCHULD
    if (u < .5) { kartonIcon(x, w / 2, h / 2 + 10, 1.5, 1 - sm(u * 2)); for (let k = 0; k < 10; k++) { const a = k * .628, r = 40 + 200 * u; x.fillStyle = `rgba(255,255,255,${.6 * sm(u * 2)})`; x.beginPath(); x.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r * .6, 16 + 20 * u, 0, 7); x.fill(); } }
    else { shopIcon(x, w / 2, h / 2 + 40, 1.4); stempel(x, 'SCHULD!', w / 2, h / 2 + 60, (u - .5) * 3); }
    x.fillStyle = '#ffd23a'; x.font = '900 36px "Arial Black", Arial'; x.fillText(u < .5 ? 'PAKET WEG?' : 'IMMER DER SHOP!', w / 2, 50);
  } else if (z.z === 'p_aussage') {                                     // Aussage gegen Aussage
    x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 3, 70, 6, h - 90);
    boteIcon(x, 160, 250, 1.05); x.fillStyle = '#ffffff'; x.font = '900 34px "Arial Black", Arial';
    x.save(); x.translate(480, 250); x.fillStyle = '#f28a1e'; x.beginPath(); x.ellipse(0, 60, 55, 70, 0, 0, 7); x.fill(); x.fillStyle = '#f7f2ee'; x.beginPath(); x.arc(0, -30, 45, 0, 7); x.fill(); x.fillStyle = '#1a191e'; x.beginPath(); x.arc(0, -42, 46, Math.PI, 0); x.fill(); x.restore();
    x.fillStyle = '#ffffff'; schrift(x, '„ZUGESTELLT!“', 34, 290); x.fillText('„ZUGESTELLT!“', 160, 420); schrift(x, '„NIE DA!“', 34, 290); x.fillText('„NIE DA!“', 480, 420);
    x.fillStyle = '#ffd23a'; x.font = '900 70px "Arial Black", Arial'; x.fillText('VS', w / 2, 110 + 8 * Math.sin(t * 6));
  } else if (z.z === 'p_schuld_bote') {                                 // alle zeigen auf den Paketboten
    boteIcon(x, w / 2, h / 2 + 30, 1.3);
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .5 + Math.PI, cx = w / 2 + Math.cos(a) * 250, cy = h / 2 + 30 + Math.sin(a) * 160;
      x.strokeStyle = '#e0392f'; x.lineWidth = 14; x.lineCap = 'round'; const L = 90 + 30 * Math.sin(t * 8 + k); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + (w / 2 - cx) * L / 260, cy + (h / 2 + 30 - cy) * L / 260); x.stroke();
      if (k > 2) { const a2 = Math.PI * 2 - a; } }
    stempel(x, 'SCHULD!', w / 2, 70, u * 3);
  } else if (z.z === 'h_aussage') {                                     // haar01: Aussage gegen Aussage (Gast gegen Koch)
    x.fillStyle = '#ffffff'; x.fillRect(w / 2 - 3, 70, 6, h - 90);
    gastIcon(x, 160, 250, 1.05); kochIcon(x, 480, 250, 1.05);
    x.fillStyle = '#ffffff'; x.font = '900 34px "Arial Black", Arial'; schrift(x, '„EIN HAAR!“', 34, 290); x.fillText('„EIN HAAR!“', 160, 420); schrift(x, '„NIE!“', 34, 290); x.fillText('„NIE!“', 480, 420);
    x.fillStyle = '#ffd23a'; x.font = '900 70px "Arial Black", Arial'; x.fillText('VS', w / 2, 110 + 8 * Math.sin(t * 6));
  } else if (z.z === 'h_schuld_koch') {                                 // alle zeigen auf den Koch
    kochIcon(x, w / 2, h / 2 + 30, 1.3);
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .5 + Math.PI, cx = w / 2 + Math.cos(a) * 250, cy = h / 2 + 30 + Math.sin(a) * 160;
      x.strokeStyle = '#e0392f'; x.lineWidth = 14; x.lineCap = 'round'; const L = 90 + 30 * Math.sin(t * 8 + k); x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + (w / 2 - cx) * L / 260, cy + (h / 2 + 30 - cy) * L / 260); x.stroke(); }
    stempel(x, 'SCHULD!', w / 2, 70, u * 3);
  } else if (z.z === 'h_regen') {                                       // Wetterbericht: Regenabend (Übergang ins Familienlokal)
    const g2 = x.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, '#2a3246'); g2.addColorStop(1, '#141a28'); x.fillStyle = g2; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(190,210,255,.55)'; x.lineWidth = 3; for (let k = 0; k < 70; k++) { const px = (k * 97.3) % w, py = ((k * 53.7 + t * 620) % (h + 40)) - 20; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 8, py + 30); x.stroke(); }
    x.fillStyle = '#cfd8ee'; x.font = '900 40px "Arial Black", Arial'; x.fillText('REGEN AM ABEND', w / 2, 60);
  }

}
const REC_MAT = new THREE.MeshBasicMaterial({ color: 0x3a0606 }); REC_MAT.userData.keinSchatten = true;
const SCHILD_RE = new RegExp(NM.schild_flacker || '^(Stadtbank_Schild|Schild_Stadtbank|STADTBANK)', 'i');
const SCHILD_MAT = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
const TV_AUS = new THREE.MeshLambertMaterial({ color: 0x0b0d12, side: THREE.DoubleSide });
const WIND_OBJ = { Weizen: .10, Gras: .14, Gerade_Feld: .10, Nudel2_Feld: .10, Gerade_Blumen: .06, Insel: .05, Baeume: .012 };
const WACHS_OBJ = { Gerade_Asphalt: 'klipp', Roter_Strich: 'klipp', Gerade_Leitplanken: 'hoch', Gerade_Laternen: 'hoch', Gerade_Blumen: 'hoch',
  Gerade_Feld: 'feld', Nudel2: 'n2', Nudel2_Feld: 'n2feld', Modell_Linie: 'linie', Nudel: 'nudel' };
const MCACHE = {};
const ZEHN_MAT = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });   // fuenfziger01: der Zehner oben auf der Kasse (Textur folgt, wenn schein5Tex da ist)
function material(obj, matName) {
  const mn = matName.replace(/\.\d+$/, '');
  const bm = /^ATM_([A-F])_Bild$/.exec(obj); if (bm) return bildMat(bm[1]);
  if (obj === 'ATM_F_Rec') return REC_MAT;
  if (obj === 'TV_Bild') return bildMat('E');
  if (obj === 'EK_Zehner') return ZEHN_MAT;                       // Fernseher: Durchfahrt Automat D -> TV -> Automat A
  if (SCHILD_RE.test(obj) && mn === 'Leucht') return SCHILD_MAT;
  if (HIMMEL_OBJ.has(obj) && (mn === 'Leucht' || mn === 'Glatt')) return HIMMEL;
  const art = ART[mn];
  if (!art) return MAT[mn] || MAT.Glatt;
  const wind = WIND_OBJ[obj] || 0, wachs = WACHS_OBJ[obj] || '';
  const wachsKey = wachs ? obj : '';                                 // jede wachsende Gruppe eigene Front
  if (!wind && !wachs) return MAT[mn];
  const key = art + '|' + wind + '|' + wachsKey;
  if (!MCACHE[key]) {
    MCACHE[key] = gemalt(art, wind, wachs, wachsKey);
    if (wachs) { WU[obj] = WU[obj] || []; WU[obj].push(MCACHE[key].userData.wk); }
  }
  return MCACHE[key];
}

// ---------- Welt laden
const OBJ = {}, BASIS = {};
const attrs = (geo, f32) => {
  const ib = new THREE.InterleavedBuffer(f32, 11);
  geo.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(ib, 3, 3));
  geo.setAttribute('color', new THREE.InterleavedBufferAttribute(ib, 3, 6)); geo.setAttribute('uv', new THREE.InterleavedBufferAttribute(ib, 2, 9));
  geo.setAttribute('uv2x', new THREE.InterleavedBufferAttribute(ib, 2, 9));
};
for (const d of sz.objekte) {
  if (d.typ && d.typ !== 'MESH') continue;
  const g = new THREE.Group(); g.matrixAutoUpdate = false;
  if (d.matrix) g.matrix.set(...d.matrix);
  BASIS[d.name] = g.matrix.clone();
  scene.add(g); OBJ[d.name] = g;
  for (const [name, ab, n] of d.mats) {
    if (!n) continue;
    const geo = new THREE.BufferGeometry(); attrs(geo, new Float32Array(bin, ab, n * 11));
    const mat = material(d.name, name);
    const m = new THREE.Mesh(geo, mat); m.frustumCulled = false;
    m.castShadow = d.schatten !== false && !['Leucht', 'Additiv', 'Glas'].includes(name.replace(/\.\d+$/, '')) && mat !== HIMMEL && !mat.userData.keinSchatten
      && !['Gerade_Feld', 'Nudel2_Feld'].includes(d.name);   // Schattenpass kennt das Wegducken der Büschel nicht -> keine Fleckenschatten auf dem Asphalt
    m.userData.cs = m.castShadow; m.receiveShadow = mat !== HIMMEL; g.add(m);
  }
}
function setzeWachs(obj, front, rampe, platt) {
  for (const u of (WU[obj] || [])) { if (!u) continue; u.uFront.value = front; u.uRampe.value = rampe; u.uPlatt.value = platt; }
}

// ---------- Fahrzeuge
const AUTOS = Object.keys(NA).filter(a => OBJ[a]);
const TEILE_VON = {};
for (const a of AUTOS) TEILE_VON[a] = Object.keys(OBJ).filter(n => n.startsWith(a + '_'));
const radR = a => (NA[a] && NA[a].rad_radius) || .35;
const radWinkel = (z, a) => z.weg !== undefined ? z.weg / radR(a) : (z.rad || 0);
const SICHT = {}, TROMMEL_SICHT = [];
for (const a of AUTOS) {                                           // sichtbarer Radwinkel: je Bild höchstens 0,5 rad (Ali 11.12., Stroboskop)
  const w = new Float32Array(B.length); let acc = 0, alt = null;
  for (let i = 0; i < B.length; i++) { const z = (B[i].autos || {})[a]; if (!z || z.an === false) { w[i] = acc; continue; }
    const v = radWinkel(z, a); if (alt !== null) { const d = v - alt; acc += Math.sign(d) * Math.min(Math.abs(d), .5); } else acc = v; alt = v; w[i] = acc; }
  SICHT[a] = w;
}
{ const tr = (NA.Walze && NA.Walze.trommel && NA.Walze.trommel.radius) || .78; let acc = 0, alt = null;
  for (let i = 0; i < B.length; i++) { const z = (B[i].autos || {}).Walze; if (!z || z.an === false) { TROMMEL_SICHT.push(acc); continue; }
    const v = (z.weg || 0) / tr; if (alt !== null) { const d = v - alt; acc += Math.sign(d) * Math.min(Math.abs(d), .5); } else acc = v; alt = v; TROMMEL_SICHT.push(acc); } }
function setzeAuto(a, z, i) {
  const o = OBJ[a];
  const an = !!(z && z.an !== false);
  o.visible = an; for (const n of TEILE_VON[a]) OBJ[n].visible = an;
  if (!an) return;
  const pos = z.pos || [0, 0, 0];
  const nick = z.nick !== undefined ? z.nick : Math.max(-.035, Math.min(.045, -(z.acc || 0) * .0034));
  const roll = z.roll || 0;
  const mc = M4().makeTranslation(pos[0], pos[1], (pos[2] || 0) + .012 * Math.abs(nick) / .045)
    .multiply(M4().makeRotationZ(z.gier || 0)).multiply(M4().makeRotationY(nick)).multiply(M4().makeRotationX(roll));
  const inv = BASIS[a].clone().invert();
  o.matrix.copy(mc);
  const lenk = z.lenk || 0, info = NA[a] || {};
  const lr = new Set(info.lenk_raeder || []);
  for (const n of TEILE_VON[a]) {
    const m = mc.clone().multiply(inv).multiply(BASIS[n]);
    if (/_Rad\d+$/.test(n)) { if (lr.has(n)) m.multiply(M4().makeRotationZ(lenk)); m.multiply(M4().makeRotationY(SICHT[a][i] ?? radWinkel(z, a))); }
    else if (/_Lenkrad$/.test(n)) m.multiply(M4().makeRotationX(-lenk * ((info.lenkrad && info.lenkrad.uebersetzung) || 12)));
    else if (/_Trommel$/.test(n)) m.multiply(M4().makeRotationY(TROMMEL_SICHT[i] ?? 0));
    OBJ[n].matrix.copy(m);
    if (/_Brems$/.test(n)) OBJ[n].visible = (z.acc || 0) < -1.2 || !!z.bremse;
  }
}

// ---------- Statue: Trümmer ballistisch (welt.bruch = Sekunden seit dem Aufprall)
const FLUG = OI.Truemmer || {};
const G_ = 9.81;
// ---------- Asphaltrolle (aufgerollte Straße wie ein Teppich): Seite mit Randlinien + Mittelstrich, Stirnseiten mit Wicklungsringen
function rollenGeo() {
  const P = [], Nn = [], C = [], n = 64, ASPH = [.16, .16, .17], ASPH2 = [.13, .13, .14], WEISS = [.92, .92, .88];
  const BAND = [[-.5, -.47, 'a'], [-.47, -.44, 'w'], [-.44, -.03, 'a'], [-.03, .03, 'm'], [.03, .44, 'a'], [.44, .47, 'w'], [.47, .5, 'a']];
  const quad = (a, b, c, d, na, nb, nc, nd, col) => { for (const [p, q] of [[a, na], [b, nb], [c, nc], [a, na], [c, nc], [d, nd]]) { P.push(...p); Nn.push(...q); C.push(...col); } };
  for (let k = 0; k < n; k++) {
    const w0 = 2 * Math.PI * k / n, w1 = 2 * Math.PI * (k + 1) / n;
    const r0 = [0, Math.cos(w0), Math.sin(w0)], r1 = [0, Math.cos(w1), Math.sin(w1)];
    for (const [x0, x1, art] of BAND) {
      const col = art === 'w' ? WEISS : art === 'm' ? ((k % 6) < 2 ? WEISS : ASPH) : ((k * 7 + Math.round(x0 * 40)) % 5 === 0 ? ASPH2 : ASPH);
      quad([x0, r0[1], r0[2]], [x1, r0[1], r0[2]], [x1, r1[1], r1[2]], [x0, r1[1], r1[2]], r0, r0, r1, r1, col);
    }
    for (const sx of [-.5, .5]) {                                        // Stirnseiten: Wicklungen als Ringe
      const nx = [Math.sign(sx), 0, 0], R = 9;
      for (let j = 0; j < R; j++) {
        const a = j / R, b = (j + 1) / R, col = j === 0 ? [.09, .09, .10] : (j % 2 ? [.17, .17, .18] : [.11, .11, .12]);
        quad([sx, r0[1] * a, r0[2] * a], [sx, r0[1] * b, r0[2] * b], [sx, r1[1] * b, r1[2] * b], [sx, r1[1] * a, r1[2] * a], nx, nx, nx, nx, col);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2));
  g.setAttribute('uv2x', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0), 2));
  return g;
}
const ROLLEN = [];
function setzeRollen(liste) {
  while (ROLLEN.length < liste.length) {
    const m = new THREE.Mesh(rollenGeo(), MAT.Asphalt); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.matrixAutoUpdate = false;
    scene.add(m); ROLLEN.push(m);
  }
  ROLLEN.forEach((m, k) => {
    const z = liste[k]; m.visible = !!(z && z.an && z.r > .02);
    if (!m.visible) return;
    m.matrix.makeTranslation(z.pos[0], z.pos[1], z.r + (z.pos[2] || 0))
      .multiply(M4().makeRotationZ((z.gier || 0) - Math.PI / 2))          // lokale X = Rollenachse (quer zur Rollrichtung)
      .multiply(M4().makeRotationX(-(z.dreh || 0)))
      .multiply(M4().makeScale(z.b || 7.2, z.r, z.r));
  });
}
function setzeTruemmer(bruch) {
  for (const [n, f] of Object.entries(FLUG)) {
    const o = OBJ[n]; if (!o) continue;
    const t = (bruch === undefined || bruch === null) ? -1 : bruch - (f.verzoegerung || 0);
    if (t <= 0) { o.matrix.copy(BASIS[n]); continue; }
    const tl = f.t_land, ax = V3(f.achse).normalize();
    let p, ang;
    if (t < tl) { p = [f.start[0] + f.v0[0] * t, f.start[1] + f.v0[1] * t, f.start[2] + f.v0[2] * t - G_ * t * t / 2]; ang = f.omega * t; }
    else { const u = Math.min(1, (t - tl) / f.rutsch_t), e = 1 - (1 - u) * (1 - u);
      const lx = f.start[0] + f.v0[0] * tl, ly = f.start[1] + f.v0[1] * tl;
      p = [lerp(lx, f.ende[0], e), lerp(ly, f.ende[1], e), f.ruhe_z]; ang = f.omega * (tl + f.rutsch_t * .3 * e); }
    o.matrix.copy(M4().makeTranslation(...p).multiply(M4().makeRotationAxis(ax, ang)));
  }
}

// ---------- Punkt-Systeme: Goldsplitter (fliegen, landen, bleiben), Staub (weiche Wolken)
const PMAX = 9000;
function punktSystem(maxPx, additiv = false) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PMAX * 3), 3));
  g.setAttribute('farbe', new THREE.BufferAttribute(new Float32Array(PMAX * 4), 4));
  g.setAttribute('groesse', new THREE.BufferAttribute(new Float32Array(PMAX), 1));
  g.setAttribute('weich', new THREE.BufferAttribute(new Float32Array(PMAX), 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { skala: { value: 1000 }, maxPx: { value: maxPx } },
    vertexShader: `attribute vec4 farbe; attribute float groesse, weich; uniform float skala, maxPx; varying vec4 vF; varying float vW;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
        #include <logdepthbuf_vertex>
        float px = groesse*skala/max(.05,-mv.z);
        gl_PointSize = clamp(px, 1., maxPx); vF = vec4(farbe.rgb, farbe.a * min(1., px*px)); vW = weich; }`,
    fragmentShader: `varying vec4 vF; varying float vW;
      #include <logdepthbuf_pars_fragment>
      void main(){
      #include <logdepthbuf_fragment>
      vec2 c = gl_PointCoord-.5; float r = length(c)*2., a; vec3 col = vF.rgb;
      if (vW >= .5) { a = 1.-smoothstep(.1,1.,r); a *= a*.9; col *= 1.-.18*smoothstep(.2,.9,c.y+.5); }
      else { float w = vW*25.; vec2 q = mat2(cos(w),sin(w),-sin(w),cos(w))*c; a = (1.-smoothstep(.38,.46,abs(q.x)))*(1.-smoothstep(.16,.22,abs(q.y)));
        col *= .75 + .5*step(0.,q.y); }
      a *= vF.a; if (a < .004) discard; gl_FragColor = vec4(col, a); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; scene.add(p);
  return { p, g, n: 0, add(x, y, z, cr, cg, cb, ca, size, weich) { if (this.n >= PMAX || ca <= .003) return; const k = this.n++;
      const P = g.attributes.position.array, F = g.attributes.farbe.array; P[k * 3] = x; P[k * 3 + 1] = y; P[k * 3 + 2] = z;
      F[k * 4] = cr; F[k * 4 + 1] = cg; F[k * 4 + 2] = cb; F[k * 4 + 3] = ca; g.attributes.groesse.array[k] = size; g.attributes.weich.array[k] = weich; },
    fertig() { g.setDrawRange(0, this.n); for (const a of ['position', 'farbe', 'groesse', 'weich']) g.attributes[a].needsUpdate = true; } };
}
const SPLITTER = punktSystem(90); SPLITTER.p.renderOrder = 3;
const STAUB = punktSystem(900); STAUB.p.renderOrder = 4;
const STATUE = (NM.punkte && NM.punkte.statue) || {};
function goldSplitter(bruch) {
  if (bruch === undefined || bruch === null || bruch < 0 || !STATUE.insel_mitte) return;
  const c = STATUE.insel_mitte, z0 = (STATUE.sockel_oben_z || 2.5) + 3;
  for (let k = 0; k < 420; k++) {
    const vx = 6 + 12 * hash(5, k), vy = (hash(6, k) - .5) * 16, vz = 2 + 9 * hash(7, k), zs = z0 + (hash(8, k) - .5) * 5;
    const tl = (vz + Math.sqrt(vz * vz + 2 * G_ * zs)) / G_, t = Math.min(bruch, tl);
    const x = c[0] + vx * t, y = c[1] + vy * t, z = Math.max(.03, zs + vz * t - G_ * t * t / 2);
    const g = hash(9, k);
    SPLITTER.add(x, y, z, .95 + .05 * g, .68 + .2 * g, .18 + .2 * g, 1, .12 + .1 * hash(10, k), bruch < tl ? ((hash(11, k) * 6 + bruch * 9) % 12.5) / 25 : hash(12, k) * .49);
  }
  for (let k = 0; k < 40; k++) {                                     // Staubwolke am Sockel
    const tau = bruch, a = hash(20, k) * 6.28, rr = 1 + 6 * hash(21, k) * (1 - Math.exp(-tau * 1.5));
    const al = .55 * (1 - sm((tau - .4) / 2.2)) * sm(tau / .1);
    STAUB.add(c[0] + 2 + Math.cos(a) * rr + tau * 2, c[1] + Math.sin(a) * rr, .8 + 3 * hash(22, k) * (1 - Math.exp(-tau)), .93, .91, .86, al, 2 + 3 * hash(23, k) + tau * 1.5, .9);
  }
}
function staub(t, i) {                                              // rg.staub: [{t0,t1,auto|pos,rate,groesse,farbe}]
  for (const [q, d] of (rg.staub || []).entries()) {
    if (t < d.t0) continue;
    const rate = d.rate || 12, leben = d.leben || 1.8, n = Math.floor((Math.min(t, d.t1) - d.t0) * rate);
    for (let k = Math.max(0, n - Math.ceil(leben * rate)); k <= n; k++) {
      const te = d.t0 + k / rate, tau = t - te; if (tau < 0 || tau > leben) continue;
      let p = d.pos;
      if (d.auto) { const bb = B[Math.max(0, Math.min(N - 1, Math.round(te * FPS)))]; const z = (bb.autos || {})[d.auto]; if (!z || z.an === false) continue;
        const hx = (NA[d.auto] && NA[d.auto].hinten_x) || -2, c = Math.cos(z.gier || 0), sn = Math.sin(z.gier || 0), sy = (hash(q, k, 3) - .5) * 2.2;
        p = [z.pos[0] + c * hx - sn * sy, z.pos[1] + sn * hx + c * sy, .3]; }
      if (!p) continue;
      const u = tau / leben, gr = (d.groesse || 1.2) * (.6 + 1.6 * u), f = d.farbe || [.86, .78, .6];
      STAUB.add(p[0] + (hash(q, k, 1) - .5) * 2 * u * 2, p[1] + (hash(q, k, 2) - .5) * 2 * u * 2, p[2] + .5 * u + gr * .3, f[0], f[1], f[2], .5 * (1 - u) * sm(u / .08), gr, .9);
    }
  }
}

// ======================================================================================================================
// ---------- atm01: Licht, Lampen, Regen, Glas, Geld, Tauben, Fliege, Spritzer, Handy, Überwachung
// ======================================================================================================================
const P_ = NM.punkte || {};
const ATM = L => P_['atm_' + String(L).toLowerCase()] || null;
// Standard-Materialien (Scheine, Handy) bekommen Umgebungslicht über das Halbkugel-Licht; „gemalt“ rechnet sein Umgebungslicht selbst
const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x8a7f74, 1.8); scene.add(hemi);
// Lichtstimmungen (regie b.licht = Name oder {name: gewicht, ...}); fig = Tönung der Figurentafeln (sie sind ungeleuchtet)
const LICHT = {
  mittag: { amb: [.80, .87, 1.10], sonne: 1.06, sf: [1, 1, 1], belicht: 1.0, himmel: [1, 1, 1], dunst: sz.dunst || [.65, .75, .9], fig: [1, 1, 1], nass: 0 },
  abend: { amb: [1.05, .84, .72], sonne: .62, sf: [1, .72, .48], belicht: 1.04, himmel: [1.0, .70, .58], dunst: [.86, .66, .55], fig: [1, .9, .8], nass: 0 },
  wohnzimmer: { amb: [1.14, .96, .80], sonne: .55, sf: [1, .74, .5], belicht: 1.06, himmel: [.85, .62, .55], dunst: [.8, .62, .52], fig: [1, .94, .86], nass: 0 },
  nacht: { amb: [.21, .26, .44], sonne: .10, sf: [.55, .65, 1], belicht: 1.12, himmel: [.08, .11, .24], dunst: [.05, .07, .14], fig: [.86, .86, .96], nass: 0 },
  abendregen: { amb: [.40, .44, .58], sonne: .08, sf: [.7, .78, 1], belicht: 1.08, himmel: [.20, .23, .32], dunst: [.26, .29, .38], fig: [.84, .86, .95], nass: 1 },
  restaurant: { amb: [1.02, .86, .72], sonne: .0, sf: [1, .8, .6], belicht: 1.06, himmel: [.30, .26, .40], dunst: [.5, .4, .36], fig: [1, .95, .88], nass: 0 },
  familie: { amb: [1.08, .92, .76], sonne: .0, sf: [1, .8, .6], belicht: 1.06, himmel: [.20, .23, .32], dunst: [.26, .29, .38], fig: [1, .95, .88], nass: 0 },
  kiosk_tag: { amb: [1.06, .93, .78], sonne: .0, sf: [1, .9, .75], belicht: 1.05, himmel: [.80, .90, 1.05], dunst: [.70, .76, .86], fig: [1, .97, .92], nass: 0 },
  kiosk2: { amb: [.96, 1.00, .82], sonne: .0, sf: [1, .95, .8], belicht: 1.05, himmel: [.80, .90, 1.05], dunst: [.70, .78, .84], fig: [.99, 1, .94], nass: 0 },
  strasse_tag: { amb: [.84, .90, 1.08], sonne: 1.0, sf: [1, .97, .9], belicht: 1.0, himmel: [.95, 1, 1.05], dunst: [.68, .77, .9], fig: [1, 1, 1], nass: 0 },
  baeckerei_morgen: { amb: [1.10, .92, .74], sonne: .0, sf: [1, .8, .55], belicht: 1.07, himmel: [1.05, .82, .66], dunst: [.9, .74, .62], fig: [1, .95, .86], nass: 0 },
  baeckerei_mittag: { amb: [1.02, .98, .92], sonne: .0, sf: [1, 1, .95], belicht: 1.04, himmel: [.9, .98, 1.08], dunst: [.72, .8, .9], fig: [1, .99, .97], nass: 0 },
  eck_abend: { amb: [.92, .80, .70], sonne: .0, sf: [1, .8, .6], belicht: 1.08, himmel: [.20, .23, .32], dunst: [.26, .29, .38], fig: [.98, .92, .86], nass: 1 },
  regen: { amb: [.66, .70, .80], sonne: .22, sf: [.8, .86, 1], belicht: 1.03, himmel: [.46, .49, .56], dunst: [.52, .56, .62], fig: [.96, .97, 1], nass: 1 },
  // kleid01: Boutique (warm, hell), Club (Nacht, pink/blau), Atelier am verregneten Morgen (grau draußen, warm drinnen)
  boutique: { amb: [1.08, .96, .86], sonne: .0, sf: [1, .9, .78], belicht: 1.05, himmel: [.85, .92, 1.05], dunst: [.72, .78, .88], fig: [1, .97, .94], nass: 0 },
  party: { amb: [.62, .40, .78], sonne: .0, sf: [1, .5, .9], belicht: 1.12, himmel: [.06, .04, .12], dunst: [.10, .06, .16], fig: [1, .86, .98], nass: 0 },
  kb_morgen: { amb: [.96, .88, .80], sonne: .0, sf: [1, .85, .7], belicht: 1.06, himmel: [.46, .49, .56], dunst: [.52, .56, .62], fig: [.98, .94, .90], nass: 1 },
};
function mischLicht(l) {
  const g = typeof l === 'string' ? { [l]: 1 } : (l && Object.keys(l).length ? l : { mittag: 1 });
  const o = { amb: [0, 0, 0], sonne: 0, sf: [0, 0, 0], belicht: 0, himmel: [0, 0, 0], dunst: [0, 0, 0], fig: [0, 0, 0], nass: 0 };
  let s_ = 0; for (const v of Object.values(g)) s_ += v; s_ = s_ || 1;
  for (const [n, v] of Object.entries(g)) { const L = LICHT[n] || LICHT.mittag, u = v / s_;
    for (const k of Object.keys(o)) { if (Array.isArray(o[k])) for (let j = 0; j < 3; j++) o[k][j] += L[k][j] * u; else o[k] += L[k] * u; } }
  return o;
}
const FIGT = new THREE.Color(1, 1, 1);                               // Tafel-Tönung dieses Bildes
function objMitte(n) {
  const o = OBJ[n]; if (!o) return null; const bx = new THREE.Box3();
  for (const m of o.children) { m.geometry.computeBoundingBox(); bx.union(m.geometry.boundingBox.clone().applyMatrix4(o.matrix)); }
  return bx.getCenter(new THREE.Vector3());
}
const HOF_TEX = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
function hofSprite(farbe) { const s_ = new THREE.Sprite(new THREE.SpriteMaterial({ map: HOF_TEX, color: farbe, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  s_.renderOrder = 6; s_.visible = false; scene.add(s_); return s_; }
// Lampen: rg.lampen [{name, pos, farbe, staerke (cd), weite, hof_r, reich (für Tafeln)}], je Bild b.lampen {name: 0..1}
const LAMPEN = (rg.lampen || []).map(d => { const f = new THREE.Color(...(d.farbe || [1, .8, .55]));
  const l = new THREE.PointLight(f, 0, d.weite || 0, 2); l.position.set(...d.pos); l.visible = false; scene.add(l);
  const h = hofSprite(f); h.position.set(...d.pos); return { d, l, h }; });
function setzeLampen(b) {
  const w = b.lampen || {};
  for (const L of LAMPEN) { const a = w[L.d.name] || 0; L.a = a; L.l.intensity = (L.d.staerke || 40) * a * (VQ.licht ? VQM.VQ_LICHT.lampe : 1); L.l.visible = a > .001;
    L.h.visible = a > .01 && L.d.hof !== false; L.h.scale.setScalar((L.d.hof_r || .9) * Math.min(1, a)); }
}
// REC-Lämpchen (ATM_F_Rec) mit Lichthof
const REC_POS = objMitte('ATM_F_Rec'); const REC_HOF = hofSprite(new THREE.Color(1, .18, .1)); if (REC_POS) REC_HOF.position.copy(REC_POS);

// ---------- Regen (dünne Striche um die Kamera, an die Welt gebunden, fallen schräg im Wind)
const RN = 3200;
const REGEN = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xc8d4e6, transparent: true, opacity: .30, depthWrite: false, side: THREE.DoubleSide }), RN);
REGEN.frustumCulled = false; REGEN.renderOrder = 5; REGEN.count = 0; scene.add(REGEN);
const _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _p = new THREE.Vector3();
function regen(t, cp, staerke) {
  REGEN.visible = staerke > .01; if (!REGEN.visible) { REGEN.count = 0; return; }
  const BOX = 18, HZ = 14, v = 8.5, WX_ = 1.1, WY_ = .35, L = .5, Wd = .011;
  const fall = new THREE.Vector3(WX_, WY_, -v).normalize();
  const wrap = (a, c) => c + ((((a - c) % BOX) + BOX * 1.5) % BOX) - BOX / 2;
  const basis = Math.max(0, cp.z - HZ * .35), ziel_ = Math.floor(RN * Math.min(1, staerke)); let n = 0;
  REGEN.material.color.setRGB(.78 * FIGT.r + .1, .83 * FIGT.g + .1, .9 * FIGT.b + .1);
  for (let k = 0; k < ziel_; k++) {
    const zr = ((hash(3, k) * HZ - v * t) % HZ + HZ) % HZ;
    _p.set(wrap(hash(1, k) * BOX * 7 + WX_ * t, cp.x), wrap(hash(2, k) * BOX * 7 + WY_ * t, cp.y), basis + zr);
    if (_p.distanceTo(cp) < .8) continue;
    if (_p.x > 2.9 && _p.x < 17.1 && _p.y > 71.95 && _p.y < 81.1 && _p.z < 3.3) continue;          // paket01: nie im Haus
    _y.copy(fall).multiplyScalar(-L); _z.subVectors(cp, _p).normalize();
    _x.crossVectors(_y, _z).normalize().multiplyScalar(Wd); _z.crossVectors(_x, _y).normalize();
    _m.makeBasis(_x, _y, _z).setPosition(_p); REGEN.setMatrixAt(n++, _m);
  }
  REGEN.count = n; REGEN.instanceMatrix.needsUpdate = true;
}
// ---------- Glasscheibe der alten Filiale (Welt hat nur die Öffnung): leichte Spiegelung + Tropfen + Rinnsale bei Regen
const FEN = (P_.filiale || {}).fenster;
const GLAS = (() => {
  if (!FEN) return null;
  const [a, b] = FEN, bw = Math.max(.2, Math.hypot(b[0] - a[0], b[1] - a[1])), bh = Math.abs(b[2] - a[2]);
  const mk = (male) => { const c = document.createElement('canvas'); c.width = c.height = 1024; male(c.getContext('2d'));
    const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(bw / 1.6, bh / 1.6); tx.colorSpace = THREE.SRGBColorSpace; return tx; };
  const tropfen = mk(x => { for (let k = 0; k < 1100; k++) { const px = hash(40, k) * 1024, py = hash(41, k) * 1024, r = 2 + 10 * hash(42, k) ** 2;
      x.fillStyle = 'rgba(25,35,50,.30)'; x.beginPath(); x.ellipse(px, py, r, r * 1.2, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(235,245,255,.75)'; x.beginPath(); x.arc(px - r * .3, py - r * .35, r * .33, 0, 7); x.fill(); } });
  const rinnsal = mk(x => { for (let k = 0; k < 30; k++) { const px = hash(43, k) * 1024, y0 = hash(44, k) * 1024, l = 260 + 420 * hash(45, k);
      x.strokeStyle = 'rgba(230,240,255,.30)'; x.lineWidth = 3 + 3 * hash(46, k); x.beginPath(); x.moveTo(px, y0);
      for (let s_ = 1; s_ <= 12; s_++) x.lineTo(px + 10 * Math.sin(s_ * 1.7 + k), y0 + l * s_ / 12); x.stroke(); } });
  const geo = new THREE.PlaneGeometry(bw, bh), g = new THREE.Group();
  const spiegel = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xa9bccf, transparent: true, opacity: .11, depthWrite: false, side: THREE.DoubleSide }));
  const t1 = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tropfen, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  const t2 = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: rinnsal, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  for (const m of [spiegel, t1, t2]) { m.renderOrder = 2; g.add(m); }
  g.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  g.rotation.set(Math.PI / 2, 0, Math.atan2(b[1] - a[1], b[0] - a[0]), 'ZXY');
  scene.add(g); return { g, t1, t2, rinnsal };
})();
function setzeGlas(t, nass) { if (!GLAS) return; GLAS.t1.material.opacity = nass; GLAS.t2.material.opacity = nass; GLAS.rinnsal.offset.y = (t * .045) % 1;
  GLAS.t1.material.color.copy(FIGT); GLAS.t2.material.color.copy(FIGT); }

// ---------- Geldscheine als echte 3D-Blätter (Instanzen, werfen Schatten): 100 grün, 50 orange, 20 blau (keine echten Banknoten)
function scheinTex(wert_, c1, c2) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = c1; x.fillRect(0, 0, 256, 128); x.strokeStyle = c2; x.lineWidth = 6; x.strokeRect(7, 7, 242, 114);
  x.globalAlpha = .25; x.fillStyle = c2; for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(150 + k * 9, 64, 34 - k * 4, 0, 7); x.fill(); } x.globalAlpha = 1;
  x.fillStyle = '#ffffff'; x.globalAlpha = .55; x.beginPath(); x.ellipse(196, 64, 30, 38, 0, 0, 7); x.fill(); x.globalAlpha = 1;
  x.fillStyle = c2; x.font = '900 54px "Arial Black", Arial'; x.textBaseline = 'middle'; x.fillText(wert_, 20, 46);
  x.font = '900 40px Arial'; x.fillText('€', 26, 96); x.font = '700 20px Arial'; x.fillText(wert_, 206, 108);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const GMAX = 3000;
function gutscheinTex() {                                             // paket01: Gutschein-Karte (rosa/gold, „GUTSCHEIN 50 €“, Schleife)
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 256, 128); g.addColorStop(0, '#ff5fa2'); g.addColorStop(1, '#c2185b'); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#ffd23a'; x.fillRect(176, 0, 16, 128); x.fillRect(0, 56, 256, 16);
  x.strokeStyle = '#fff3c4'; x.lineWidth = 5; x.strokeRect(6, 6, 244, 116);
  x.fillStyle = '#ffffff'; x.font = '900 25px "Arial Black", Arial'; x.textBaseline = 'middle'; x.fillText('GUTSCHEIN', 12, 32);
  x.fillStyle = '#ffd23a'; x.font = '900 44px "Arial Black", Arial'; x.fillText('50 €', 22, 98);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function schein5Tex(wert_, c1, c2, c3, px = 512) {                  // fuenfziger01: eigener Entwurf wie die 2D-Scheine (10 rot-orange, 50 grün-gold), keine echten Banknoten
  const c = document.createElement('canvas'); c.width = px; c.height = px / 2; const x = c.getContext('2d'), k = px / 512; x.scale(k, k);
  const g = x.createLinearGradient(0, 0, 512, 256); g.addColorStop(0, c1); g.addColorStop(1, c3); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  x.strokeStyle = c2; x.lineWidth = 12; x.strokeRect(12, 12, 488, 232); x.lineWidth = 3; x.strokeRect(26, 26, 460, 204);
  x.globalAlpha = .22; x.strokeStyle = c2; x.lineWidth = 5; for (let q = 0; q < 6; q++) { x.beginPath(); for (let u = 0; u <= 512; u += 8) x.lineTo(u, 60 + q * 30 + 12 * Math.sin(u / 34 + q)); x.stroke(); } x.globalAlpha = 1;
  x.fillStyle = '#fff0c4'; x.beginPath(); x.arc(256, 128, 86, 0, 7); x.fill(); x.strokeStyle = c2; x.lineWidth = 8; x.stroke();
  x.fillStyle = c2; x.font = '900 122px "Arial Black", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(wert_, 256, 134);
  x.font = '900 50px "Arial Black", Arial'; x.fillText(wert_, 70, 62); x.fillText(wert_, 442, 198);
  const st = (cx, cy, r_) => { x.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, rr = q % 2 ? r_ * .45 : r_; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); };
  x.fillStyle = '#ffd23a'; st(440, 62, 26); st(72, 196, 26);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
}
function bonbonTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#ff5a6e'; x.beginPath(); x.moveTo(78, 64); x.lineTo(8, 14); x.lineTo(8, 114); x.closePath(); x.fill(); x.beginPath(); x.moveTo(178, 64); x.lineTo(248, 14); x.lineTo(248, 114); x.closePath(); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(128, 64, 62, 50, 0, 0, 7); x.fill();
  x.save(); x.clip(); x.fillStyle = '#e8243c'; for (let q = -3; q < 6; q++) { x.beginPath(); x.moveTo(60 + q * 34, 10); x.lineTo(82 + q * 34, 10); x.lineTo(62 + q * 34, 118); x.lineTo(40 + q * 34, 118); x.closePath(); x.fill(); } x.restore();
  x.strokeStyle = '#4a1a2a'; x.lineWidth = 7; x.beginPath(); x.ellipse(128, 64, 62, 50, 0, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const TEX10 = () => schein5Tex('10', '#f7a257', '#7a1c08', '#f0703a', 1024);
const GART = { '100': 0, '50alt': 1, '20': 2, G: 3, '50': 4, '10': 5, bonbon: 6 };
const GELD = [['100', '#86c493', '#2c6a3a'], ['50', '#f2ae68', '#93531a'], ['20', '#86b1ea', '#2a4f8f'], ['G'], ['50n'], ['10n'], ['B']].map(([w_, c1, c2]) => {
  const map = w_ === 'G' ? gutscheinTex() : w_ === '50n' ? schein5Tex('50', '#a9d86a', '#2f6b1f', '#e2cf5a') : w_ === '10n' ? TEX10() : w_ === 'B' ? bonbonTex() : scheinTex(w_, c1, c2);
  const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.15, .075), new THREE.MeshLambertMaterial({ map, side: THREE.DoubleSide, alphaTest: w_ === 'B' ? .5 : 0 }), GMAX);
  m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.count = 0; scene.add(m); return m; });
ZEHN_MAT.map = TEX10(); ZEHN_MAT.needsUpdate = true;
const ZEHN_HOF = hofSprite(new THREE.Color(1, .82, .35)); ZEHN_HOF.renderOrder = 0;
const _o = new THREE.Object3D(), GN = [0, 0, 0, 0, 0, 0, 0];
function schein(art, x, y, z, rx, ry, rz, s_ = 1) {
  if (GN[art] >= GMAX) return; if (Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) < .9) return;   // nie direkt vor der Kamera/Gesicht
  _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz, 'ZYX'); _o.scale.setScalar(art === 3 ? 1.5 * s_ : art === 6 ? 1.15 * s_ : art >= 4 ? 1.25 * s_ : s_); _o.updateMatrix(); GELD[art].setMatrixAt(GN[art]++, _o.matrix);
}
// rg.geld: [{typ:'flug', t0,t1, pos, dir, speed, spread, rate, boden} | {typ:'regen', t0,t1, mitte, radius, hoehe, rate, boden}
//           | {typ:'berg'|'saeule', t0,t1, pos, n, radius, hoehe, dicke, gier} | {typ:'schlitz', atm, t0, t1, n, raus}]; sichtbar:[a,b], nur100
function geld(t) {
  GN.fill(0);
  for (const [q, d] of (rg.geld || []).entries()) {
    if (d.sichtbar && (t < d.sichtbar[0] || t > d.sichtbar[1])) continue;
    const art = k => d.art !== undefined ? (GART[d.art] ?? d.art) : d.gutschein ? 3 : d.nur100 ? 0 : (hash(q, k, 50) < .6 ? 0 : hash(q, k, 50) < .85 ? 1 : 2);
    if (d.typ === 'flug' || d.typ === 'regen') {
      if (t < d.t0) continue;
      const rate = d.rate || 20, n = Math.floor((Math.min(t, d.t1) - d.t0) * rate), boden = d.boden ?? 0;
      for (let k = 0; k <= n; k++) {
        const te = d.t0 + k / rate, tau = t - te; if (tau < 0) continue;
        let x, y, z, vx = 0, vy = 0, vz = 0;
        if (d.typ === 'regen' && d.rechteck) { const R_ = d.rechteck; x = lerp(R_[0], R_[1], hash(q, k, 1)); y = lerp(R_[2], R_[3], hash(q, k, 2)); z = d.mitte[2] + (d.hoehe || 4) * (.8 + .4 * hash(q, k, 3)); }
        else if (d.typ === 'regen') { const a = hash(q, k, 1) * 6.2832, rr = (d.radius || 2) * Math.sqrt(hash(q, k, 2));
          x = d.mitte[0] + Math.cos(a) * rr; y = d.mitte[1] + Math.sin(a) * rr; z = d.mitte[2] + (d.hoehe || 4) * (.8 + .4 * hash(q, k, 3)); }
        else { [x, y, z] = d.pos; const dir = d.dir || [0, 0, 1], sp = (d.speed || 3) * (.7 + .6 * hash(q, k, 4)), sr = d.spread || .6;
          vx = dir[0] * sp + (hash(q, k, 5) - .5) * 2 * sr; vy = dir[1] * sp + (hash(q, k, 6) - .5) * 2 * sr; vz = dir[2] * sp + (hash(q, k, 7) - .5) * 2 * sr; }
        const kd = 2.2, fl = d.flatter ?? 1, vf = d.fall || 1.1, Z = u => z + vz * (1 - Math.exp(-kd * u)) / kd - vf * u;          // Luftwiderstand, dann Flattern (~1,1 m/s)
        const XY = u => { const dv = (1 - Math.exp(-kd * u)) / kd; return [x + vx * dv + .12 * fl * Math.sin(u * 4.1 + k) * Math.min(1, u * 3), y + vy * dv + .12 * fl * Math.cos(u * 3.3 + k) * Math.min(1, u * 3)]; };
        let lieg = boden + .002 + .0016 * (k % 9);
        for (const F_ of (d.flaechen || [])) {                        // Theke/Kasse/Tisch: landet dort und bleibt liegen (fällt nie hindurch)
          const zf = F_[4] + .004 + .0016 * (k % 5); if (zf <= lieg || z < zf) continue;
          let lo = 0, hi = 30; for (let it = 0; it < 26; it++) { const mi = (lo + hi) / 2; if (Z(mi) > zf) lo = mi; else hi = mi; }
          const [qx, qy] = XY(hi); if (qx >= F_[0] && qx <= F_[1] && qy >= F_[2] && qy <= F_[3]) lieg = zf; }
        if (Z(tau) <= lieg) {                                         // gelandet: flach, bleibt liegen (Spuren bleiben)
          let lo = 0, hi = tau; for (let it = 0; it < 22; it++) { const mi = (lo + hi) / 2; if (Z(mi) > lieg) lo = mi; else hi = mi; }
          const [px, py] = XY(hi); schein(art(k), px, py, lieg, 0, 0, hash(q, k, 8) * 6.28);
        } else { const [px, py] = XY(tau);
          schein(art(k), px, py, Z(tau), tau * (2.5 + 3 * hash(q, k, 9)) + hash(q, k, 10) * 6, Math.sin(tau * 3 + k) * .9, hash(q, k, 11) * 6.28 + tau * 1.5); }
      }
    } else if (d.typ === 'berg' || d.typ === 'saeule') {
      const u = (d.t1 > d.t0 ? sm((t - d.t0) / (d.t1 - d.t0)) : (t >= d.t0 ? 1 : 0)) * (d.ab ? 1 - sm((t - d.ab[0]) / (d.ab[1] - d.ab[0])) * (d.ab[2] ?? 1) : 1), N_ = d.n || 200, n = Math.floor(N_ * u), p = d.pos;
      for (let k = 0; k < n; k++) {
        if (d.typ === 'berg') { const f = k / N_, rr = (d.radius || .5) * (1 - f * .85) * Math.sqrt(hash(q, k, 12)), a = hash(q, k, 13) * 6.2832;
          schein(art(k), p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr, p[2] + (d.hoehe || .4) * f + .003, (hash(q, k, 14) - .5) * .35, (hash(q, k, 15) - .5) * .35, hash(q, k, 16) * 6.28); }
        else schein(art(k), p[0] + (hash(q, k, 17) - .5) * .012, p[1] + (hash(q, k, 18) - .5) * .012, p[2] + .0015 + k * (d.dicke || .003), 0, 0, (d.gier || 0) + (hash(q, k, 19) - .5) * .12);
      }
    } else if (d.typ === 'schlitz') {                                 // Scheine schauen aus dem Ausgabeschlitz (lange Seite quer)
      const A = ATM(d.atm); if (!A || !A.schlitz || t < d.t0 || t >= d.t1) continue;
      const u = sm((t - d.t0) / (d.raus || .6)), bg = RAD(A.blick_grad || 0), dx = Math.cos(bg), dy = Math.sin(bg);
      for (let k = 0; k < (d.n || 5); k++) { const o_ = .06 * u - .03;
        schein(d.art ?? 0, A.schlitz[0] + dx * o_, A.schlitz[1] + dy * o_, A.schlitz[2] + k * .0025 - .005, 0, (hash(q, k, 20) - .5) * .05, bg + Math.PI / 2 + (hash(q, k, 21) - .5) * .05); }
    }
  }
  GELD.forEach((m, i) => { m.count = GN[i]; m.instanceMatrix.needsUpdate = true; });
}

// ---------- Tauben (s02: fliegen beim Schrei auf) – rg.tauben {t0, pos:[x,y,z], n, radius, weg:[dx,dy]}
function taubeTex(pose) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.lineJoin = 'round'; x.strokeStyle = '#2a2730'; x.lineWidth = 3;
  const fl = (pts, f) => { x.fillStyle = f; x.beginPath(); x.moveTo(...pts[0]); for (const p of pts.slice(1)) x.lineTo(...p); x.closePath(); x.fill(); x.stroke(); };
  if (pose === 'auf') fl([[56, 66], [40, 14], [74, 26], [78, 64]], '#7c8394');                  // Flügel hinten oben
  fl([[20, 70], [34, 62], [34, 78]], '#5c6272');                                                   // Schwanz
  x.fillStyle = '#9aa1b0'; x.beginPath(); x.ellipse(60, 70, 30, 17, -.1, 0, 7); x.fill(); x.stroke(); // Körper
  x.fillStyle = '#6f8a86'; x.beginPath(); x.ellipse(84, 60, 9, 12, .3, 0, 7); x.fill();              // Hals schillernd
  x.fillStyle = '#8e95a5'; x.beginPath(); x.arc(92, 50, 11, 0, 7); x.fill(); x.stroke();             // Kopf
  fl([[102, 49], [112, 52], [102, 54]], '#e0a040');                                                // Schnabel
  x.fillStyle = '#ff7a2a'; x.beginPath(); x.arc(95, 47, 2.6, 0, 7); x.fill();                      // Auge
  if (pose === 'sitz') { fl([[42, 64], [74, 62], [66, 80], [38, 76]], '#7c8394'); x.strokeStyle = '#c0504a'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(56, 86); x.lineTo(54, 100); x.moveTo(66, 86); x.lineTo(66, 100); x.stroke(); }
  if (pose === 'ab') fl([[56, 72], [44, 112], [76, 102], [78, 74]], '#7c8394');                    // Flügel unten
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const TAUBE_TEX = { sitz: taubeTex('sitz'), auf: taubeTex('auf'), ab: taubeTex('ab') };
const TB = rg.tauben || null, TAUBEN = [];
if (TB) for (let k = 0; k < (TB.n || 7); k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TAUBE_TEX.sitz, alphaTest: .3 })); sp.renderOrder = 2; scene.add(sp); TAUBEN.push(sp); }
function tauben(t) {
  if (!TB) return;
  TAUBEN.forEach((sp, k) => {
    const a = hash(60, k) * 6.2832, rr = (TB.radius || 1.6) * Math.sqrt(hash(61, k)), bx = TB.pos[0] + Math.cos(a) * rr, by = TB.pos[1] + Math.sin(a) * rr;
    const re = hash(62, k) < .5 ? 1 : -1, gr = .30 + .06 * hash(63, k); sp.material.color.copy(FIGT);
    const tau = t - TB.t0 - .12 * hash(64, k);
    if (tau < 0) {                                                    // picken: Kopf nickt, kleine Trippelschritte
      const pk = Math.max(0, Math.sin(t * 5 + k * 1.7)); sp.material.map = TAUBE_TEX.sitz;
      sp.position.set(bx + .05 * Math.sin(t * .7 + k), by, (TB.pos[2] || 0) + gr * .42 - .03 * pk); sp.scale.set(gr * re, gr, 1); sp.visible = true; return; }
    const wg = TB.weg || [Math.cos(a), Math.sin(a)], vh = 3 + 2 * hash(65, k), vz = 2.4 + 1.6 * hash(66, k);
    const dx = wg[0] + .6 * Math.cos(a), dy = wg[1] + .6 * Math.sin(a), l = Math.hypot(dx, dy) || 1;
    sp.position.set(bx + dx / l * vh * tau, by + dy / l * vh * tau, (TB.pos[2] || 0) + gr * .42 + vz * tau + .9 * tau * tau);
    sp.material.map = (Math.floor(tau * 14 + k) % 2) ? TAUBE_TEX.auf : TAUBE_TEX.ab; sp.scale.set(gr * re * 1.15, gr * 1.15, 1); sp.visible = tau < 5;
  });
}
// ---------- Tropfen-Teilchen: Spritzer (Schweißfontäne s25) rg.spritzer [{t0,t1,pos,dir,speed,spread,rate,leben,farbe,groesse,boden}], Fliege rg.fliege {pos,t0,t1}
const TROPFEN = punktSystem(70); TROPFEN.p.renderOrder = 4;
function spritzer(t) {
  for (const [q, d] of (rg.spritzer || []).entries()) {
    if (t < d.t0) continue;
    const rate = d.rate || 40, leben = d.leben || 1.1, n = Math.floor((Math.min(t, d.t1) - d.t0) * rate), f = d.farbe || [.78, .9, 1];
    for (let k = Math.max(0, n - Math.ceil(leben * rate)); k <= n; k++) {
      const te = d.t0 + k / rate, tau = t - te; if (tau < 0 || tau > leben) continue;
      const dir = d.dir || [0, 0, 1], sp = (d.speed || 2.5) * (.7 + .6 * hash(q, k, 30)), sr = d.spread || .8;
      const x = d.pos[0] + (dir[0] * sp + (hash(q, k, 31) - .5) * 2 * sr) * tau, y = d.pos[1] + (dir[1] * sp + (hash(q, k, 32) - .5) * 2 * sr) * tau;
      const z = d.pos[2] + (dir[2] * sp + (hash(q, k, 33) - .5) * sr) * tau - 4.9 * tau * tau; if (z < (d.boden ?? 0)) continue;
      TROPFEN.add(x, y, z, f[0] * FIGT.r, f[1] * FIGT.g, f[2] * FIGT.b, .9 * (1 - sm((tau - leben * .75) / (leben * .25))), (d.groesse || .03) * (.7 + .6 * hash(q, k, 34)), .9);
    }
  }
  const F_ = rg.fliege;
  if (F_ && t >= F_.t0 && t <= F_.t1) { const u = t * 6.3;            // Fliege summt in Achten vor dem Uralt-Kasten
    TROPFEN.add(F_.pos[0] + .22 * Math.sin(u) + .05 * Math.sin(u * 7.3), F_.pos[1] + .12 * Math.sin(u * 1.9), F_.pos[2] + .15 * Math.sin(u * 2) + .04 * Math.cos(u * 9.1), .05, .05, .06, 1, .02, .9); }
}
// ---------- Handy auf dem Couchtisch (s13): vibriert, hüpft über den Tisch, Bildschirm „STADTBANK“ – rg.handy {pos, gier, t0 (klingelt), t1 (genommen), richtung}
const HD = rg.handy || null;
const HANDY = (() => {
  if (!HD) return null;
  const c = document.createElement('canvas'); c.width = 270; c.height = 580; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = new THREE.Group();
  const korpus = new THREE.Mesh(new THREE.BoxGeometry(.075, .158, .009), new THREE.MeshLambertMaterial({ color: 0x17191f })); korpus.castShadow = korpus.receiveShadow = true;
  const sch = new THREE.Mesh(new THREE.PlaneGeometry(.069, .149), new THREE.MeshBasicMaterial({ map: tex })); sch.position.z = .0047;
  const kam = new THREE.Mesh(new THREE.CircleGeometry(.0035, 16), new THREE.MeshBasicMaterial({ color: 0x050506 })); kam.position.set(0, .068, .0049);
  g.add(korpus, sch, kam); g.visible = false; scene.add(g); return { g, c, tex, sch };
})();
function setzeHandy(t) {
  if (!HANDY) return;
  const sichtbar = t < HD.t1 && (HD.ab === undefined || t >= HD.ab); HANDY.g.visible = sichtbar; if (!sichtbar) return;
  const klingelt = t >= HD.t0, tau = Math.max(0, t - HD.t0), ri = HD.richtung || [1, 0];
  const hop = klingelt ? .016 * Math.abs(Math.sin(t * 27)) : 0, wa = klingelt ? .14 * Math.sin(t * 53) : 0, weg = Math.min(.22, .09 * tau);
  HANDY.g.position.set(HD.pos[0] + ri[0] * weg, HD.pos[1] + ri[1] * weg, HD.pos[2] + .0045 + hop);
  HANDY.g.rotation.set(klingelt ? .05 * Math.sin(t * 61) : 0, klingelt ? .05 * Math.cos(t * 47) : 0, (HD.gier || 0) + wa, 'ZYX');
  const x = HANDY.c.getContext('2d'), w = 270, h = 580;
  if (!klingelt) { x.fillStyle = '#05060a'; x.fillRect(0, 0, w, h); HANDY.tex.needsUpdate = true; return; }
  const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#12305e'); gr.addColorStop(1, '#0a1730'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#cfe0ff'; x.font = '700 22px Arial'; x.fillText('Eingehender Anruf', w / 2, 70);
  const pu = (t * 1.6) % 1; x.strokeStyle = `rgba(255,255,255,${.5 * (1 - pu)})`; x.lineWidth = 5; x.beginPath(); x.arc(w / 2, 190, 55 + 45 * pu, 0, 7); x.stroke();
  x.fillStyle = '#f2c418'; x.beginPath(); x.arc(w / 2, 190, 52, 0, 7); x.fill(); x.fillStyle = '#1f3f8f'; x.font = '900 60px "Arial Black", Arial'; x.fillText('K', w / 2, 194);
  x.fillStyle = '#ffffff'; schrift(x, 'MODEHAUS KÖNIG', 40, w * .9); x.fillText('MODEHAUS KÖNIG', w / 2, 300); x.font = '700 22px Arial'; x.fillStyle = '#cfe0ff'; x.fillText('Kundenservice', w / 2, 345);
  for (const [cx, f] of [[70, '#e0392f'], [200, '#2fbf4f']]) { x.fillStyle = f; x.beginPath(); x.arc(cx, 480, 34, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.arc(cx, 484, 14, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
  HANDY.tex.needsUpdate = true;
}

// ---------- Überwachungsbild (s23/s24): b.ueberwachung {an, zaehler, zeit, zeitlupe, kreis:{p:[x,y,z], r, a}}
const HUD_C = document.createElement('canvas'); HUD_C.width = W; HUD_C.height = H;
const HUD_TEX = new THREE.CanvasTexture(HUD_C); HUD_TEX.colorSpace = THREE.SRGBColorSpace;
const hudSz = new THREE.Scene(); hudSz.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: HUD_TEX, transparent: true, depthTest: false, depthWrite: false })));
function maleHud(u, t, hu) {
  const x = HUD_C.getContext('2d'); x.clearRect(0, 0, W, H);
  if (hu && hu.an) { maleHandyUI(x, hu, t); HUD_TEX.needsUpdate = true; }
  if (!u || !u.an) return !!(hu && hu.an);
  const L = 70, R = W - 160, O = 250, Un = 1400;                     // sicherer Bereich (A2): rechts 150 px frei, nichts unter 1450
  x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 6;
  for (const [cx, cy, sx, sy] of [[L, O, 1, 1], [R, O, -1, 1], [L, Un, 1, -1], [R, Un, -1, -1]]) { x.beginPath(); x.moveTo(cx, cy + sy * 70); x.lineTo(cx, cy); x.lineTo(cx + sx * 70, cy); x.stroke(); }
  x.textBaseline = 'middle'; x.font = '700 46px Consolas, "Courier New", monospace'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 8;
  if (Math.floor(t * 2) % 2 === 0) { x.fillStyle = '#ff2a1a'; x.beginPath(); x.arc(L + 45, O + 60, 17, 0, 7); x.fill(); }
  x.fillStyle = '#ffffff'; x.textAlign = 'left'; x.fillText('REC', L + 75, O + 61);
  x.textAlign = 'right'; x.fillText('CAM 01', R - 20, O + 61);
  const s0 = 7 * 3600 + 42 * 60 + 10 + Math.floor(u.zeit_s ?? t), hh = String(Math.floor(s0 / 3600) % 24).padStart(2, '0'), mm = String(Math.floor(s0 / 60) % 60).padStart(2, '0'), ss = String(s0 % 60).padStart(2, '0');
  x.fillText(`${hh}:${mm}:${ss}`, R - 20, O + 121);
  x.textAlign = 'left';
  if (u.zaehler !== undefined) { x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(L + 20, O + 160, 520, 70); x.fillStyle = '#ffffff';
    x.fillText(`SCHEINE: ${u.zaehler} × 100 €`, L + 40, O + 196); }
  if (u.zeitlupe) { x.fillStyle = '#ffd23a'; x.fillText('▶ ZEITLUPE  0,25×', L + 40, O + 270); }
  if (u.kreis && u.kreis.p) {                                       // roter Kreis um den Ärmel (zeichnet sich)
    const v = V3(u.kreis.p).project(cam), sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H, a = Math.min(1, u.kreis.a ?? 1);
    x.shadowBlur = 0; x.strokeStyle = '#ff2020'; x.lineWidth = 11; x.lineCap = 'round';
    x.beginPath(); x.ellipse(sx, sy, u.kreis.r || 120, (u.kreis.r || 120) * .85, -.2, -Math.PI / 2, -Math.PI / 2 + a * 6.2832); x.stroke(); }
  HUD_TEX.needsUpdate = true; return true;
}

// ---------- paket01: Handy-Oberfläche als Bild über dem Film (ganzes Display im Bild, jede Zeile lesbar, keine Untertitel darauf)
//   b.handy_ui {an, app:'shop'|'berger', z:<Bild>, x, y (Mitte px), hoehe (px), u, e1..e3, voll (0..1 Display füllt das Bild), foto:'p1'|'p2',
//               zoom:{cx,cy,s}, kreis:{x,y,r,a} (Foto-Koordinaten 0..1), zaehler, wisch (0..1 p2 -> p1), dunkel (0..1)}
const FOTOS = {};
await Promise.all(['p1', 'p2', 'p3'].map(n => { const im = new Image(); im.src = 'fotos/' + n + '.jpg'; FOTOS[n] = im; return im.decode().catch(() => { FOTOS[n] = null; }); }));
function rrect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function fotoMalen(x, n, a, b, w, h, zoom) {
  const im = FOTOS[n]; x.save(); x.beginPath(); x.rect(a, b, w, h); x.clip();
  if (!im || !im.complete || !im.naturalWidth) { x.fillStyle = '#556'; x.fillRect(a, b, w, h); x.restore(); return; }
  const z = zoom || { cx: .5, cy: .5, s: 1 }, sc = Math.max(w / im.naturalWidth, h / im.naturalHeight) * (z.s || 1);
  const dw = im.naturalWidth * sc, dh = im.naturalHeight * sc;
  let ox = a + w / 2 - (z.cx ?? .5) * dw, oy = b + h / 2 - (z.cy ?? .5) * dh;
  ox = Math.min(a, Math.max(a + w - dw, ox)); oy = Math.min(b, Math.max(b + h - dh, oy));
  x.drawImage(im, ox, oy, dw, dh); x.restore(); return { ox, oy, dw, dh };
}
function maleHandyUI(x, h, t) {
  const v = sm(h.voll || 0), ph = h.hoehe || 1000, pw = ph * .5, cx = h.x ?? W / 2, cy = h.y ?? 760;
  if (h.dunkel) { x.fillStyle = `rgba(8,10,16,${.45 * h.dunkel * (1 - v)})`; x.fillRect(0, 0, W, H); }
  const rand = ph * .035, dx0 = cx - pw / 2 + rand, dy0 = cy - ph / 2 + rand * 1.6, dw0 = pw - 2 * rand, dh0 = ph - 3.2 * rand;
  const dx = lerp(dx0, 0, v), dy = lerp(dy0, 0, v), dw = lerp(dw0, W, v), dh = lerp(dh0, H, v);
  x.save(); x.globalAlpha = h.alpha ?? 1;
  if (v < .999) { x.globalAlpha = (h.alpha ?? 1) * (1 - v);
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 40; rrect(x, cx - pw / 2, cy - ph / 2, pw, ph, ph * .07); x.fillStyle = '#1b1a20'; x.fill(); x.shadowBlur = 0;
    x.strokeStyle = '#4a4852'; x.lineWidth = 5; x.stroke(); x.globalAlpha = h.alpha ?? 1; }
  x.save(); rrect(x, dx, dy, dw, dh, ph * .045 * (1 - v)); x.clip();
  const S = dw / 520;                                                  // Maßstab: Display 520 px breit
  const T = (txt, px, yy, farbe = '#1a1a22', gew = 900, xx = dx + dw / 2, al = 'center', maxB = dw * .9) => { x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = farbe;
    x.font = `${gew} ${px * S}px "Arial Black", Arial, sans-serif`; let p_ = px * S; while (x.measureText(txt).width > maxB && p_ > 8) { p_ -= 2; x.font = `${gew} ${p_}px "Arial Black", Arial, sans-serif`; } x.fillText(txt, xx, dy + yy * S); };
  const zeile = (yy, txt, rechts, farbe, an = 1) => { if (an <= 0) return; x.globalAlpha = Math.min(1, an) * (h.alpha ?? 1);
    rrect(x, dx + 24 * S, dy + (yy - 40) * S, dw - 48 * S, 80 * S, 18 * S); x.fillStyle = '#ffffff'; x.fill();
    T(txt, 30, yy, '#1a1a22', 800, dx + 48 * S, 'left', dw * .58); T(rechts, 32, yy, farbe, 900, dx + dw - 48 * S, 'right', dw * .34); x.globalAlpha = h.alpha ?? 1; };
  const app = h.app || 'shop', u = h.u ?? 1;
  if (app === 'shop') {
    x.fillStyle = '#eef2f7'; x.fillRect(dx, dy, dw, dh); x.fillStyle = '#ff7a1a'; x.fillRect(dx, dy, dw, 130 * S);
    T(h.z === 'shops' ? 'LÄDEN PRÜFEN' : 'MEINE RÜCKGABEN', 34, 72, '#ffffff');
    const z = h.z;
    if (z === 'meldung' || z === 'verloren') {
      rrect(x, dx + 24 * S, dy + 160 * S, dw - 48 * S, 230 * S, 22 * S); x.fillStyle = '#ffffff'; x.fill(); kartonIcon(x, dx + 110 * S, dy + 270 * S, .9 * S);
      T(z === 'verloren' ? 'Bestellung #7731' : 'Bestellung #4821', 30, 225, '#1a1a22', 900, dx + 200 * S, 'left', dw * .55); T('Status: zugestellt', 26, 285, '#2f9a4e', 800, dx + 200 * S, 'left', dw * .55);
      T(z === 'verloren' ? 'Familienladen' : 'Kopfhörer 89,99 €', 26, 335, '#555', 700, dx + 200 * S, 'left', dw * .55);
      const txt = z === 'verloren' ? 'ALS VERLOREN MELDEN' : 'PAKET NIE ANGEKOMMEN';
      const tip = u > .35 && u < .6; rrect(x, dx + 40 * S, dy + 470 * S, dw - 80 * S, 120 * S, 26 * S); x.fillStyle = tip ? '#b81e16' : '#e0392f'; x.fill();
      T(txt, 34, 530, '#ffffff', 900, dx + dw / 2, 'center', dw * .78);
      if (u > .3 && u < .7) { const r_ = (u - .3) / .4; x.strokeStyle = `rgba(255,255,255,${1 - r_})`; x.lineWidth = 8 * S; x.beginPath(); x.arc(dx + dw * .62, dy + 530 * S, (20 + 90 * r_) * S, 0, 7); x.stroke(); }
      if (u > .6) { const a = sm((u - .6) / .15); x.globalAlpha = a; rrect(x, dx + 40 * S, dy + 650 * S, dw - 80 * S, 150 * S, 26 * S); x.fillStyle = '#2fbf4f'; x.fill();
        T('GEMELDET ✓', 46, 725, '#ffffff'); x.globalAlpha = 1; }
    } else if (z === 'erstattet') {
      T('Reklamation', 32, 200, '#555', 800); T('ERSTATTET ✓', 56, 270, '#2f9a4e');
      zeile(400, 'Kopfhörer', '+89,99 €', '#2f9a4e', h.e1 || 0); zeile(500, 'Versandkosten', '+4,99 €', '#2f9a4e', h.e2 || 0);
      if ((h.e3 || 0) > 0) { const a = Math.min(1, h.e3), sk = 1 + .4 * Math.max(0, 1 - h.e3 * 2); x.save(); x.globalAlpha = a; x.translate(dx + dw / 2, dy + 680 * S); x.scale(sk, sk); x.translate(-(dx + dw / 2), -(dy + 680 * S));
        rrect(x, dx + 34 * S, dy + 600 * S, dw - 68 * S, 160 * S, 22 * S); const g = x.createLinearGradient(dx, 0, dx + dw, 0); g.addColorStop(0, '#ff5fa2'); g.addColorStop(1, '#c2185b'); x.fillStyle = g; x.fill();
        T('🎁 GUTSCHEIN', 36, 645, '#ffffff'); T('50 € als Entschuldigung', 28, 715, '#ffd23a', 900); x.restore(); }
    } else if (z === 'woche') {
      rrect(x, dx + 90 * S, dy + 200 * S, dw - 180 * S, 300 * S, 26 * S); x.fillStyle = '#ffffff'; x.fill(); x.fillStyle = '#e0392f'; x.fillRect(dx + 90 * S, dy + 200 * S, dw - 180 * S, 70 * S);
      T('NÄCHSTE WOCHE', 30, 236, '#ffffff'); T(String(12 + Math.min(7, Math.floor(u * 9))), 130, 390, '#1a1a22');
      if (u > .8) { x.globalAlpha = sm((u - .8) / .15); zeile(620, 'Neuer Shop', 'BESTELLT ✓', '#2f9a4e'); x.globalAlpha = 1; }
    } else if (z === 'shops') {
      T('LADEN SUCHEN', 36, 190, '#1a1a22'); rrect(x, dx + 30 * S, dy + 230 * S, dw - 60 * S, 70 * S, 35 * S); x.fillStyle = '#ffffff'; x.fill(); T('🔍  Filter: leichte Rückgabe', 26, 265, '#777', 700);
      zeile(400, '📅 30 Tage Rückgabe', 'JA ✓', '#2f9a4e', h.e1 || 0); zeile(500, '🏬 Kaufhaus Samstag', 'VOLL ✓', '#2f9a4e', h.e2 || 0); zeile(600, '🏷 Etikett innen', 'JA ✓', '#2f9a4e', h.e3 || 0);
      if (u > .02 && (h.e1 || 0) < .5) { const yy = 400 + 200 * ((t * 1.5) % 1); x.fillStyle = 'rgba(255,122,26,.18)'; x.fillRect(dx, dy + (yy - 45) * S, dw, 90 * S); }
    } else if (z === 'konto2' || z === 'melken') {
      zeile(260, '👤 Kundenkonto 1', '✓', '#2f9a4e', 1);
      zeile(370, '👤 Kundenkonto 2', (h.e1 || 0) > .5 ? 'NEU ✓' : '…', (h.e1 || 0) > .5 ? '#2f9a4e' : '#999', h.e1 ?? 1);
      if (z === 'melken') { const n1 = 5 + Math.floor(u * 9), n2 = 3 + Math.floor(u * 11);
        zeile(520, 'Rückgaben Konto 1', '× ' + n1, '#ff7a1a', 1); zeile(630, 'Rückgaben Konto 2', '× ' + n2, '#ff7a1a', 1);
        T('+' + (n1 + n2) * 50 + ' € Gutscheine', 40, 770, '#c2185b'); }
    }
  } else {                                                             // BERGER Zustell-App (Paketbote)
    x.fillStyle = '#10141a'; x.fillRect(dx, dy, dw, dh);
    const kopf = 120 * S * (1 - v), fy = dy + kopf, fh = dh - kopf - 70 * S * (1 - v);
    const z = h.zoom || { cx: .5, cy: .5, s: 1 };
    if (h.raster) {                                                   // Galerie: jedes Paket an dieser Tür (Kacheln erscheinen nacheinander)
      const R_ = h.raster, sp = 3, zl = 4, rand_ = 10 * S, tw = (dw - rand_ * (sp + 1)) / sp, th = (fh - rand_ * (zl + 1)) / zl;
      const LIS = ['p1', 'p3', 'p2', 'p3', 'p1', 'p2', 'p3', 'p1', 'p2', 'p1', 'p3', 'p2'];
      const kach = j => { const c_ = j % sp, r2 = Math.floor(j / sp); return [dx + rand_ + c_ * (tw + rand_), fy + rand_ + r2 * (th + rand_), tw, th]; };
      const zm = j => ({ cx: .42 + .16 * hash(80, j), cy: .45 + .12 * hash(81, j), s: 1 + .5 * hash(82, j) });
      const nn = Math.min(12, Math.ceil(R_.n || 0));
      for (let j = 0; j < nn; j++) { if (R_.rein > 0 && j === R_.k) continue; const [a1, b1, c1, d1] = kach(j), ein = Math.min(1, ((R_.n || 0) - j) * 2);
        x.globalAlpha = ein * (1 - .85 * sm(R_.rein || 0)); fotoMalen(x, LIS[j], a1, b1, c1, d1, zm(j)); x.globalAlpha = 1; }
      if (R_.rein > 0) { const [a1, b1, c1, d1] = kach(R_.k), e_ = sm(R_.rein), z0 = zm(R_.k);
        fotoMalen(x, LIS[R_.k], lerp(a1, dx, e_), lerp(b1, fy, e_), lerp(c1, dw, e_), lerp(d1, fh, e_), { cx: lerp(z0.cx, .5, e_), cy: lerp(z0.cy, .5, e_), s: lerp(z0.s, 1, e_) }); }
      x.globalAlpha = 1 - sm(R_.rein || 0); rrect(x, dx + 24 * S, fy + 24 * S, 300 * S, 84 * S, 20 * S); x.fillStyle = 'rgba(0,0,0,.6)'; x.fill();
      T('📦 × ' + Math.round(R_.zaehler || nn), 44, (fy - dy) / S + 66, '#ffd23a', 900, dx + 174 * S); x.globalAlpha = 1;
    } else if ((h.wisch || 0) > 0) { const wv = sm(h.wisch);
      fotoMalen(x, 'p2', dx - wv * dw, fy, dw, fh, z); fotoMalen(x, 'p1', dx + (1 - wv) * dw, fy, dw, fh, { cx: .5, cy: .5, s: 1 }); }
    else { const r_ = fotoMalen(x, h.foto || 'p2', dx, fy, dw, fh, z);
      if (h.kreis && r_ && h.kreis.a > 0) { const kx = r_.ox + h.kreis.x * r_.dw, ky = r_.oy + h.kreis.y * r_.dh, rr = (h.kreis.r || .06) * r_.dw;
        x.strokeStyle = '#ff2020'; x.lineWidth = 12 * S; x.lineCap = 'round'; x.beginPath(); x.ellipse(kx, ky, rr, rr * 1.15, -.2, -Math.PI / 2, -Math.PI / 2 + Math.min(1, h.kreis.a) * 6.2832); x.stroke(); }
      if ((h.zaehler || 0) > 0) { rrect(x, dx + 24 * S, fy + 24 * S, 300 * S, 84 * S, 20 * S); x.fillStyle = 'rgba(0,0,0,.6)'; x.fill();
        T('📦 × ' + Math.round(h.zaehler), 44, (fy - dy) / S + 66, '#ffd23a', 900, dx + 174 * S); } }
    if (v < .999 && app === 'insta') { x.globalAlpha = (h.alpha ?? 1) * (1 - v);            // kleid01: Foto-Post (Kopf: Name + Zeit, Fuß: Herzen)
      const gk = x.createLinearGradient(dx, 0, dx + dw, 0); gk.addColorStop(0, '#f58529'); gk.addColorStop(.5, '#dd2a7b'); gk.addColorStop(1, '#8134af');
      x.fillStyle = gk; x.fillRect(dx, dy, dw, kopf); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(dx + 62 * S, dy + 60 * S, 34 * S, 0, 7); x.fill();
      x.fillStyle = '#f2c230'; x.beginPath(); x.arc(dx + 62 * S, dy + 60 * S, 27 * S, 0, 7); x.fill();
      T('lena.style', 32, 44, '#ffffff', 900, dx + 112 * S, 'left', dw * .6);
      const hl = h.zeit_hl || 0; if (hl > 0) { x.save(); x.globalAlpha = (h.alpha ?? 1) * hl; rrect(x, dx + 104 * S, dy + 72 * S, 230 * S, 44 * S, 14 * S); x.fillStyle = '#ffd23a'; x.fill(); x.restore(); }
      T(h.zeit_txt || 'vor 10 Std.', 26, 94, hl > .5 ? '#1a1a22' : '#ffe6f2', 900, dx + 116 * S, 'left', dw * .6);
      x.fillStyle = '#ffffff'; x.fillRect(dx, dy + dh - 70 * S, dw, 70 * S);
      T('♥ ' + (h.likes || 0).toLocaleString('de-DE') + '   💬   ➤', 30, dh / S - 35, '#e0245e', 900, dx + 30 * S, 'left', dw * .9); x.globalAlpha = h.alpha ?? 1; }
    else if (v < .999) { x.globalAlpha = (h.alpha ?? 1) * (1 - v);
      x.fillStyle = '#2f5a3c'; x.fillRect(dx, dy, dw, kopf); T('BERGER · ZUSTELLFOTO', 30, 44, '#ffffff'); T('Haustür Nr. 12 · 18:42 · ✓', 24, 92, '#cfe8d6', 700);
      x.fillStyle = '#1b1f26'; x.fillRect(dx, dy + dh - 70 * S, dw, 70 * S); T('◀  Foto ' + ((h.wisch || 0) > .5 ? '1' : '2') + ' von 2  ▶', 26, dh / S - 35, '#ffffff', 700); x.globalAlpha = h.alpha ?? 1; }
  }
  x.restore(); x.restore();
}

// ---------- Figurentafeln (Schnittstelle wie blitz01)
function tafelGeo() {
  const g = new THREE.BufferGeometry(), c = [[0, 1600], [1200, 1600], [1200, 0], [0, 0]];
  g.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap(([x, y]) => [(x - 600) / 560, 0, (1470 - y) / 560]), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g;
}
const TG = tafelGeo();
const FIG = {};
const TAFELN = Object.keys(rg.tafeln || {});
for (const name of TAFELN) {
  const tex = new THREE.Texture(); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 8; tex.generateMipmaps = true;
  const vorn = new THREE.Mesh(TG, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .4, side: THREE.DoubleSide }));
  if (VQ.farbe || VQ.ao) VQM.vqFigurMaterial(vorn.material);
  const sch = new THREE.Mesh(TG, new THREE.MeshBasicMaterial({ map: tex, alphaTest: .5, colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  vorn.frustumCulled = sch.frustumCulled = false; sch.castShadow = true; vorn.renderOrder = 1;
  scene.add(vorn, sch); FIG[name] = { tex, vorn, sch };
}
window.platzhalter = 0;
const PH_CACHE = {};
async function platzhalterBild(name, sitzt) {                         // Strichfigur in echter Größe (1,72 m stehend, Kopf 1,14 m über Hüfte sitzend)
  const key = name + sitzt; if (PH_CACHE[key]) return PH_CACHE[key];
  const c = new OffscreenCanvas(1200, 1600), x = c.getContext('2d');
  const farbe = { ING: '#2f6fd0', BM: '#c33', RIV: '#2a9a4a' }[name] || '#d08a1a';
  x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#1d1a22'; x.lineWidth = 26;
  const m = 560, by = 1470;
  if (!sitzt) {
    const kopf = by - 1.72 * m + 95, hals = kopf + 95, huefte = by - .92 * m;
    x.beginPath(); x.moveTo(600, hals); x.lineTo(600, huefte); x.moveTo(600, huefte); x.lineTo(540, by); x.moveTo(600, huefte); x.lineTo(660, by);
    x.moveTo(600, hals + 60); x.lineTo(500, huefte - 20); x.moveTo(600, hals + 60); x.lineTo(700, huefte - 20); x.stroke();
    x.strokeStyle = farbe; x.lineWidth = 40; x.beginPath(); x.moveTo(600, hals + 30); x.lineTo(600, huefte - 40); x.stroke();
    x.fillStyle = '#fff'; x.strokeStyle = '#1d1a22'; x.lineWidth = 14; x.beginPath(); x.arc(600, kopf, 95, 0, 7); x.fill(); x.stroke();
  } else {
    const kopf = by - 1.14 * m + 95, hals = kopf + 95;
    x.beginPath(); x.moveTo(600, hals); x.lineTo(600, by); x.moveTo(600, hals + 60); x.lineTo(700, hals + 230); x.lineTo(760, hals + 200); x.stroke();
    x.strokeStyle = farbe; x.lineWidth = 40; x.beginPath(); x.moveTo(600, hals + 30); x.lineTo(600, by - 40); x.stroke();
    x.fillStyle = '#fff'; x.strokeStyle = '#1d1a22'; x.lineWidth = 14; x.beginPath(); x.arc(600, kopf, 95, 0, 7); x.fill(); x.stroke();
  }
  x.fillStyle = '#1d1a22'; x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.fillText(name.slice(0, 8), 600, sitzt ? by - 1.14 * m - 30 : by - 1.72 * m - 20);
  return (PH_CACHE[key] = await createImageBitmap(c, { imageOrientation: 'flipY' }));
}
async function ladeBild(name, i, sitzt) {
  if (!rg.probe_platzhalter) {
    const p = String(i).padStart(5, '0');
    try { const q = await fetch(`../ebenen/${name}_${p}.png`); if (q.ok) return await createImageBitmap(await q.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' }); } catch (e) { }
  }
  window.platzhalter++; return platzhalterBild(name, sitzt);
}
const VORRAT = new Map();
function hole(i) {
  if (i < 0 || i >= N) return null;
  if (!VORRAT.has(i)) {
    const tf = B[i].tafeln || {}, namen = TAFELN.filter(n => tf[n] && tf[n].an);
    VORRAT.set(i, Promise.all(namen.map(n => ladeBild(n, i, !!tf[n].auto))).then(bs => Object.fromEntries(namen.map((n, k) => [n, bs[k]]))));
  }
  return VORRAT.get(i);
}
const SCHATTEN_DREH = () => Math.atan2(sv.x, -sv.y);
function setzeTafeln(b, bilder, cp, zp) {
  const nick = Math.atan2(cp.z - zp.z, Math.hypot(cp.x - zp.x, cp.y - zp.y));
  for (const [name, F] of Object.entries(FIG)) {
    const z = (b.tafeln || {})[name], bm = bilder[name];
    F.vorn.visible = F.sch.visible = !!(z && z.an && bm);
    if (!F.vorn.visible) continue;
    if (F.tex.image !== bm) { if (F.tex.image && (F.tex.image.width !== bm.width || F.tex.image.height !== bm.height)) F.tex.dispose();   // fein 1/2/3: andere Bildgröße braucht neuen Texturspeicher
      F.tex.image = bm; F.tex.needsUpdate = true; }
    { const c = FIGT.clone();                                        // Tafeln sind ungeleuchtet: Stimmung + nahe Lampen tönen sie (atm01)
      for (const L of LAMPEN) if (L.a > .001) { const d = Math.hypot(z.pos[0] - L.d.pos[0], z.pos[1] - L.d.pos[1], (z.pos[2] + 1) - L.d.pos[2]);
        c.add(L.l.color.clone().multiplyScalar(L.a * (L.d.fig ?? .9) / (1 + (d / (L.d.reich || 4)) ** 2))); }
      if (z.hell) c.multiplyScalar(z.hell);
      F.vorn.material.color.setRGB(Math.min(1.12, c.r), Math.min(1.12, c.g), Math.min(1.12, c.b)); }
    const q = z.pos, zur = Math.atan2(cp.x - q[0], -(cp.y - q[1]));
    F.vorn.position.set(...q); F.vorn.rotation.set(-Math.max(0, nick) * .55, 0, zur, 'ZYX');
    F.sch.position.set(...q); F.sch.rotation.set(0, 0, SCHATTEN_DREH(), 'ZYX');
    F.sch.visible = !z.auto;
  }
}

// ---------- Tiefenschärfe + sRGB (2x Überabtastung wie blitz01)
const SS = PARAM.get('ss') ? +PARAM.get('ss') : 2;
const ziel = new THREE.WebGLRenderTarget(W * SS, H * SS, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(W * SS, H * SS) });
const post = new THREE.ShaderMaterial({
  uniforms: { bild: { value: ziel.texture }, tiefe: { value: ziel.depthTexture }, fokus: { value: 4 }, staerke: { value: 1 }, fern: { value: 8000 }, belicht: { value: 1 }, satt: { value: 1.08 }, gew: { value: 1 }, weiss: { value: 0 }, bloom: { value: .16 }, sw: { value: 0 }, swSeed: { value: 0 }, ...VQM.vqUniforms() },
  vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: /* glsl */`uniform sampler2D bild,tiefe; uniform float fokus,staerke,fern,belicht,satt,gew,bloom,sw,swSeed,weiss; varying vec2 v;
  float z(vec2 p){float d=texture2D(tiefe,p).x; return exp2(d*log2(fern+1.))-1.;}
  float coc(float d){return clamp(abs(1.-fokus/d)*staerke,0.,22.);}
${VQM.VQ_GLSL}
  void main(){
    vec2 vv=v; if(sw>0.){ vec2 q0=(v-.5)*vec2(1.,1.78); float k=.16*sw; vv=.5+(v-.5)*(1.+k*dot(q0,q0))/(1.+k*1.04); }   // Überwachung: Weitwinkel-Wölbung
    bool vqS=vqFarbe>.5||vqAo>.5; float d0=z(vv), c0=coc(d0); vec3 sum=vqS?vqTx(bild,vv):texture2D(bild,vv).rgb; float n=1.;
    for(int i=1;i<48;i++){ float a=float(i)*2.39996, rr=sqrt(float(i)/48.)*22.; vec2 p=vv+vec2(cos(a),sin(a))*rr/vec2(1080.,1920.);
      float d=z(p), c=coc(d); if(d>d0) c=min(c,c0*2.); float w=smoothstep(rr-1.5,rr+1.5,c); sum+=mix(sum/n,vqS?vqTx(bild,p):texture2D(bild,p).rgb,w); n+=1.; }
    vec3 col=sum/n*belicht; float fm=clamp(1.-texture2D(bild,vv).a,0.,1.);
    if(vqAo>.5) col*=mix(vqSsao(vv),1.,fm);
    if(vqAo>2.5){ float dd=z(vv); gl_FragColor=vec4(vec3(fract(dd),fract(dd*.1),dd/300.)*gew,1.); return; }
    if(vqAo>1.5){ gl_FragColor=vec4(vec3(vqSsao(vv))*gew,1.); return; }
    vec3 bl=vec3(0.); for(int i=0;i<24;i++){ float a=float(i)*2.39996, rr=(10.+sqrt(float(i)/24.)*70.); vec2 p=vv+vec2(cos(a),sin(a))*rr/vec2(1080.,1920.);
      vec3 c=(vqS?vqTx(bild,p):texture2D(bild,p).rgb)*belicht; bl+=max(c-vec3(.82),vec3(0.)); }
    col+=bl/24.*bloom*6.;
    float l=dot(col,vec3(.2126,.7152,.0722)); vec3 colAlt=max(vec3(0.),mix(vec3(l),col,satt));
    col = vqFarbe>.5 ? mix(vqGrade(col), colAlt, fm*vqSchutz) : colAlt;
    if(sw>0.){ float l2=dot(col,vec3(.2126,.7152,.0722)); vec3 bw=vec3((l2-.18)*1.3+.18)*vec3(.92,1.,.94);
      float sc=.86+.14*step(.5,fract(gl_FragCoord.y/4.));
      float rn=fract(sin(dot(gl_FragCoord.xy+swSeed*91.7,vec2(12.9898,78.233)))*43758.5453);
      col=mix(col,max(vec3(0.),bw*sc+(rn-.5)*.06),sw); }
    col=mix(col*12.92,1.055*pow(col,vec3(1./2.4))-.055,step(.0031308,col));
    col=mix(col,vec3(1.,.96,.86),weiss);
    vec2 q=v-.5; col*=1.-(.10+.25*sw)*smoothstep(.35-.1*sw,.85,length(q*vec2(1.,.75)));
    gl_FragColor=vec4(col*gew,1.); }`,
});
post.uniforms.vqFarbe.value = VQ.farbe ? 1 : 0; post.uniforms.vqAo.value = VQ.ao ? (PARAM.get('vq_dbg') === 'ao' ? 2 : PARAM.get('vq_dbg') === 'tiefe' ? 3 : 1) : 0;
const quad = new THREE.Scene(); quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const akku = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const kopie = new THREE.ShaderMaterial({ uniforms: { bild: { value: akku.texture } }, vertexShader: 'varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: 'uniform sampler2D bild; varying vec2 v; void main(){ gl_FragColor=vec4(texture2D(bild,v).rgb,1.); }' });
const kopieSz = new THREE.Scene(); kopieSz.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), kopie));

// ---------- paket01: Kartons als echte 3D-Kisten (Instanzen, Schatten) – rg.kartons
//   {typ:'stapel', bereich:[x0,x1,y0,y1], z0, hoehe, t0, t1, sichtbar:[a,b], fall}   wächst von unten nach oben (neue Kisten fallen 0,5 m)
//   {typ:'einzel', keys:[[t,x,y,z,gier],...], sichtbar:[a,b], g:[b,t,h]}
function kartonTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#c69256'; x.fillRect(0, 0, 256, 256); x.globalAlpha = .12; for (let k = 0; k < 60; k++) { x.fillStyle = k % 2 ? '#8a5a2a' : '#e8c08a'; x.fillRect(0, hash(70, k) * 256, 256, 2); } x.globalAlpha = 1;
  x.fillStyle = '#e8d3a0'; x.fillRect(110, 0, 36, 256);
  x.fillStyle = '#fbfaf6'; x.fillRect(22, 150, 70, 52); x.fillStyle = '#666'; for (let k = 0; k < 3; k++) x.fillRect(30, 160 + k * 13, 54 - k * 10, 5);
  x.strokeStyle = '#3a2a1a'; x.lineWidth = 4; for (const dx of [190, 212]) { x.beginPath(); x.moveTo(dx, 200); x.lineTo(dx, 160); x.moveTo(dx - 8, 172); x.lineTo(dx, 158); x.lineTo(dx + 8, 172); x.stroke(); }
  x.strokeStyle = 'rgba(70,40,15,.55)'; x.lineWidth = 6; x.strokeRect(3, 3, 250, 250);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const KMAX = 4000;
const KART = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ map: kartonTex() }), KMAX);
KART.castShadow = KART.receiveShadow = true; KART.frustumCulled = false; KART.count = 0; scene.add(KART);
const STAPEL = (rg.kartons || []).map((d, q) => {
  if (d.typ !== 'stapel') return null;
  const [x0, x1, y0, y1] = d.bereich, L = [], cw = d.zelle || .5, cd = d.zelle_t || .46; let k = 0;
  for (let x = x0 + cw / 2; x <= x1 - cw / 2 + 1e-6; x += cw) for (let y = y0 + cd / 2; y <= y1 - cd / 2 + 1e-6; y += cd) {
    let z = d.z0; const Hc = d.hoehe * (d.voll ? 1 : (.72 + .28 * hash(q, k, 1)));
    for (; ;) { const b = (cw - .04) * (.82 + .18 * hash(q, k, 2)), t_ = (cd - .04) * (.8 + .2 * hash(q, k, 3)), h = d.kh || (.24 + .14 * hash(q, k, 4));
      if (z + h > d.z0 + Hc) break;
      L.push({ x: x + (hash(q, k, 5) - .5) * .05, y: y + (hash(q, k, 6) - .5) * .05, z: z + h / 2, b, t: t_, h, g: (hash(q, k, 7) - .5) * .25, c: .82 + .3 * hash(q, k, 8), r: hash(q, k, 9) });
      z += h + .002; k++; } }
  L.sort((a, b) => (a.z + .25 * a.r) - (b.z + .25 * b.r));
  return L;
});
const _ko = new THREE.Object3D(), _kc = new THREE.Color();
function kisteSetzen(n, x, y, z, b, t_, h, g, c) {
  if (n >= KMAX) return n; if (Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) < .75) return n;   // nie direkt vor der Kamera
  _ko.position.set(x, y, z); _ko.rotation.set(0, 0, g); _ko.scale.set(b, t_, h); _ko.updateMatrix(); KART.setMatrixAt(n, _ko.matrix);
  KART.setColorAt(n, _kc.setRGB(c, c * .97, c * .92)); return n + 1;
}
function kartons(t) {
  let n = 0;
  for (const [q, d] of (rg.kartons || []).entries()) {
    if (d.sichtbar && (t < d.sichtbar[0] || t > d.sichtbar[1])) continue;
    if (d.typ === 'stapel') {
      const L = STAPEL[q], dt = Math.max(1e-3, d.t1 - d.t0), m = L.length;
      for (let i = 0; i < m; i++) { const k = L[i], a = d.t0 + dt * i / m; if (t < a && d.t1 > d.t0) break; if (d.t1 <= d.t0 && t < d.t0) break;
        const tau = t - a, f = d.fall === false || d.t1 <= d.t0 ? 0 : Math.max(0, 1 - tau / .2), dz = Math.min(.5 * f * f, Math.max(0, (d.decke || 99) - k.z - k.h / 2));
        n = kisteSetzen(n, k.x, k.y, k.z + dz, k.b, k.t, k.h, k.g, k.c); }
    } else if (d.typ === 'einzel') {
      const K = d.keys; let p = K[0];
      if (t >= K[K.length - 1][0]) p = K[K.length - 1];
      else for (let j = 0; j < K.length - 1; j++) if (t >= K[j][0] && t < K[j + 1][0]) { const u = sm((t - K[j][0]) / (K[j + 1][0] - K[j][0])); p = K[j].map((v, i) => i ? lerp(v, K[j + 1][i], u) : v); break; }
      const gg = d.g || [.43, .34, .31];
      n = kisteSetzen(n, p[1], p[2], p[3] + gg[2] / 2, gg[0], gg[1], gg[2], p[4] || 0, .95);
    }
  }
  KART.count = n; KART.instanceMatrix.needsUpdate = true; if (KART.instanceColor) KART.instanceColor.needsUpdate = true;
}

// ---------- Welt zur Zeit t
const ML = OI.Modell_Lineal || {};
function setzeWelt(i) {
  const t = i / FPS, b = B[i], w = b.welt || {};
  U.uZeit.value = t;
  for (const a of AUTOS) setzeAuto(a, (b.autos || {})[a] || (rg.autos_ruhe ? null : { an: true, pos: NA[a].pos, gier: RAD(NA[a].gier_grad || 0) }), i);
  const platt = X0 + wert(w, 'platt', 0) * LP - (wert(w, 'platt', 0) > 0 ? 0 : 1e6);
  const fa = X0 + wert(w, 'asphalt', 1) * LG + (wert(w, 'asphalt', 1) >= 1 ? 1e5 : 0);
  setzeWachs('Gerade_Asphalt', fa, 1, platt);
  setzeWachs('Gerade_Feld', fa, 3, -1e9);
  setzeWachs('Roter_Strich', X0 + wert(w, 'strich', 1) * (LG + 30) + (wert(w, 'strich', 1) >= 1 ? 1e5 : 0) - .2, 1, platt);
  for (const k of ['leitplanken', 'laternen', 'blumen']) {
    const obj = 'Gerade_' + k[0].toUpperCase() + k.slice(1), v = wert(w, k, 1);
    setzeWachs(obj, v >= 1 ? 1e6 : X0 + v * (LG + RAMPE[k]), RAMPE[k], platt);
  }
  setzeWachs('Nudel2', 0, 1, platt); setzeWachs('Nudel2_Feld', 0, 1, platt);
  setzeWachs('Modell_Linie', wert(w, 'modell_linie', 0), 1, -1e9);
  setzeWachs('Nudel', wert(w, 'nudel_bis', 1e9), 1, wert(w, 'nudel_von', -1e9));      // Nudel wird von der Asphaltrolle ausgerollt (Bogenlänge)
  if (OBJ.Baustelle) OBJ.Baustelle.visible = wert(w, 'baustelle', 1) > 0;
  setzeRollen(b.rollen || []);
  setzeTruemmer(w.bruch);
  if (OBJ.Buero_Tuer) OBJ.Buero_Tuer.matrix.copy(BASIS.Buero_Tuer).multiply(M4().makeRotationZ(RAD(100) * sm(wert(w, 'tuer', 0))));
  if (OBJ.Modell_Lineal && ML.ruhe) { const e = sm(wert(w, 'lineal', 0));
    OBJ.Modell_Lineal.matrix.makeTranslation(lerp(ML.ruhe[0], ML.auf_linie[0], e), lerp(ML.ruhe[1], ML.auf_linie[1], e), lerp(ML.ruhe[2], ML.auf_linie[2], e) + .06 * Math.sin(Math.PI * e)); }
  const st = wert(w, 'statue', 1);                                  // Statue steigt aus dem Boden (optional)
  if (st < 1) for (const n of [...Object.keys(FLUG), 'Sockel_Fuss']) if (OBJ[n]) OBJ[n].matrix.premultiply(M4().makeTranslation(0, 0, -(1 - sm(st)) * 12.5));
  // atm01: Bildschirme, REC, Schild, Banktür, Lampen, Handy
  const wb = w.bild || {};
  for (const L of Object.keys(BILD)) maleBild(L, wb[L] || (wert(w, 'nacht_aus', 0) ? 'aus' : 'start'), t);
  const rec = wert(w, 'rec', 0) > 0 && Math.floor(t * 2.2) % 2 === 0;
  REC_MAT.color.set(rec ? 0xff2a1a : (wert(w, 'rec', 0) > 0 ? 0x5a0a08 : 0x3a0606)); REC_HOF.visible = rec && !!REC_POS; REC_HOF.scale.setScalar(.035);
  SCHILD_MAT.color.setScalar(wert(w, 'schild', 1));
  if (OBJ.Bank_Tuer) OBJ.Bank_Tuer.matrix.copy(BASIS.Bank_Tuer).multiply(M4().makeRotationZ(RAD((OI.Bank_Tuer || {}).auf_grad ?? 95) * sm(wert(w, 'bank_tuer', 0))));
  if (OBJ.Haus_Tuer) OBJ.Haus_Tuer.matrix.copy(BASIS.Haus_Tuer).multiply(M4().makeRotationZ(RAD((OI.Haus_Tuer || {}).auf_grad ?? 100) * sm(wert(w, 'haus_tuer', 0))));
  if (OBJ.Sofa) OBJ.Sofa.matrix.copy(BASIS.Sofa).premultiply(M4().makeTranslation(0, 0, wert(w, 'sofa_hub', 0)));
  for (const [n, d] of Object.entries(w.obj || {})) { const o = OBJ[n]; if (!o) continue;   // haar01: Teller/Essen/Dessert: {an, s, v:[dx,dy,dz]}
    o.visible = d.an !== false && (d.s ?? 1) > .02; o.matrix.copy(BASIS[n]); if (d.v) o.matrix.premultiply(M4().makeTranslation(...d.v));
    if (d.s !== undefined && d.s !== 1) o.matrix.multiply(M4().makeScale(d.s, d.s, d.s)); }
  { const g = wert(w, 'zehner', 0), zp_ = ((NM.punkte || {}).ek || {}).zehner;       // Zehner leuchtet wie ein Beweisstück
    ZEHN_MAT.color.setRGB(FIGT.r * (1 + .9 * g), FIGT.g * (1 + .8 * g), FIGT.b * (1 + .55 * g));
    ZEHN_HOF.visible = g > .02 && !!zp_; if (zp_) { ZEHN_HOF.position.set(zp_[0], zp_[1], zp_[2] + .02); ZEHN_HOF.scale.setScalar(.62 * g * (1 + .08 * Math.sin(t * 7))); } ZEHN_HOF.material.opacity = .40 * g; }
  setzeLampen(b); setzeHandy(t);
  for (const [n, k] of [['Laterne_D_Licht', 'laterne'], ['Filiale_Licht', 'filiale_licht']]) if (OBJ[n]) OBJ[n].visible = (w[k] ?? 1) > .05;   // Lichtkegel nur nachts, Lichtschein nur wenn die Filiale zu sehen ist
}

// ---------- ein Bild
window.bild = async i => {
  const t = i / FPS, b = B[i], k = b.kamera;
  const bilder = await hole(i); hole(i + 1); hole(i + 2);
  for (const key of VORRAT.keys()) if (key < i - 2) VORRAT.delete(key);
  setzeWelt(i);
  { const w_ = B[i].welt || {};                                     // wachsende Teile werfen erst fertig gewachsen Schatten
    for (const [o, key] of [['Gerade_Leitplanken', 'leitplanken'], ['Gerade_Laternen', 'laternen'], ['Gerade_Blumen', 'blumen']])
      if (OBJ[o]) { const an = (w_[key] === undefined ? 1 : w_[key]) >= .999; OBJ[o].children.forEach(m => { m.castShadow = an && m.userData.cs; }); } }
  const L = mischLicht(b.licht_mix || b.licht || 'mittag'), w_ = b.welt || {};
  U.uAmb.value.set(...L.amb); sonne.color.copy(SFARBE).multiply(new THREE.Color(...L.sf)).multiplyScalar(L.sonne);
  if (VQ.licht) { U.uAmb.value.multiplyScalar(L.sonne < .05 ? VQM.VQ_LICHT.ambInnen : VQM.VQ_LICHT.ambAussen); sonne.color.multiplyScalar(VQM.VQ_LICHT.sonne); }
  if (VQ.farbe) post.uniforms.vqWb.value.set(...VQM.vqStimmung(L)); post.uniforms.belicht.value = L.belicht; post.uniforms.bloom.value = b.bloom ?? .16; post.uniforms.weiss.value = Math.min(.8, b.weiss || 0);
  HIMMEL.color.setRGB(...L.himmel); U.uDunst.value.set(...L.dunst); U.uNass.value = wert(w_, 'nass', L.nass);
  FIGT.setRGB(...L.fig); hemi.color.setRGB(L.amb[0] * .85, L.amb[1] * .85, L.amb[2] * .85); if (VQ.licht) hemi.intensity = 1.8 * (L.sonne < .05 ? VQM.VQ_LICHT.ambInnen : VQM.VQ_LICHT.ambAussen); hemi.groundColor.setRGB(L.amb[0] * .45, L.amb[1] * .4, L.amb[2] * .36);
  const uw = b.ueberwachung; post.uniforms.sw.value = uw && uw.an ? (uw.mix ?? 1) : 0; post.uniforms.swSeed.value = i % 97;
  hudSz.children[0].material.opacity = uw && uw.an ? (uw.mix ?? 1) : 0;
  // Bewegungsunschärfe: schnelle Kamerafahrt -> mehrere Kamerastellungen innerhalb des Bildes (Verschluss 1/2 Bild) mitteln
  // Nachbarbilder: Sprung (Ortswechsel in der Wischfahrt) -> nur die Drehung mitnehmen; harter Unterschied (Probe) -> Seite ignorieren
  const nb = q => { const kq = (B[q] || b).kamera, dq = V3(kq.ziel).sub(V3(kq.pos)).normalize(), d0 = V3(k.ziel).sub(V3(k.pos)).normalize();
    const weit = V3(kq.pos).distanceTo(V3(k.pos)) > 25, ang = dq.angleTo(d0);
    if (rg.unschaerfe === false || (weit && ang > 1.2)) return { k, nur_dreh: false };
    return { k: kq, nur_dreh: weit }; };
  const NA_ = nb(Math.max(0, i - 1)), NB_ = nb(Math.min(N - 1, i + 1)), ka = NA_.k, kb = NB_.k;
  const da = V3(ka.ziel).sub(V3(ka.pos)).normalize(), db = V3(kb.ziel).sub(V3(kb.pos)).normalize();
  const bew = (da.angleTo(db) + (NA_.nur_dreh || NB_.nur_dreh ? 0 : V3(ka.pos).distanceTo(V3(kb.pos)) / Math.max(2, V3(k.pos).distanceTo(V3(k.ziel))))) / 2;
  const VERSCHL = Math.min(.5, .028 / Math.max(1e-6, bew));          // Verschluss begrenzt: Wischspur höchstens ~0,028 rad (Bild bleibt lesbar)
  const KS = (k.unschaerfe === 0 || rg.unschaerfe === false) ? 1 : Math.max(1, Math.min(9, Math.round(bew * VERSCHL / .003)));
  const kamBei = f => { const S_ = f < 0 ? NA_ : NB_, q = S_.k, u = Math.abs(f);
    if (S_.nur_dreh) { const d0 = V3(k.ziel).sub(V3(k.pos)), l = d0.length(), d1 = V3(q.ziel).sub(V3(q.pos)).normalize().multiplyScalar(l);
      return { pos: V3(k.pos), ziel: V3(k.pos).add(d0.lerp(d1, u)), brenn: k.brenn, roll: k.roll || 0 }; }
    return { pos: V3(k.pos).lerp(V3(q.pos), u), ziel: V3(k.ziel).lerp(V3(q.ziel), u), brenn: lerp(k.brenn, q.brenn, u), roll: lerp(k.roll || 0, q.roll || 0, u) }; };
  const cp = V3(k.pos), zp = V3(k.ziel);
  cam.position.copy(cp); cam.up.set(0, 0, 1); cam.lookAt(zp);
  if (k.roll) cam.rotateZ(k.roll);
  cam.near = k.near || 0.12; cam.fov = 2 * Math.atan(18 / k.brenn) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  U.uKam.value.copy(cp);
  if (VQ.licht) VQM.vqLampenSchatten(LAMPEN, cp);
  { const ty = Math.tan(cam.fov * Math.PI / 360); post.uniforms.vqTan.value.set(ty * W / H, ty); }
  // Schatten: Bereich wächst mit dem Abstand zum Ziel (wenige Stufen, ruhig), Mitte zwischen Kamera und Ziel
  const dist = cp.distanceTo(zp);
  const ext = k.schatten || (dist < 12 ? 20 : dist < 30 ? 40 : dist < 80 ? 90 : dist < 200 ? 220 : 520);
  Object.assign(sonne.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext }); sonne.shadow.camera.updateProjectionMatrix();
  const sm_ = zp.clone().lerp(cp, dist < 80 ? .25 : .4);
  schattenMitte(sm_, ext);
  setzeTafeln(b, bilder, cp, zp);
  SPLITTER.n = 0; STAUB.n = 0; TROPFEN.n = 0;
  goldSplitter((b.welt || {}).bruch); staub(t, i); spritzer(t);
  SPLITTER.fertig(); STAUB.fertig(); TROPFEN.fertig();
  const skala = H / (2 * Math.tan(cam.fov * Math.PI / 360));
  SPLITTER.p.material.uniforms.skala.value = skala; STAUB.p.material.uniforms.skala.value = skala; TROPFEN.p.material.uniforms.skala.value = skala;
  geld(t); kartons(t); tauben(t); regen(t, cp, wert(w_, 'regen', 0)); setzeGlas(t, wert(w_, 'regen', 0));
  const hud = maleHud(uw, t, b.handy_ui);
  hudSz.children[0].material.opacity = (b.handy_ui && b.handy_ui.an) ? 1 : (uw && uw.an ? (uw.mix ?? 1) : 0);
  const hudZeigen = () => { if (!hud) return; r.setRenderTarget(null); r.autoClear = false; r.render(hudSz, ortho); r.autoClear = true; };
  // Fokus: k.fokus (m) oder Figur am Ziel, sonst Ziel
  let fokus = k.fokus || dist, best = 1e9;
  if (!k.fokus) for (const [n, z] of Object.entries(b.tafeln || {})) { if (!z.an) continue; const q = z.pos, d = Math.hypot(q[0] - zp.x, q[1] - zp.y); if (d < best) { best = d; if (d < 2.5) fokus = cp.distanceTo(new THREE.Vector3(q[0], q[1], q[2] + (z.auto ? .5 : 1))); } }
  post.uniforms.fokus.value = fokus;
  post.uniforms.staerke.value = k.blende === 0 ? 0 : Math.min(18, (k.brenn / (k.blende || 1.4)) * k.brenn / (fokus * 1000 - k.brenn) / 36 * 1920 * 0.5);
  for (const o of Object.values(OBJ)) o.matrixWorldNeedsUpdate = true;
  if (KS <= 1) { post.uniforms.gew.value = 1; post.blending = THREE.NoBlending; r.setRenderTarget(ziel); r.render(scene, cam); r.setRenderTarget(null); r.render(quad, ortho); hudZeigen(); return; }
  r.setRenderTarget(akku); r.setClearColor(0x000000, 1); r.clear(); post.uniforms.gew.value = 1 / KS; post.blending = THREE.AdditiveBlending;
  for (let q = 0; q < KS; q++) {
    const kk = kamBei(((q + .5) / KS - .5) * VERSCHL);
    cam.position.copy(kk.pos); cam.up.set(0, 0, 1); cam.lookAt(kk.ziel); if (kk.roll) cam.rotateZ(kk.roll);
    cam.fov = 2 * Math.atan(18 / kk.brenn) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    setzeTafeln(b, bilder, kk.pos, kk.ziel);
    r.setRenderTarget(ziel); r.render(scene, cam); r.setRenderTarget(akku); r.autoClear = false; r.render(quad, ortho); r.autoClear = true;
  }
  post.blending = THREE.NoBlending; r.setRenderTarget(null); r.render(kopieSz, ortho); hudZeigen();
  window.unschaerfe = (window.unschaerfe || 0) + 1;
};

// ---------- Lauf: Bilder als JPEG an den Server
window.lauf = async (liste) => {
  const offen = new Set(), t0 = performance.now(); let k = 0;
  for (const i of liste) {
    await window.bild(i);
    const pr = new Promise(ok => r.domElement.toBlob(bl => fetch('/bild/' + i, { method: 'POST', body: bl }).then(ok, ok), 'image/jpeg', .95));
    offen.add(pr); pr.then(() => offen.delete(pr));
    while (offen.size > 6) await Promise.race(offen);
    if (++k % 100 === 0) console.log(`bild ${k}/${liste.length} ${((performance.now() - t0) / k / 1000).toFixed(3)} s/Bild`);
  }
  await Promise.all(offen);
  return { s_je_bild: (performance.now() - t0) / liste.length / 1000, platzhalter: window.platzhalter };
};
await hole(0);
window.bereit = true;
