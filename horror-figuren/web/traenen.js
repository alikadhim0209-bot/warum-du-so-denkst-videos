// Traenen wie echte, fuer jede Figur mit den Traenenstrichen aus bau/figur.py:   const T = traenen(figur)   einmal nach ladeFigur, danach je Bild T.zeit(t, t0) (t0 = Beginn; ohne t0 unsichtbar).
// Erst glaenzt das Unterlid feucht, dann laufen auf beiden Wangen je zwei Spuren in etwa 0,7 s herunter und bleiben. Durchscheinend, ohne Kante, liegen auf der Haut und gehen mit jeder Miene mit. Die gemalten blauen Striche der Figur werden abgeschaltet.
import * as THREE from 'three';
const cl = (x) => Math.min(1, Math.max(0, x)), we = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export function traenen(f, o = {}) {
  const q = f.netze.find((x) => x.name.startsWith('tusche') && x.morphTargetDictionary?.traene !== undefined); if (!q) return { zeit() {} };
  const g = q.geometry, a = g.attributes, ix = g.index, nM = q.morphTargetDictionary.traene, M = g.morphAttributes.position, dT = M[nM], n = a.position.count, da = (i) => Math.hypot(dT.getX(i), dT.getY(i), dT.getZ(i)) > 1e-6;
  const par = [...Array(n).keys()], find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, rest = [], T = []; for (let i = 0; i < ix.count; i += 3) { const t = [0, 1, 2].map((k) => ix.getX(i + k)); if (t.some(da)) { T.push(t); par[find(t[0])] = find(t[1]); par[find(t[2])] = find(t[1]); } else rest.push(...t); }
  g.setIndex(rest); const L = {}; for (const i of new Set(T.flat())) (L[find(i)] ||= []).push(i);
  const P = { p: [], nn: [], d: [], s: [], si: [], sw: [], t: [] }, andere = Object.keys(q.morphTargetDictionary).filter((k) => k !== 'traene'), mo = andere.map(() => []); let nr = 0;
  for (const I of Object.values(L)) {
    const col = new THREE.Color(a.color.getX(I[0]), a.color.getY(I[0]), a.color.getZ(I[0])); if (Math.min(col.r, col.g, col.b) > .9) continue;   // die weissen Lichtstriche malt der Glanz selbst
    const X = I.map((i) => a.position.getX(i)), Y = I.map((i) => a.position.getY(i)), hoch = Math.max(...Y) - Math.min(...Y), br = Math.max(...X) - Math.min(...X), lid = br > hoch; if (!lid && hoch < .02) continue;   // Tropfen am Ende: macht die laufende Spitze
    const mitte = I.filter((i) => !da(i)), rand = I.filter(da), ach = (i) => (lid ? a.position.getX(i) * Math.sign(X[0]) : -a.position.getY(i)), sort = (A) => A.sort((i, j) => ach(i) - ach(j)), quer = (i) => (lid ? dT.getY(i) : dT.getX(i)) > 0; const R = [sort(rand.filter((i) => !quer(i))), sort(mitte), sort(rand.filter(quer))]; if (R.some((r) => r.length < 3 || r.length !== R[1].length)) { console.warn('Traene?', R.map((r) => r.length)); continue; }
    const N = R[1].length, F = 5, w = N * F - F + 1, o0 = P.p.length / 3, spur = lid ? 9 : nr++; const ach0 = ach(R[1][0]), ach1 = ach(R[1][N - 1]);
    R.forEach((r, k) => { for (let j = 0; j < w; j++) { const u = j / F, i0 = Math.min(N - 1, Math.floor(u)), i1 = Math.min(N - 1, i0 + 1), b = u - i0, m = (A, c) => A.getComponent(r[i0], c) * (1 - b) + A.getComponent(r[i1], c) * b; const nz = [0, 1, 2].map((c) => m(a.normal, c)); for (let c = 0; c < 3; c++) { P.p.push(m(a.position, c) - nz[c] * (o.tief ?? .0009)); P.nn.push(nz[c]); P.d.push(m(dT, c)); andere.forEach((x, y) => mo[y].push(m(M[q.morphTargetDictionary[x]], c))); } P.s.push(((ach(r[i0]) * (1 - b) + ach(r[i1]) * b) - ach0) / (ach1 - ach0), k - 1, spur); for (let c = 0; c < 4; c++) { P.si.push(a.skinIndex.getComponent(r[i0], c)); P.sw.push(a.skinWeight.getComponent(r[i0], c)); } } });
    for (let k = 0; k < 2; k++) for (let j = 0; j < w - 1; j++) { const A = o0 + k * w + j, B = A + w; P.t.push(A, B, A + 1, A + 1, B, B + 1); }
  }
  const G = new THREE.BufferGeometry(), F3 = (x) => new THREE.Float32BufferAttribute(x, 3); G.setAttribute('position', F3(P.p)); G.setAttribute('normal', F3(P.nn)); G.setAttribute('breite', F3(P.d)); G.setAttribute('spur', F3(P.s)); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(P.si, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(P.sw, 4)); G.setIndex(P.t); G.morphAttributes.position = mo.map(F3); G.morphTargetsRelative = true;
  const u = { uFeucht: { value: 0 }, uVorn: { value: [0, 0, 0, 0] }, uZeit: { value: 0 }, uHell: { value: o.hell ?? 1 } };
  const mat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }); mat.userData = { art: 'glas', kante: 0 };
  mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec3 breite; attribute vec3 spur; uniform float uVorn[4]; uniform float uFeucht; varying vec3 vS; varying float vV;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vS=spur; float w=0.; if(spur.z>8.){ vV=1.; w=.95*uFeucht; } else { int i=int(spur.z+.5); float v=i==0?uVorn[0]:i==1?uVorn[1]:i==2?uVorn[2]:uVorn[3]; vV=v; float d=v-spur.x; float k=clamp(d/.17,0.,1.); w=d<=0.?0.: (.50+.10*sin(spur.x*17.+spur.z*3.)) + .55*sin(3.14159*pow(k,.55))*step(d,.17); w*=smoothstep(0.,.012,d); }
      transformed += breite*w;`);
    s.fragmentShader = 'uniform float uFeucht; uniform float uZeit; uniform float uHell; varying vec3 vS; varying float vV;\n' + s.fragmentShader.replace('#include <color_fragment>', `
      { float q=vS.y, r=1.-q*q; float gl, al; vec3 c;
        if(vS.z>8.){ gl=.55*smoothstep(.55,.0,abs(q))*(.55+.45*sin(vS.x*9.+1.)); al=.16*smoothstep(0.,.6,r)*uFeucht; gl*=uFeucht; }
        else { float d=vV-vS.x; if(d<=0.) discard; float tr=smoothstep(.17,.03,d);
          float lauf=.5+.5*sin(vS.x*23.-uZeit*3.1+vS.z*2.); al=smoothstep(0.,.45,r)*(.17+.07*tr); gl=smoothstep(.24,.0,abs(q-.38))*(.20+.42*lauf*lauf*(1.-tr)+.30*tr*smoothstep(.02,.07,d)); gl+=.20*smoothstep(.26,.0,abs(q+.74)); }
        c=mix(vec3(.80,.86,.90),vec3(1.,.99,.97),clamp(gl*1.5,0.,1.)); float A=clamp(al+gl*.8,0.,.85); diffuseColor=vec4(c*uHell,A); }`); };
  mat.customProgramCacheKey = () => 'traenen1';
  const m = new THREE.SkinnedMesh(G, mat); m.name = 'traenen'; m.frustumCulled = false; m.renderOrder = 3; m.morphTargetDictionary = Object.fromEntries(andere.map((k, i) => [k, i])); m.morphTargetInfluences = andere.map(() => 0); m.bind(q.skeleton, q.bindMatrix); q.parent.add(m); f.netze.push(m); m.visible = false;
  return { netz: m, zeit(t, t0) { m.visible = t0 !== undefined && t > t0; if (!m.visible) return; const x = t - t0; u.uZeit.value = x; u.uFeucht.value = we(x / .45); u.uVorn.value = [0, 1, 2, 3].map((i) => { const y = (x - .40 - [.0, .22, .10, .30][i]) / [.72, .80, .68, .78][i]; return y <= 0 ? 0 : (.90 + .02 * i) * (1 - Math.pow(1 - cl(y), 1.7)) + .06 * (1 - Math.exp(-Math.max(0, x - 1.4) / 2.5)); }); } };
}
