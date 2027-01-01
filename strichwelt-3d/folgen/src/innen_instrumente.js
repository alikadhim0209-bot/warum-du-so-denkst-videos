// Rundinstrumente mit Nadel, Zaehlwerk mit rollenden Ziffern, Bildschirme, Regen auf der Scheibe
import * as THREE from 'three';
import { mat, glow, mesh, newId, canvasTex, rng, lerp, clamp } from './engine.js';
import * as T from './innen_teile.js';
const { PI, G, rund, kiste } = T;
const wink = (a0, a1, u) => a0 + (a1 - a0) * u; // Grad, 0 = rechts, gegen den Uhrzeiger

// Zifferblatt + Nadel, liegt in der xy-Ebene, Blick von +z. art: tacho | drehzahl | tank | temp | uhr
// stil 'modern' (blauer Leuchtring, serifenlos) oder 'alt' (Tuschkreis, Serifenziffern, Zaehlwerk im Tacho)
export function rundinstrument({ art = 'tacho', stil = 'modern', r = 0.07, max, schritt, von = 225, bis = -45, text, hell = 1, km = false } = {}) {
  const V = { tacho: { max: stil === 'alt' ? 120 : 140, schritt: 20, text: 'MPH' }, drehzahl: { max: stil === 'alt' ? 7 : 8, schritt: 1, text: stil === 'alt' ? 'RPM x1000' : 'x1000 rpm', rot: stil === 'alt' ? 6 : 6.5 }, tank: { max: 1, text: 'FUEL' }, temp: { max: 1, text: 'TEMP' } }[art];
  const M = max ?? V.max, S = schritt ?? V.schritt, klein = art === 'tank' || art === 'temp', a0 = klein ? 160 : von, a1 = klein ? 20 : bis, F = stil === 'alt' ? T.SERIF : T.SANS;
  const t = canvasTex(512, 512, (c) => {
    c.translate(256, 256); c.fillStyle = stil === 'alt' ? '#0b0d11' : '#0a0c14'; c.beginPath(); c.arc(0, 0, 254, 0, 7); c.fill();
    const g = c.createRadialGradient(0, 0, 60, 0, 0, 254); g.addColorStop(0, 'rgba(60,70,100,.30)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 250, 0, 7); c.fill();
    const P = (d, q) => [Math.cos((d * PI) / 180) * q, -Math.sin((d * PI) / 180) * q], L = (d, q1, q2, w, f) => { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(...P(d, q1)); c.lineTo(...P(d, q2)); c.stroke(); };
    if (V.rot && !klein) { c.strokeStyle = '#ff2b1e'; c.lineWidth = stil === 'alt' ? 13 : 9; c.beginPath(); c.arc(0, 0, 218, (-wink(a0, a1, V.rot / M) * PI) / 180, (-a1 * PI) / 180); c.stroke(); }
    if (klein) { for (let i = 0; i <= 4; i++) L(wink(a0, a1, i / 4), 190, 232, i % 2 ? 9 : 15, art === 'temp' && i === 4 ? '#ff2b1e' : '#f4f1e8'); const [l, q] = art === 'tank' ? ['E', 'F'] : ['C', 'H']; T.text(c, l, -168, 24, { g: 92, f: F, c: '#f4f1e8', b: '' }); T.text(c, q, 168, 24, { g: 92, f: F, c: art === 'temp' ? '#ff4a3a' : '#f4f1e8', b: '' }); T.text(c, V.text, 0, 142, { g: 52, f: F, c: '#f4f1e8', b: '' }); }
    else {
      const n = (M / S) * (art === 'tacho' ? 4 : 5); for (let i = 0; i <= n; i++) { const gr = i % (art === 'tacho' ? 4 : 5) === 0, v = (i / n) * M, rot = V.rot && v >= V.rot; L(wink(a0, a1, i / n), gr ? 196 : 212, 236, gr ? 10 : 5, rot ? '#ff4a36' : '#ffffff'); }
      for (let v = 0; v <= M + 1e-6; v += S) { const [x, y] = P(wink(a0, a1, v / M), stil === 'alt' ? 156 : 158); T.text(c, String(v), x, y + 2, { g: art === 'tacho' ? (stil === 'alt' ? 54 : 46) : 60, f: F, b: stil === 'alt' ? '' : '600', c: V.rot && v >= V.rot ? '#ff5a46' : '#ffffff' }); }
      if (art === 'tacho') for (let k = 0; k <= 160; k += 40) { const [x, y] = P(wink(a0, a1, (k * 0.621) / M), 104); if ((k * 0.621) / M <= 1) T.text(c, String(k), x, y, { g: 22, f: F, b: '', c: '#ff9a3c' }); }
      T.text(c, text || V.text, 0, -52, { g: art === 'tacho' ? 36 : 25, f: F, b: stil === 'alt' ? '' : '600', c: '#f4f1e8' }); if (km) T.text(c, 'MILES', 0, 206, { g: 32, f: F, b: '', c: '#f4f1e8' });
    }
  });
  const g = new THREE.Group(), id = newId();
  const blatt = mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(hell, hell, hell) }), { cast: false, oid: id }); g.add(blatt);
  g.add(mesh(new THREE.TorusGeometry(r * 1.02, r * (stil === 'alt' ? 0.022 : 0.035), 8, 56), stil === 'alt' ? mat(0x5c6068, { metalness: 0.5, roughness: 0.4 }) : glow(0x3d9bff, 1.5), { cast: false }));
  if (stil !== 'alt') { const s = mesh(new THREE.RingGeometry(r * 0.8, r * 1.0, 56), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.12, 0.4, 1.0), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }), { p: [0, 0, 0.0008], cast: false }); g.add(s); }
  const nadel = new THREE.Group(); nadel.position.z = 0.006; const l = klein ? r * 0.72 : r * 0.84, sh = new THREE.Shape(); sh.moveTo(-r * 0.12, -r * 0.045); sh.lineTo(l, -r * 0.012); sh.lineTo(l, r * 0.012); sh.lineTo(-r * 0.12, r * 0.045);
  nadel.add(mesh(new THREE.ShapeGeometry(sh), glow(stil === 'alt' ? 0xffa516 : 0xff7a1c, stil === 'alt' ? 1.25 : 1.9), { cast: false, kind: 'noink' })); g.add(nadel, mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.15, 0.008, 24).rotateX(PI / 2), mat(0x23252e, { roughness: 0.35 }), { p: [0, 0, 0.007], cast: false }));
  g.userData = { nadel, blatt, setze: (v) => { nadel.rotation.z = (wink(a0, a1, clamp(v / M, -0.03, 1.04)) * PI) / 180; } }; g.userData.setze(klein ? 0.6 : 0);
  return g;
}

// Zaehlwerk: n Rollen, Blick von +z, Mitte im Ursprung. setze(wert, rate) – rate = Meilen je Sekunde (fuer Wischer der schnellen Rollen)
const ziffernTex = (hg, fg, schrift) => T.einmal('ziffern' + hg + fg + schrift, () => { const t = canvasTex(128, 1408, (c) => { c.fillStyle = hg; c.fillRect(0, 0, 128, 1408); for (let i = 0; i < 11; i++) T.text(c, i === 10 ? '–' : String(i), 64, i * 128 + 68, { g: 112, f: schrift === 'serif' ? T.SERIF : T.SANS, b: schrift === 'serif' ? 'bold' : '800', c: fg }); }); t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; t.needsUpdate = true; return t; });
export function zaehlwerk({ stellen = 6, b = 0.05, h = 0.085, luecke = 0.06, hg = '#17181d', fg = '#fbfaf3', letzteHell = false, schrift = 'sans', licht = 1, tusche = true } = {}) {
  const g = new THREE.Group(), R = [], w = b * stellen;
  for (let i = 0; i < stellen; i++) { // i = 0 ist die Einerstelle (rechts)
    const inv = letzteHell && i === 0, m = new THREE.ShaderMaterial({ uniforms: { map: { value: ziffernTex(inv ? fg : hg, inv ? hg : fg, schrift) }, p: { value: 0 }, w: { value: 0 }, minus: { value: 0 }, licht: { value: licht } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float p,w,minus,licht; vec3 z(float q){ q=mod(q,10.); float k=floor(q+.5), f=q-k; k=mod(k,10.); return texture2D(map,vec2(u.x,(k+.5+clamp(f,-.495,.495))/11.)).rgb; }
      void main(){ float y=(u.y-.5)*2., a=asin(clamp(y*.93,-1.,1.)); float q=p-a*.62; vec3 c=vec3(0.); if(minus>.5) c=texture2D(map,vec2(u.x,(10.5-clamp(a*.62,-.49,.49))/11.)).rgb; else { if(w<.02) c=z(q); else { float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5; for(int i=0;i<20;i++) c+=z(q+(float(i)-9.5+j)/20.*w); c/=20.; } }
        float s=.32+.68*pow(cos(a),.75); s+=.10*exp(-pow((y-.42)*5.,2.)); float r=smoothstep(0.,.07,u.x)*smoothstep(1.,.93,u.x); gl_FragColor=vec4(c*s*mix(.45,1.,r)*licht,1.); }` });
    const x = mesh(new THREE.PlaneGeometry(b * (1 - luecke), h), m, { p: [w / 2 - (i + 0.5) * b, 0, 0], cast: false, recv: false, kind: tusche ? undefined : 'noink' }); g.add(x); R.push(m);
  }
  g.userData = { breite: w, hoehe: h, rollen: R, setze: (wert, rate = 0) => { const neg = wert < 0; let x = Math.abs(wert), vor = 0; R.forEach((m, i) => { const pos = i === 0 ? x % 10 : (Math.floor(x / 10 ** i + 1e-9) % 10) + clamp(vor - 9); vor = pos; m.uniforms.p.value = pos; m.uniforms.w.value = Math.min(6, (Math.abs(rate) / 30 / 10 ** i) * 0.7); m.uniforms.minus.value = neg && i === R.length - 1 ? 1 : 0; }); } };
  g.userData.setze(0); return g;
}
// Anzeige mit Zeichenfunktion, selbstleuchtend: setze(schluessel)
export function anzeige(w, h, fn, { px = 900, k = 1.25, rahmen = 0.012, dick = 0.014, farbe = 0x0c0d14 } = {}) {
  const t = T.maltuch(px, Math.round((px * h) / w), fn), g = G(mesh(rund(w + rahmen * 2, h + rahmen * 2, dick, 0.008), mat(farbe, { roughness: 0.3 }), { p: [0, 0, -dick / 2] }), mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(k, k, k) }), { p: [0, 0, 0.0006], cast: false })); g.userData = { tuch: t, setze: (s) => t.male(s) }; return g;
}
export const handyBild = ({ uhr = '10:24', tag = 'Friday, November 7', zeilen = ['FRONT ROAD CASUALTY', 'Your claim is approved'] } = {}) => (c, w, h) => { const g = c.createLinearGradient(0, 0, w * 0.4, h); g.addColorStop(0, '#2a1a78'); g.addColorStop(0.5, '#7a3bc8'); g.addColorStop(1, '#f0609a'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (const [x, y, r, a] of [[0.3, 0.86, 0.3, 0.3], [0.8, 0.7, 0.22, 0.25], [0.75, 0.97, 0.34, 0.22]]) { c.fillStyle = `rgba(255,190,220,${a})`; c.beginPath(); c.arc(w * x, h * y, w * r, 0, 7); c.fill(); } T.text(c, tag, w / 2, h * 0.1, { g: w * 0.075, f: T.SANS, c: '#fff', b: '600' }); T.text(c, uhr, w / 2, h * 0.185, { g: w * 0.27, f: T.SANS, c: '#fff', b: '800' }); c.fillStyle = 'rgba(245,240,255,.92)'; c.beginPath(); c.roundRect(w * 0.06, h * 0.29, w * 0.88, h * 0.12, w * 0.06); c.fill(); c.fillStyle = '#3fbf6a'; c.beginPath(); c.roundRect(w * 0.1, h * 0.31, w * 0.16, h * 0.08, w * 0.03); c.fill(); T.text(c, zeilen[0], w * 0.3, h * 0.332, { a: 'left', g: w * 0.055, f: T.SANS, c: '#221a3a', b: '700', max: w * 0.6 }); T.text(c, zeilen[1], w * 0.3, h * 0.372, { a: 'left', g: w * 0.05, f: T.SANS, c: '#4a4260', b: '500', max: w * 0.6 }); };
export function handy(fn = handyBild(), { b = 0.085, h = 0.18 } = {}) { const g = anzeige(b, h, fn, { px: 420, k: 1.3, rahmen: 0.004, dick: 0.009, farbe: 0x1b2040 }); g.userData.setze('x'); return g; }

// Scheibe: Glasschimmer, gepunkteter schwarzer Rand, Regentropfen, Wischerspur, Riss. uv 0..1 (x quer, y nach oben), masse = [Breite, Hoehe] in Metern
export function scheibenmaterial({ masse = [1.45, 0.92], rand = 1, wischer = [[0.16, 0], [0.62, 0]], laenge = 0.62 } = {}) {
  const u = { t: { value: 0 }, m: { value: new THREE.Vector2(...masse) }, regen: { value: 0 }, wisch: { value: 0 }, periode: { value: 1.5 }, rand: { value: rand }, w1: { value: new THREE.Vector2(...wischer[0]) }, w2: { value: new THREE.Vector2(...wischer[1]) }, len: { value: laenge }, riss: { value: new THREE.Vector3(0.7, 0.6, 0) }, glanz: { value: new THREE.Color(0xbfe0ff) }, kg: { value: 0.12 } };
  const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform float t,regen,wisch,periode,rand,len,kg; uniform vec2 m,w1,w2; uniform vec3 riss,glanz;
    float H(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    // Zeit seit dem letzten Wischerstrich an diesem Ort (gross = nie)
    float seit(vec2 p,vec2 w){ vec2 d=p-w; float l=length(d); if(l>len||l<.08||d.y<0.) return 99.; float a=(atan(d.y,d.x)-.08)/1.62; if(a<0.||a>1.) return 99.; float k=acos(1.-2.*a)/6.28318*periode; return min(mod(t-k,periode),mod(t-(periode-k),periode)); }
    vec2 tropfen(vec2 p,float s,float dichte,float alter){ vec2 c=floor(p/s), f=fract(p/s)-.5; float r=H(c+s*91.), k=H(c+17.)*1.0; float da=smoothstep(k*.9,k*.9+.12,alter); vec2 o=(vec2(H(c+3.),H(c+9.))-.5)*.56; float a=(.08+.26*r*r)*da; if(a<.004) return vec2(0.); vec2 e=(f-o)*vec2(1.,.86); float l=length(e); float in1=(1.-smoothstep(a*.72,a,l))*step(H(c+41.),dichte); float li=clamp(.5+(e.y+e.x*.5)/max(a,.01)*.55,0.,1.); return vec2(in1,in1*li); }
    void main(){ vec2 p=q*m; float alter=99.; if(wisch>.5) alter=min(seit(p,w1),seit(p,w2));
      vec4 c=vec4(glanz,kg*(.25+.75*smoothstep(.35,1.,q.y))*(.6+.4*smoothstep(.48,.52,fract(q.x*1.3+q.y*.55))));
      if(regen>0.){ vec2 a=tropfen(p,.024,.34*regen,alter), b=tropfen(p+3.1,.012,.5*regen,alter*1.4), g=tropfen(p+7.7,.05,.13*regen,alter*.7); float al=max(max(a.x,b.x*.8),g.x), li=max(max(a.y,b.y*.8),g.y); c=mix(c,vec4(mix(vec3(.03,.07,.12),vec3(.93,.98,1.),li),al*(.28+.5*li)),step(.02,al)); }
      if(riss.z>0.){ vec2 d=(q-riss.xy)*m; float l=length(d), a=atan(d.y,d.x); float s=0.; for(int i=0;i<11;i++){ float fi=float(i), w=fi*.5712+H(vec2(fi,2.))*.4-3.14159+sin(l*24.+fi)*.018; float da=abs(mod(a-w+3.14159,6.28318)-3.14159)*l; s=max(s,smoothstep(.0021,.0004,da)*step(l,(.045+.075*H(vec2(fi,7.)))*riss.z)); } s=max(s,smoothstep(.0018,.0004,abs(l-.018-.003*sin(a*5.)))*.9); s=max(s,smoothstep(.0018,.0004,min(abs(l-.036-.004*sin(a*7.)),abs(l-.058-.006*sin(a*6.+1.))))*.8*riss.z); s=max(s,smoothstep(.007,.002,l)); c=mix(c,vec4(1.,1.,1.,.9),s); }
      float r=min(min(q.x*m.x,(1.-q.x)*m.x),min((1.-q.y)*m.y,q.y*m.y*2.2)); float kr=step(r,.026); vec2 g=fract(p/.0085)-.5; float tief=clamp((r-.026)/.034,0.,1.); float pk=step(length(g),.52*(1.-tief))*step(r,.06); float dn=max(kr,pk)*rand; c=mix(c,vec4(.012,.012,.02,1.),dn);
      gl_FragColor=c; }` });
  mm.userData = { u }; return mm;
}
