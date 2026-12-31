// Zuschauer der Folge "kippt": gezeichnete Figuren im selben Strich wie die Hauptfiguren (malKopf, weisse Koepfe, schwarze Kontur), einmal in ein Bilderblatt gemalt,
// dann als Instanzen aufgestellt (ein einziger Zeichenaufruf). Jeder dreht den Kopf passend zur Kamera, blinzelt, atmet und reagiert mit eigener Verzoegerung.
import * as THREE from 'three';
import { rng } from './engine.js';
import { HELL, TUSCHE, GR, kl, mi, farbe, setzeLicht, flaeche, linie, kreis, heller, dunkler } from './figur_mal.js';
import { malKopf, malKopfHinten } from './figur_kopf.js';
import { LICHT } from './figur.js';
import { LOOKS3 } from './kippt_figur.js';
const V = THREE.Vector3, TAU = Math.PI * 2;
// Bilderblatt: Zelle ZB x ZH, R = Kopfradius in Bildpunkten, Kopfmitte bei (ZB/2, KY). 1 Kopfradius = 0,25 m
const ZB = 208, ZH = 296, R = 45, KY = 84, KOPFR = 0.25, SP = 16;
const GIER = [0, 24, 50, 78], LAUNE = ['ruhig', 'zu', 'luft', 'jubel', 'jubel2', 'schreck'], HINTEN = [180, 142, 108], SPALTEN = GIER.length * LAUNE.length + HINTEN.length;
const T = LOOKS3.frau, L = (haar, haarfarbe, kleid, k, o = {}) => ({ ...T, name: 'gast', haar, haarfarbe, kleid, k, wimpern: false, ...o });
// kleid: hemd | pulli | streif | punkte | jacke | kleid | hosentr
const LEUTE = [
  L('lang', '#5a3020', 'punkte', '#d8404a', { wimpern: true }), L('kurz', '#2a2028', 'hemd', '#4a86d8', { dick: 1.12 }), L('pferdeschwanz', '#e0a030', 'streif', '#2f9a80', { wimpern: true }), L('glatze', '#9a96a2', 'jacke', '#7a5038', { dick: 1.15 }),
  L('lockig', '#b8481e', 'pulli', '#f0b428'), L('dutt', '#c8c4d0', 'kleid', '#8a50c0', { wimpern: true }), L('seite', '#4a2c1c', 'hosentr', '#58a848'), L('zottel', '#1f1a24', 'streif', '#e87038'),
  L('kid', '#d89030', 'hemd', '#e85a90'), L('welle', '#6a6470', 'jacke', '#34508c', { haar: 'grau', dick: 1.1 }),
];
const STRICH = 0.082;
function malGast(c, look, gier, laune, i) {
  const hinten = Math.abs(gier) > 100, g = gier * GR, s = Math.sin(g), f = look.k, w = STRICH, d = look.dick || 1, hoch = laune.startsWith('jubel'), q = laune === 'schreck' ? -0.08 : 0, dr = kl(s, -1, 1) * 0.16;
  const F = (P, fa, e = 0.7) => flaeche(c, P, fa, w, { ecke: e }), arm = (P, fa) => { linie(c, P, 0.34 + 2 * w, TUSCHE, 1, 6); linie(c, P, 0.34, fa, 1, 6); }, hand = (x, y, r = 0.2) => { kreis(c, x, y, r, '#fdf6f5', r, w, TUSCHE); };
  const hy = 1.0 + q, hx = 0.74 * d, hose = ['#3a4468', '#5a4634', '#2f5a5a', '#6a3a4a'][i % 4], aer = look.kleid === 'jacke' ? f : look.kleid === 'hosentr' ? '#f4ecdc' : f;
  // Stuhl
  const holz = '#b8743a', hd = '#8a5226'; F([[-0.86 + dr, 1.5], [0.86 + dr, 1.5], [0.84 + dr, 3.0], [-0.84 + dr, 3.0]], hd, 0.5); if (hinten) { /* Lehne kommt zuletzt */ } else F([[-0.95, 2.9], [0.95, 2.9], [1.0, 3.2], [-1.0, 3.2]], holz, 0.5);
  for (const x of [-0.86, 0.86]) linie(c, [[x, 3.2], [x, 4.42]], 0.13 + w, TUSCHE); for (const x of [-0.86, 0.86]) linie(c, [[x, 3.2], [x, 4.4]], 0.1, hd);
  // Beine: Oberschenkel zum Betrachter, Unterschenkel, Schuhe
  if (!hinten) for (const x of [-0.36, 0.36]) { const kx = x * 1.15 + s * 0.45; F([[kx - 0.25, 3.05], [kx + 0.25, 3.05], [x * 1.05 + s * 0.4 + 0.17, 4.1], [x * 1.05 + s * 0.4 - 0.17, 4.1]], hose, 0.6); F([[x + s * 0.5 - 0.22, 4.12], [x + s * 0.5 + 0.22, 4.12], [x * 1.1 + s * 0.62 + 0.27, 4.42], [x * 1.1 + s * 0.62 - 0.27, 4.42]], i % 3 ? '#3a2a30' : '#f0f0f4', 1.2); }
  // Rumpf
  const P = [[-0.34, hy - 0.12], [-hx, hy + 0.18], [-0.82 * d, 2.0], [-0.84 * d, 3.02], [0.84 * d, 3.02], [0.82 * d, 2.0], [hx, hy + 0.18], [0.34, hy - 0.12]]; F(P, look.kleid === 'hosentr' ? '#f4ecdc' : f, 1.0);
  c.save(); c.beginPath(); P.forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.clip(); const fl = (x, y, b, h, fa, a = 1) => { c.fillStyle = farbe(fa, a); c.fillRect(x, y, b, h); };
  if (look.kleid === 'streif') for (let y = 1.25; y < 3; y += 0.42) fl(-1.2, y, 2.4, 0.19, '#fff6e4');
  if (look.kleid === 'punkte') for (let y = 0; y < 6; y++) for (let x = -3; x <= 3; x++) kreis(c, x * 0.34 + (y % 2) * 0.17, 1.3 + y * 0.32, 0.065, '#fff6e4');
  if (look.kleid === 'pulli') { fl(-1.2, 2.72, 2.4, 0.4, dunkler(f, 0.2)); for (let y = 0; y < 2; y++) linie(c, Array.from({ length: 9 }, (_, x) => [-1 + x * 0.25, 1.75 + y * 0.36 + (x % 2) * 0.16]), 0.07, '#fff6e4', 1, 0); }
  fl(-1.2, 1, 0.52, 2.2, '#ffffff', 0.12); fl(0.62, 1, 0.6, 2.2, '#1c0d1a', 0.2);
  if (!hinten) { const m = s * 0.3; if (look.kleid === 'jacke') { flaeche(c, [[m - 0.3, 0.9], [m + 0.3, 0.9], [m + 0.08, 3.1], [m - 0.08, 3.1]], '#fff6e4', w * 0.7); flaeche(c, [[m - 0.07, 1.2], [m + 0.07, 1.2], [m + 0.1, 2.2], [m, 2.4], [m - 0.1, 2.2]], '#d8404a', w * 0.5); } if (look.kleid === 'hemd') { linie(c, [[m, 1.1], [m, 3.0]], 0.045, dunkler(f, 0.45)); for (const y of [1.5, 1.95, 2.4]) kreis(c, m + 0.07, y, 0.05, '#fffdf6'); } }
  if (look.kleid === 'hosentr') for (const x of [-0.4, 0.4]) { fl(x - 0.09 + s * 0.2, 0.9, 0.18, 2.3, '#c83a3a'); } c.restore();
  if (['hemd', 'jacke'].includes(look.kleid)) for (const x of [-1, 1]) flaeche(c, [[0, 1.12], [x * 0.38, 0.9], [x * 0.44, 1.18], [x * 0.2, 1.36]], '#fffdf6', w * 0.7);
  // Arme hinter dem Kopf (Schreck) bzw. vor dem Bauch
  const arme = () => { for (const x of [-1, 1]) { const sx = x * (hx - 0.1); let E, H; if (laune === 'jubel') { E = [x * 1.12, 1.95]; H = [x * 0.42 + s * 0.3, 1.62]; } else if (laune === 'jubel2') { E = [x * 1.0, 2.05]; H = [x * 0.13 + s * 0.3, 1.66]; } else if (laune === 'schreck') { E = [x * 1.22, 1.55]; H = [x * 1.12, 0.78]; } else if (laune === 'luft' && i % 2) { E = [x * 1.04, 1.9]; H = [x * 0.5 + s * 0.3, 1.18]; } else { E = [x * 1.02, 2.1]; H = [x * 0.42 + s * 0.35, 2.82]; } arm([[sx, 1.36], E, H], aer); hand(H[0], H[1]); if (hoch) for (const k of [-1, 0, 1]) linie(c, [[H[0] + k * 0.07, H[1] - 0.06], [H[0] + k * 0.08, H[1] - 0.17]], 0.028, TUSCHE); } };
  if (!hinten) arme(); else { for (const x of [-1, 1]) arm([[x * (hx - 0.08), 1.36], [x * 1.0, 2.1], [x * 0.9, 2.7]], aer); F([[-0.98, 1.75], [0.98, 1.75], [0.96, 2.95], [-0.96, 2.95]], holz, 0.5); for (const y of [2.05, 2.5]) linie(c, [[-0.8, y], [0.8, y]], 0.05, hd); F([[-1.0, 2.98], [1.0, 2.98], [1.0, 3.2], [-1.0, 3.2]], holz, 0.5); }
  // Kopf mit derselben Zeichnung wie die Hauptfiguren
  const G = { ruhig: { augen: 'offen', brauen: 'normal', mund: i % 3 === 1 ? 'zu' : 'laecheln' }, zu: { augen: 'zu', brauen: 'normal', mund: i % 3 === 1 ? 'zu' : 'laecheln' }, luft: { augen: i % 2 ? 'weit' : 'gross', brauen: 'hoch', mund: i % 3 === 2 ? 'klein' : 'o' }, jubel: { augen: 'strahlend', brauen: 'hoch', maul: 0.55, froh: 1 }, jubel2: { augen: 'strahlend', brauen: 'hoch', maul: 0.35, froh: 1 }, schreck: { augen: 'weit', brauen: 'keine', maul: 0.5, froh: 0 } }[laune];
  const K = { gier: g, nick: laune === 'luft' ? 0.1 : 0.02, gesicht: { blick: [0, 0], sprechen: 0, roetung: 0, bartrutsch: 0, mund: 'zu', ...G }, t: 1, wind: 0, nass: 0, schweiss: 0, traenen: 0, brille: null, hut: null, px: R, lw: w, licht: LICHT.innen }; c.save(); c.translate(0, q); malKopfHinten(c, K, look); malKopf(c, K, look); c.restore(); if (laune === 'schreck' && !hinten) for (const x of [-1, 1]) hand(x * 1.12, 0.78);
}
let BLATT = null;
export function gaesteblatt() {
  if (BLATT) return BLATT; const n = LEUTE.length * SPALTEN, z = Math.ceil(n / SP), cv = document.createElement('canvas'); cv.width = SP * ZB; cv.height = z * ZH; const c = cv.getContext('2d'); setzeLicht(LICHT.innen); c.lineJoin = c.lineCap = 'round';
  LEUTE.forEach((l, i) => { for (let s = 0; s < SPALTEN; s++) { const k = i * SPALTEN + s, v = s < GIER.length * LAUNE.length, gier = v ? GIER[Math.floor(s / LAUNE.length)] : HINTEN[s - GIER.length * LAUNE.length], la = v ? LAUNE[s % LAUNE.length] : 'ruhig'; c.save(); c.beginPath(); c.rect((k % SP) * ZB + 1, Math.floor(k / SP) * ZH + 1, ZB - 2, ZH - 2); c.clip(); c.translate((k % SP) * ZB + ZB / 2, Math.floor(k / SP) * ZH + KY); c.scale(R, R); malGast(c, l, gier, la, i); c.restore(); } });
  BLATT = Object.assign(new THREE.CanvasTexture(cv), { colorSpace: THREE.SRGBColorSpace, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: 4 }); BLATT.zeilen = z; return BLATT;
}
const KOPF = `attribute vec4 ort; attribute vec4 wer; uniform float t,wann,voll,tempo; uniform float von,nach; varying vec2 u; varying float z; varying float hell;
vec2 zelle(float n){ return vec2(mod(n,${SP}.),floor(n/${SP}.)); }
void lage(){ vec3 p=ort.xyz; float s=ort.w, look=wer.x, dreh=wer.y, ph=wer.z, rang=wer.w; float da=smoothstep(rang-.012,rang,voll+.0001);
 vec3 d=cameraPosition-p; d.y=0.; d=normalize(d); vec3 f=vec3(sin(dreh),0.,cos(dreh)), r=vec3(d.z,0.,-d.x); float a=degrees(atan(dot(f,r),dot(f,d))), b=abs(a), m=a<0.?-1.:1.;
 float an=t-wann-.22*fract(ph*7.3), la=an<0.?von:nach, warm=clamp(an*6.,0.,1.); float spalte;
 float klatsch=fract((t+ph*.13)*tempo); float tick=la; if(la>2.5&&la<3.5) tick=klatsch<.5?3.:4.; if(la<.5){ if(fract(t*.27+ph*3.1)>.965) tick=1.; }
 if(b<12.) spalte=tick; else if(b<37.) spalte=6.+tick; else if(b<64.) spalte=12.+tick; else if(b<94.) spalte=18.+tick; else if(b<125.) spalte=26.; else if(b<161.) spalte=25.; else spalte=24.;
 if(b<12.) m=fract(ph*5.7)<.5?-1.:1.;
 vec2 ze=zelle(look*27.+spalte), e=uv; if(m<0.) e.x=1.-e.x; u=vec2((ze.x+e.x)/${SP}.,1.-(ze.y+1.-e.y)/ZEILEN);
 float hub=.006*sin(t*1.9+ph*6.); if(la>2.5&&la<3.5) hub+=.03*abs(sin((t+ph*.13)*tempo*3.1416)); if(la>4.5) hub+=.13*warm*max(0.,sin(clamp(an*4.2,0.,1.)*3.1416)); if(la>1.5&&la<2.5) hub+=.02*warm;
 float q=${(KOPFR / R).toFixed(6)}*s; vec2 o=vec2((uv.x-.5)*${ZB}.,(uv.y-1.)*${ZH}.+${KY}.)*q; float sch=o.y+1.1*s; o.x+=sch*(.012*sin(t*1.3+ph*9.)+.02*(fract(ph*3.7)-.5)); o.y+=hub*smoothstep(-.9,-.3,o.y/s);
 vec3 R3=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]), U3=normalize(mix(vec3(0.,1.,0.),vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),.35)); R3.y=0.; R3=normalize(R3);
 vec4 w=vec4(p+(R3*o.x+U3*(o.y-(1.-da)*.0))*da,1.); hell=1.-.045*clamp(p.z-3.,0.,8.); w=viewMatrix*w; z=-w.z; gl_Position=projectionMatrix*w; }`;
// L: [{p: Kopfmitte, r: [.., Blickrichtung um y, ..], s}] wie von plaetze(). Rueckgabe g; g.userData: stimmung(s) sofort, wechsel(von, nach, wann) mit Verzoegerung je Person, voll(0..1) Anteil Besetzte, zeit(t) (sonst laeuft sie mit o.zeige)
export function publikum(o, L, { seed = 5, stimmung = 'luft', tempo = 2.6, ton = 1, rangfolge = null } = {}) {
  const g = new THREE.Group(), blatt = gaesteblatt(), r = rng(seed), n = L.length, G = new THREE.InstancedBufferGeometry(), E = new THREE.PlaneGeometry(1, 1); G.index = E.index; G.attributes.position = E.attributes.position; G.attributes.uv = E.attributes.uv; const A = new Float32Array(n * 4), B = new Float32Array(n * 4), ordn = L.map((_, i) => i).sort((a, b) => ((a * 7919) % 101) - ((b * 7919) % 101) || a - b);
  let vor = -1; L.forEach((q, i) => { let k = (i * 3 + ((r() * 4) | 0)) % LEUTE.length; if (k === vor) k = (k + 1) % LEUTE.length; vor = k; A.set([...q.p, q.s ?? 1], i * 4); B.set([k, q.r?.[1] ?? Math.PI, r(), rangfolge ? rangfolge(i, n) : (ordn.indexOf(i) + 1) / n], i * 4); });
  G.setAttribute('ort', new THREE.InstancedBufferAttribute(A, 4)); G.setAttribute('wer', new THREE.InstancedBufferAttribute(B, 4)); G.instanceCount = n;
  const nr = { ruhig: 0, luft: 2, jubel: 3, schreck: 5 }, U = { map: { value: blatt }, t: { value: 0 }, wann: { value: -99 }, von: { value: 0 }, nach: { value: nr[stimmung] ?? 0 }, voll: { value: 1 }, tempo: { value: tempo }, ton: { value: new THREE.Color(ton, ton, ton) } }, VS = KOPF.replace('ZEILEN', blatt.zeilen + '.') + ' void main(){ lage(); }';
  const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, alphaToCoverage: true, side: THREE.DoubleSide, fragmentShader: `uniform sampler2D map; uniform vec3 ton; varying vec2 u; varying float hell; void main(){ vec4 c=texture2D(map,u); if(c.a<.25) discard; gl_FragColor=vec4(c.rgb/max(c.a,.01)*c.a*${HELL.toFixed(2)}*hell*ton,smoothstep(.25,.75,c.a)); }` }));
  m.userData.kind = 'figure'; m.userData.idm = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, side: THREE.DoubleSide, fragmentShader: 'uniform sampler2D map; varying vec2 u; varying float z; void main(){ if(texture2D(map,u).a<.4) discard; gl_FragColor=vec4(0.,0.,-1.,z); }' }); m.frustumCulled = false; g.add(m);
  Object.assign(g.userData, { stimmung: (s) => { U.von.value = U.nach.value = nr[s] ?? 0; U.wann.value = -99; }, wechsel: (a, b, t0) => { U.von.value = nr[a]; U.nach.value = nr[b]; U.wann.value = t0; }, voll: (v) => (U.voll.value = v), zeit: (t) => { U.t.value = t; g.userData.fest = true; }, tempo: (v) => (U.tempo.value = v), ton: (c) => U.ton.value.set(c), rang: Array.from({ length: n }, (_, i) => B[i * 4 + 3]) });
  o.takt?.push((t) => { if (!g.userData.fest) U.t.value = t; }); o.dazu(g); return g;
}
