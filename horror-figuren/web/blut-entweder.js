// Blut fuer "Entweder, oder": Auf der Leinwand steht nur die Dicke der Schicht (hell = dick). Der Rand wird im Bild unregelmaessig ausgefranst,
// duenn und durchscheinend am Rand, dunkel in der Mitte, nasser Glanz am Wulst.
import * as THREE from 'three';
const PI = Math.PI, cos = Math.cos, sin = Math.sin;
const RAUSCH = `
 float qh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
 float qn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(qh(i),qh(i+vec2(1,0)),f.x),mix(qh(i+vec2(0,1)),qh(i+vec2(1,1)),f.x),f.y); }
 float qf(vec2 p){ return .55*qn(p)+.30*qn(p*2.3+4.)+.15*qn(p*5.1+9.); }
`;
export function blutStoff(m, tex, b, h, o = {}) { m.userData.eigen = true; m.transparent = true; m.alphaTest = .02; m.depthWrite = false; m.shininess = 90; { const q = o.glanz ?? .15; m.specular.setRGB(q, q, q); }; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
  m.onBeforeCompile = (s) => { s.uniforms.uDick = { value: tex }; s.uniforms.uTro = { value: o.trocken || 0 }; s.vertexShader = 'varying vec2 vBq;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBq = position.xy;');
    s.fragmentShader = 'varying vec2 vBq; uniform sampler2D uDick; uniform float uTro; float bT;\n' + RAUSCH + s.fragmentShader.replace('#include <map_fragment>', `
     { vec2 uvB = vBq/vec2(${b.toFixed(4)},${h.toFixed(4)})+.5; float d = texture2D(uDick, uvB).r; float n = qf(vBq*70.)-.5, g = qf(vBq*16.+3.)-.5; bT = d + (n*.34+g*.22)*smoothstep(.02,.20,d)*(1.-.75*smoothstep(.5,.9,d));
      float a = smoothstep(.27,.33,bT), dick = smoothstep(.30,.85,bT); vec3 duenn = vec3(.235,.012,.010), tief = vec3(.034,.0022,.0032); float saum = smoothstep(.27,.32,bT)*(1.-smoothstep(.33,.42,bT));
      diffuseColor.rgb = mix(duenn, tief, pow(dick,.62)) * (.88+.24*qf(vBq*34.+7.)) * (1.-.30*saum); diffuseColor.a = a*mix(.74,.985,smoothstep(.0,.45,dick)); }`)
     .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float hB = sqrt(clamp((bT-.27)/.30,0.,1.))*.0035; vec3 dX = dFdx(vViewPosition), dY = dFdy(vViewPosition); vec3 R1 = cross(dY, normal), R2 = cross(normal, dX); float det = dot(dX, R1); vec3 gr = sign(det)*(dFdx(hB)*R1 + dFdy(hB)*R2); normal = normalize(abs(det)*normal + gr*(1.-uTro)*.9); }`); };
  m.customProgramCacheKey = () => 'blutE3' + b + '_' + h; m.needsUpdate = true; return m; }
// weicher Fleck: Mitte h, laeuft bis R auf 0 aus
export function fleck(g, x, y, R, h = 1, qx = 1, w = 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(w); g.scale(qx, 1); const v = g.createRadialGradient(0, 0, 0, 0, 0, R), c = (a) => `rgba(255,255,255,${Math.max(0, a * h)})`; v.addColorStop(0, c(1)); v.addColorStop(.45, c(.72)); v.addColorStop(.72, c(.34)); v.addColorStop(1, c(0)); g.fillStyle = v; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.restore(); }
// Spritzer: Tropfen mit Schweif in Flugrichtung, viele feine, wenige grosse, dazu Spruehnebel und ein unregelmaessiger Hauptfleck
export function spritzer(g, r, x, y, k, w, n) {
  for (let i = 0; i < n; i++) { const a = w + (r() + r() - 1) * 1.05, d = k * (.18 + Math.pow(r(), .75) * 1.5), R = k * (.013 + .075 * r() ** 4) * (1.2 - .35 * d / k), L = R * (1 + 5 * r() * Math.min(1.4, d / k)), X = x + cos(a) * d, Y = y + sin(a) * d; const m = Math.max(2, Math.round(L / R)); fleck(g, X, Y, R * 1.5, .95, 1 + .5 * r(), a); for (let q = 1; q < m; q++) { const u = q / m; fleck(g, X - cos(a) * L * u * .9 + (r() - .5) * R * .3, Y - sin(a) * L * u * .9 + (r() - .5) * R * .3, R * 1.4 * (1 - .75 * u), .72 * (1 - .35 * u)); } if (r() < .35) fleck(g, X + cos(a) * R * (2.4 + 2 * r()), Y + sin(a) * R * (2.4 + 2 * r()), R * .55, .85); }
  for (let i = 0; i < n * 4; i++) { const a = w + (r() + r() + r() - 1.5) * 1.3, d = k * (.1 + r() * 1.9); fleck(g, x + cos(a) * d, y + sin(a) * d, k * (.005 + .010 * r() * r()), .9); }
  for (let i = 0; i < 26; i++) { const a = r() * 2 * PI, d = k * .24 * r() ** .8, vor = .5 + .5 * cos(a - w); fleck(g, x + cos(a) * d * (1 + .7 * vor), y + sin(a) * d * (1 + .7 * vor), k * (.03 + .075 * r()) * (1 - d / k), .34 + .25 * r()); } }
// Rinnsal: schmal, nicht ganz gerade, oben duenn, unten ein Tropfen
export function rinnsal(g, r, x, y, L, b) { if (L < 1) return; let X = x; for (let q = 0, i = 0; q < L; q += b * .55, i++) { X += (r() - .5) * b * .22; fleck(g, X, y + q, b * (.72 + .22 * r()), .42 + .20 * q / L); } fleck(g, X, y + L, b * 1.25, .95, .85); }
// Lache: ungleiche Zungen, breiter duenner Saum; k = Groesse 0..1; fugen(ctx) malt die Dielenfugen, in ihnen laeuft es weiter
export function lache(g, W_, H_, k, seed = 2, fugen) { let z = seed * 7919; const r = () => { z = (z * 16807 + 11) % 2147483647; return (z % 100003) / 100003; }, S = Math.min(W_, H_), A = Array.from({ length: 11 }, () => .62 + .60 * r()), R = (a) => { const u = ((a / (2 * PI)) % 1 + 1) % 1 * 11, i = Math.floor(u), f = u - i, w = f * f * (3 - 2 * f); return A[i] * (1 - w) + A[(i + 1) % 11] * w; };
  const form = (ctx, q, f) => { ctx.fillStyle = f; ctx.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * 2 * PI, d = R(a) * .46 * k * S * q * (1 + .035 * sin(a * 9 + seed) + .02 * sin(a * 23)); ctx.lineTo(W_ / 2 + cos(a) * d, H_ / 2 + sin(a) * d * .86); } ctx.fill(); };
  g.save(); for (let i = 0; i < 14; i++) { const u = i / 13; g.filter = `blur(${(5 * W_ / 1024).toFixed(1)}px)`; g.globalCompositeOperation = 'lighten'; const v = Math.round(255 * (.20 + .80 * Math.pow(u, .85))); form(g, 1.06 - .62 * u, `rgb(${v},${v},${v})`); } g.restore();
  if (fugen) { const c = document.createElement('canvas'); c.width = W_; c.height = H_; const q = c.getContext('2d'); fugen(q, W_, H_); q.globalCompositeOperation = 'multiply'; const m = document.createElement('canvas'); m.width = W_; m.height = H_; const n = m.getContext('2d'); n.fillStyle = '#000'; n.fillRect(0, 0, W_, H_); for (let i = 0; i < 8; i++) { const v = 30 + i * 30; n.filter = 'blur(6px)'; form(n, 1.42 - .055 * i, `rgb(${v},${v},${v})`); } q.drawImage(m, 0, 0); g.save(); g.globalCompositeOperation = 'lighten'; g.drawImage(c, 0, 0); g.restore(); } }
