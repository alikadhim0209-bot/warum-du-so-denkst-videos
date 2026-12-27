// Hanas Haar: schwarz mit sichtbaren Straehnen und Glanzstreifen, Pony in ungleich langen Buescheln, lose Haare um Kopf und Gesicht.
// Das Haar ist sonst eine glatte Flaeche in der Farbe des Nachtlichts (wirkt wie eine Badekappe).
import * as THREE from 'three';
const V3 = THREE.Vector3, st = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const zuf = (a) => () => { a = a + 0x6D2B79F5 | 0; let q = Math.imul(a ^ a >>> 15, 1 | a); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; };
const CZ = .02;
const GL = `
 float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
 float hn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
 float hf(vec2 p){ float w=max(fwidth(p.x),fwidth(p.y)); return mix(hn(p),.5,smoothstep(.45,1.3,w)); }
`;
export function haarFarbe(m) {
  const alt = m.onBeforeCompile, ak = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) { alt?.call(this, s, r);
    s.vertexShader = 'varying vec3 vRu;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRu = position;');
    s.fragmentShader = 'varying vec3 vRu;\n' + GL + s.fragmentShader.replace('#include <opaque_fragment>', `
    { float a=atan(vRu.x,vRu.z-${CZ.toFixed(3)}); if(vRu.y<1.50) a=mix(a,3.1416+vRu.x*9.,smoothstep(1.50,1.44,vRu.y)*step(vRu.z,0.)); float y=vRu.y;
      vec3 dl=max(diffuseColor.rgb,vec3(.004)); vec3 li=outgoingLight/dl; float L=dot(li,vec3(.30,.55,.15)); vec3 tl=mix(vec3(1.),li/max(L,.001),.30);
      float ton=clamp(dot(dl,vec3(.33))/.0135,.5,2.2);
      float n1=hf(vec2(a*120.,y*9.)), n2=hf(vec2(a*52.+7.,y*7.)), n3=hf(vec2(a*13.+3.,y*5.)), n4=hf(vec2(a*260.,y*14.));
      float str=.30*n1+.28*n2+.22*n3+.20*n4;
      vec3 N=normalize(vNormal); float h=dot(N,normalize(vec3(-.10,.72,.62)))+(n2-.5)*.20+(n3-.5)*.22;
      float gl=smoothstep(.74,.99,h)*smoothstep(.40,.72,.55*n1+.45*n4)*(.45+.9*n3);
      float gl2=smoothstep(.55,.80,n2*.6+n4*.4)*.35*(.4+n3);
      float lu=smoothstep(.36,.22,str);
      outgoingLight=tl*L*(vec3(.0088,.0083,.0092)*ton*(.45+1.2*str)*(1.-.65*lu) + vec3(.046,.045,.050)*gl + vec3(.010,.0098,.011)*gl2);
    }
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = function () { return (ak?.call(this) ?? '') + 'straehne4'; }; m.needsUpdate = true; }
export function straehnen(f, saat = 7) {
  const H = f.netze.filter((o) => /^haare/.test(o.name)), auge = f.knochen; void auge; const r = zuf(saat);
  for (const o of H) haarFarbe(o.material);
  // Brauen und Kopfhaut waren nachtblau: neutrales Schwarz wie das Haar
  for (const o of f.netze) if (/^(kopf|tusche)$/.test(o.name)) { const c = o.geometry.attributes.color; if (c) { for (let i = 0; i < c.count; i++) if (c.getZ(i) > c.getX(i) * 1.3 && c.getZ(i) < .06) c.setXYZ(i, .0095, .0085, .0092); c.needsUpdate = true; } }
  // Pony: zusammenhaengende Straehnen finden
  let yp = 9; const PO = [];
  for (const o of H) { if (o.name === 'haare') continue; const g = o.geometry, P = g.attributes.position, I = g.index.array, n = P.count, e = new Int32Array(n).map((_, i) => i), fi = (i) => { while (e[i] !== i) i = e[i] = e[e[i]]; return i; };
    for (let i = 0; i < I.length; i += 3) { const a = fi(I[i]), b = fi(I[i + 1]); if (a !== b) e[a] = b; const c = fi(I[i + 2]), d = fi(I[i]); if (c !== d) e[c] = d; }
    const K = new Map(); for (let i = 0; i < n; i++) { const k = fi(i); let q = K.get(k); if (!q) K.set(k, q = { o, I: [], lo: 9, hi: -9, x: 0, z: 0 }); q.I.push(i); const y = P.getY(i); if (y < q.lo) { q.lo = y; q.x = P.getX(i); q.z = P.getZ(i); } q.hi = Math.max(q.hi, y); }
    for (const q of K.values()) if (q.lo > 1.47 && q.z > .035) { PO.push(q); yp = Math.min(yp, q.lo); } }
  // Bueschel: ungleiche Breite und Laenge
  const BU = []; for (let a = -70; a < 70;) { const b = 5 + 9 * r(), l = r(); BU.push({ a: (a + b / 2) * Math.PI / 180, b: b * Math.PI / 180, l: l < .22 ? .010 + .012 * r() : l < .75 ? .002 + .007 * r() : -.001 - .005 * r(), s: (r() - .5) * .10 }); a += b; }
  const PM = []; for (const q of PO) { const a = Math.atan2(q.x, q.z - CZ), b = BU.reduce((m, c) => (Math.abs(c.a - a) < Math.abs(m.a - a) ? c : m)), P = q.o.geometry.attributes.position, l = b.l + (r() - .5) * .003 + (r() < .05 ? .008 : 0) + .013 * Math.min(1, Math.abs((a - b.a) / b.b * 2)) ** 1.4, zu = .45 + .4 * r();
    for (const i of q.I) { const y = P.getY(i), u = Math.min(1, Math.max(0, (yp + .062 - y) / .062)), x = P.getX(i), z = P.getZ(i) - CZ, w = Math.atan2(x, z), R = Math.hypot(x, z), w1 = w + (a - w) * .98 * u ** 2.4, w2 = w1 + ((b.a - a) * zu + b.s) * u * u; P.setXYZ(i, Math.sin(w2) * R * (1 + .012 * u * (r() - .5)), y + l * u * u, Math.cos(w2) * R + CZ); } }
  for (const o of H) { if (o.name === 'haare') { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) > .03 && P.getY(i) < yp + .05) P.setY(i, P.getY(i) + .026 * st((yp + .05 - P.getY(i)) / .04)); } o.geometry.attributes.position.needsUpdate = true; }
  // Umfang von Kopf und Haar je Winkel und Hoehe
  const NA = 72, NH = 70, Y0 = 1.28, DY = .005, RK = new Float32Array(NA * NH).fill(0), kopf = f.netze.filter((o) => /^(kopf|haare)/.test(o.name)), z = (a, y) => { const i = Math.floor((a / (2 * Math.PI) + 1.5) % 1 * NA), j = Math.min(NH - 1, Math.max(0, Math.floor((y - Y0) / DY))); return j * NA + i; };
  for (const o of kopf) { const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < Y0 || y > Y0 + NH * DY) continue; const x = P.getX(i), q = P.getZ(i) - CZ, c = z(Math.atan2(x, q), y); RK[c] = Math.max(RK[c], Math.hypot(x, q)); } }
  const rad = (a, y) => { let s = 0, n = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const w = RK[z(a + i * .087, y + j * DY)]; if (w) { s = Math.max(s, w); n++; } } return n ? s : 0; };
  const top = Math.max(...H.map((o) => { o.geometry.computeBoundingBox(); return o.geometry.boundingBox.max.y; })), L = [], M_ = 11;
  const faden = (a0, y0, a1, y1, o = {}) => { const P = [], ph = r() * 6; let R = 0; for (let k = 0; k <= M_; k++) { const u = k / M_, a = a0 + (a1 - a0) * u ** 1.3, y = y0 + (y1 - y0) * u, q = rad(a, y); R = k ? (q ? Math.max(q + (o.ab ?? .0015), R - .006) : R - .002) : (q || .08) + .0005; const b = (o.bauch || 0) * Math.sin(Math.PI * u ** .8) + (o.spitz || 0) * u * u; P.push([Math.sin(a) * (R + b) + .0015 * Math.sin(u * 5 + ph), y, Math.cos(a) * (R + b) + CZ]); } L.push({ P, w: o.w || .00035 }); };
  // einzelne Haare ueber Stirn und zwischen den Augen
  for (const [a, l] of [[-.62, .034], [-.55, .020], [-.33, .016], [-.10, .030], [-.05, .021], [.14, .013], [.36, .024], [.58, .040], [.66, .028]]) for (let k = 0; k < 3; k++) faden(a + (r() - .5) * .10, yp + .045 + .02 * r(), a + (r() - .5) * .16 + Math.sign(a) * .05, yp - l * (.6 + .6 * r()), { w: .00022 + .0002 * r(), ab: .002 });
  // Pony-Kante ausgefranst: feine Haare haengen ungleich aus den Buescheln
  for (const b of BU) for (let k = 0; k < 7; k++) { const q = (r() - .5) * .9, e = b.a + b.b * q * .5; faden(b.a + b.b * q, yp + .045, e, yp + b.l + .006 * Math.abs(q) - .003 - .010 * r() ** 2, { w: .00030 + .0003 * r(), ab: .0012 + .001 * r() }); }
  // Schlaefenstraehnen vor den Ohren, enden ungleich zwischen Ohr und Kinn
  for (const sg of [-1, 1]) for (let b = 0; b < 5; b++) { const am = sg * (1.10 + .10 * b + .05 * r()), ye = yp - .052 - .062 * r(), an = am + sg * (r() - .3) * .14; for (let k = 0; k < 15; k++) faden(am + (r() - .5) * .13, yp + .050 + .03 * r(), an + (r() - .5) * .035, ye + (r() < .3 ? .02 : .006) * r(), { w: .0004 + .0004 * r(), ab: .002 + .0025 * r(), bauch: .002 * r() }); }
  // Straehnen hinter dem Ohr ueber den Hals
  for (const sg of [-1, 1]) for (let b = 0; b < 6; b++) { const am = sg * (1.62 + .13 * b), ye = yp - .13 - .06 * r(); for (let k = 0; k < 14; k++) faden(am + (r() - .5) * .16, yp + .03 + .03 * r(), am + sg * .10 + (r() - .5) * .07, ye - .02 * r(), { w: .0005 + .0005 * r(), ab: .003 + .003 * r() }); }
  // fliegende Haare am Umriss
  for (let k = 0; k < 80; k++) { const a = (r() - .5) * 2 * Math.PI, y0 = top - .012 - .085 * r() ** 1.2, vorn = Math.abs(a) < .8, d = (r() < .5 ? -1 : 1) * (.04 + .16 * r()); faden(a, y0, a + d, y0 - (.02 + .05 * r()) * (vorn ? .5 : 1), { w: .00018 + .00016 * r(), bauch: .002 + .007 * r() ** 2, spitz: .002 + .012 * r() ** 2 }); }
  for (let k = 0; k < 16; k++) { const a = (r() - .5) * 5.6, y0 = top - .008 - .02 * r(); faden(a, y0, a + (r() - .5) * .3, y0 + .003 + .008 * r(), { w: .00018, bauch: .004 * r(), spitz: .004 }); }
  // Netz: Baender, immer zur Kamera gedreht
  const nL = L.length, nv = nL * (M_ + 1) * 2, g = new THREE.BufferGeometry(), A = (n) => { const a = new THREE.BufferAttribute(new Float32Array(nv * 3), 3); g.setAttribute(n, a); return a; }, P = A('position'), N = A('normal'), C = A('color'), RU = A('ruhe'), I = [];
  L.forEach((s, j) => { const t = .010 + .008 * r(); for (let k = 0; k <= M_; k++) for (const e of [0, 1]) { const i = (j * (M_ + 1) + k) * 2 + e; RU.setXYZ(i, ...s.P[k]); C.setXYZ(i, t, t * .95, t); if (k < M_ && !e) I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } }); g.setIndex(I);
  const h0 = H[0], mat = h0.material.clone(); mat.onBeforeCompile = h0.material.onBeforeCompile; mat.customProgramCacheKey = h0.material.customProgramCacheKey; mat.side = THREE.DoubleSide; mat.userData = { art: 'tusche' };
  const m = new THREE.Mesh(g, mat); m.name = 'losehaare'; m.frustumCulled = false; m.castShadow = m.receiveShadow = false; m.matrixAutoUpdate = false; m.updateMatrixWorld = () => m.matrixWorld.identity(); m.updateWorldMatrix = m.updateMatrixWorld; f.obj.add(m); f.lose = m;
  const X = new THREE.Matrix4(), ib = h0.skeleton.bones.findIndex((b) => /:?Head$/.test(b.name)), p = Array.from({ length: M_ + 1 }, () => new V3()), hd = new V3(), T = new V3(), S = new V3(), bl = new V3(), c = new V3(), off = new V3(), ra = new V3(), SW = new THREE.MeshBasicMaterial({ color: '#020306', side: THREE.DoubleSide }); SW.userData = { art: 'tusche' };
  return (kam) => { m.visible = f.obj.visible && h0.visible && f.modus !== 'schatten'; if (!m.visible) return; m.material = f.modus === 'schwarz' ? SW : mat; const e = X.multiplyMatrices(h0.skeleton.bones[ib].matrixWorld, h0.skeleton.boneInverses[ib]).multiply(h0.bindMatrix), sc = Math.hypot(e.elements[0], e.elements[1], e.elements[2]); hd.set(-e.elements[4], -e.elements[5], -e.elements[6]).normalize(); off.set(0, -1, 0).sub(hd); if (f.schwung) off.add(f.schwung); c.set(0, 1.50, CZ).applyMatrix4(e); const px = 2 * Math.tan(kam.fov * Math.PI / 360) / 1920;
    for (let j = 0; j < nL; j++) { const s = L[j]; for (let k = 0; k <= M_; k++) { p[k].set(...s.P[k]).applyMatrix4(e); const l = Math.max(0, s.P[0][1] - s.P[k][1]) * sc; if (k && l > 0) { ra.copy(p[k]).sub(c).addScaledVector(hd, -ra.dot(hd)).normalize(); T.copy(off).multiplyScalar(l * Math.min(1, l / .09) * .7); const q = T.dot(ra); if (q < 0) T.addScaledVector(ra, -q); p[k].add(T); } }
      for (let k = 0; k <= M_; k++) { T.copy(p[Math.min(M_, k + 1)]).sub(p[Math.max(0, k - 1)]); bl.setFromMatrixPosition(kam.matrixWorld).sub(p[k]); const d = bl.length(); S.crossVectors(T, bl).normalize(); const u = k / M_, w = Math.max(s.w * sc, px * d * .42) * Math.min(1, .5 + u * 4) * (1 - .8 * u * u); ra.copy(p[k]).sub(c).normalize(); for (const q of [0, 1]) { const i = (j * (M_ + 1) + k) * 2 + q; P.setXYZ(i, p[k].x + S.x * w * (q ? 1 : -1), p[k].y + S.y * w * (q ? 1 : -1), p[k].z + S.z * w * (q ? 1 : -1)); N.setXYZ(i, ra.x, ra.y, ra.z); } } }
    P.needsUpdate = N.needsUpdate = true; };
}
