// Helfer fuer die zweite Haelfte der Folge "schwelle": Sonnenaufgang am Ende der Strasse, weiter Horizont, Notizbuch
import * as THREE from 'three';
import * as H from './schwelle_hilfe.js';


import { Fahrzeug } from './fahrzeuge.js';
const V = THREE.Vector3;

// Sonnenscheibe mit Hof und Strahlen; az in Grad von +x nach +z, el Hoehe in Grad. Haengt am Himmel und wandert mit der Kamera.
export function sonnenscheibe(o, { az = 10, el = 6, gross = 1, farbe = 0xfff0c4, hof = 0xffb45c, strahlen = 0.5, vorn = 0 } = {}) {
  const g = new THREE.Group(), a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, d = 760; g.position.set(Math.cos(a) * Math.cos(e) * d, Math.sin(e) * d, Math.sin(a) * Math.cos(e) * d); g.lookAt(0, 0, 0);
  const U = { c: { value: new THREE.Color(farbe) }, h: { value: new THREE.Color(hof) }, k: { value: 1 }, s: { value: strahlen }, t: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).scale(900 * gross, 900 * gross, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: U,
    vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 c,h; uniform float k,s,t; void main(){ float r=length(v), w=atan(v.y,v.x); float sch=smoothstep(.082,.076,r);
 float st=pow(.5+.5*sin(w*9.+t*.07),3.)*.6+pow(.5+.5*sin(w*5.+1.7-t*.05),4.)*.7; float hf=.62*exp(-r*7.5)+.28*exp(-r*2.6)*(1.-smoothstep(.55,1.,r)); hf+=s*st*exp(-r*3.2)*(1.-smoothstep(.5,1.,r))*.45; hf*=smoothstep(1.,.7,r);
 vec3 q=h*hf*k; q=mix(q,c*1.55,sch*k); gl_FragColor=vec4(q,max(sch,hf*.35)*k); }` })); m.userData.kind = 'noink'; m.renderOrder = -9; m.frustumCulled = false; g.add(m); o.K.g.add(g);
  // Gegenlicht, das sich ueber Huegel und Daecher legt
  const W = { h: { value: new THREE.Color(hof) }, k: { value: vorn } }, w = new THREE.Mesh(m.geometry, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending, uniforms: W, vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform vec3 h; uniform float k; void main(){ float r=length(v); gl_FragColor=vec4(h*k*(.75*exp(-r*5.)+.3*exp(-r*1.8))*smoothstep(1.,.5,r),1.); }' })); w.userData.kind = 'noink'; w.renderOrder = 30; w.frustumCulled = false; w.visible = vorn > 0; w.scale.setScalar(1.25); g.add(w);
  return { g, zeige(t, k = 1) { U.k.value = k; U.t.value = t; W.k.value = vorn * k; g.visible = k > 0.01; } };
}

// Fuelllicht ohne Schatten: hellt die Gegenlichtseite warm auf
export function fuell(o, von, farbe = 0xffc6a8, k = 0.7) { const l = new THREE.DirectionalLight(farbe, k); l.position.set(...von).multiplyScalar(40); o.scene.add(l); o.scene.add(l.target); return l; }

// Seite aus dem Notizbuch: 50, Huegel, Wagen hebt ab, darunter 90 = ?   k = [fahrt 0..1, gemalt 0..1 (Zahl 50), unterstrichen 0..1]
const TINTE = '#2f3040';
export function notizseite(zeichne, teile) {
  return (c, w, h, k) => {
    const [u, z50, ring] = Array.isArray(k) ? k : [0, 1, 0]; c.fillStyle = '#7a4a2c'; c.beginPath(); c.roundRect(0, 0, w, h, w * 0.03); c.fill(); c.save(); c.beginPath(); c.roundRect(w * 0.018, h * 0.03, w * 0.964, h * 0.94, w * 0.02); c.clip(); c.fillStyle = '#fdf8e8'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(90,140,200,.38)'; c.lineWidth = w * 0.003; for (let y = h * 0.16; y < h; y += h * 0.105) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = 'rgba(210,80,80,.45)'; c.beginPath(); c.moveTo(w * 0.09, 0); c.lineTo(w * 0.09, h); c.stroke();
    const Y = h * 0.68, HB = h * 0.12, mx = w * 0.46, hub = (x) => HB * Math.exp(-(((x - mx) / (w * 0.085)) ** 2)), R = H.rng(3); c.strokeStyle = TINTE; c.lineCap = c.lineJoin = 'round'; c.lineWidth = w * 0.011; c.beginPath(); for (let x = w * 0.05; x <= w * 0.95; x += 6) { const y = Y - hub(x) + (R() - 0.5) * 2.4; x === w * 0.05 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
    c.lineWidth = w * 0.004; for (let x = w * 0.06; x < w * 0.95; x += w * 0.03) { c.beginPath(); c.moveTo(x, Y + 8); c.lineTo(x - w * 0.016, Y + h * 0.045); c.stroke(); }
    zeichne.hand(c, '50', w * 0.12, h * 0.2, h * 0.235, { dick: h * 0.034, u: z50, farbe: '#c22a1e' }); zeichne.hand(c, '90 = ?', w * 0.5, h * 0.865, h * 0.15, { dick: h * 0.022, a: 'center' });
    if (ring > 0) { c.strokeStyle = '#c22a1e'; c.lineWidth = h * 0.016; c.beginPath(); for (let i = 0; i <= 50 * ring; i++) { const a = -2.2 + (i / 50) * 6.7; c.lineTo(w * 0.5 + Math.cos(a) * w * 0.24, h * 0.865 + Math.sin(a) * h * 0.105); } c.stroke(); }
    const xa = mx - w * 0.01, x = -w * 0.12 + w * 1.1 * u; let y = Y - hub(x), a = Math.atan2(-(hub(x + 4) - hub(x - 4)), 8); const bahn = (d) => Y - HB - d * h * 1.75 + d * d * h * 0.9;
    if (x > xa) { const d = (x - xa) / w; y = bahn(d); a = -0.55 + d * 0.5; c.setLineDash([w * 0.016, w * 0.014]); c.lineWidth = w * 0.006; c.strokeStyle = '#c22a1e'; c.beginPath(); for (let q = 0; q <= d; q += 0.015) c.lineTo(xa + q * w, bahn(q)); c.stroke(); c.setLineDash([]); }
    c.save(); c.translate(x, y); c.rotate(a); const L = w * 0.3; teile.malAuto(c, 0, 0, L, { farbe: '#e2382c', linie: '#241a22', art: 'limo' }); c.fillStyle = '#fdf8e8'; c.beginPath(); c.arc(-L * 0.07, -L * 0.3, L * 0.085, 0, 7); c.fill(); c.lineWidth = L * 0.022; c.strokeStyle = TINTE; c.stroke(); c.fillStyle = '#f0c016'; c.fillRect(-L * 0.14, -L * 0.22, L * 0.14, L * 0.075); c.restore();
    c.restore(); c.fillStyle = '#3a2a22'; for (let i = 0; i < 15; i++) { const X = w * (0.07 + (i * 0.86) / 14); c.beginPath(); c.arc(X, h * 0.055, w * 0.007, 0, 7); c.fill(); }
  };
}

// Parkende Wagen in den Einfahrten: [[haus 0..8, typ, farbe], ...]
export function einfahrten(o, liste) { return liste.map(([h, typ, farbe]) => { const T = o.punkte.haeuser[h], p = T.punkte.einfahrt, a = new Fahrzeug(typ, { grob: true, farbe }); a.g.position.set(p.x, 0.04, p.z - T.seite * 0.4); a.g.rotation.y = T.seite > 0 ? -Math.PI / 2 : Math.PI / 2; a.zeige({}, 0); o.scene.add(a.g); return a; }); }
