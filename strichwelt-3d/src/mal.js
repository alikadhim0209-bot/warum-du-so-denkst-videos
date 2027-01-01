// Werkzeuge zum Malen gerenderter Flaechen: Farbverlaufsnetze, weiche Flecken, Naehte, Ledernarbung
// und raeumliche Ebenen (Projektion einer gemalten Ansicht auf eine Flaeche im Auto, bewegte Kamera).
import * as THREE from 'three';
import { rng, lerp, clamp } from './engine.js';

// ---------- Pfade ----------
export function kurve(c, p, zu = true, g = 0.5) {
  // weiche Kurve durch alle Punkte (Catmull-Rom); g = Spannung, 0 = Vieleck
  const n = p.length;
  const at = (i) => (zu ? p[(i + n) % n] : p[Math.min(n - 1, Math.max(0, i))]);
  c.beginPath();
  c.moveTo(...p[0]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      d = at(i + 1),
      e = at(i + 2),
      k = g / 3;
    c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, d[0], d[1]);
  }
  if (zu) c.closePath();
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// ---------- Flaechen ----------
// Farbnetz: wenige Stuetzpunkte [x, y, farbe], dazwischen weicher Verlauf
export function netz(pts, box, n = 56, pot = 2.6) {
  const [x, y, w, h] = box;
  const k = document.createElement('canvas');
  const nx = Math.max(4, Math.round(w > h ? n : (n * w) / h)),
    ny = Math.max(4, Math.round(w > h ? (n * h) / w : n));
  k.width = nx;
  k.height = ny;
  const g = k.getContext('2d'),
    im = g.createImageData(nx, ny);
  const P = pts.map((p) => [p[0], p[1], ...hex(p[2])]);
  const s0 = (w * h) / Math.max(4, pts.length) / 14;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const u = x + ((i + 0.5) / nx) * w,
        v = y + ((j + 0.5) / ny) * h;
      let W = 0,
        r = 0,
        gg = 0,
        b = 0;
      for (const p of P) {
        const q = Math.pow((p[0] - u) ** 2 + (p[1] - v) ** 2 + s0, -pot / 2);
        W += q;
        r += p[2] * q;
        gg += p[3] * q;
        b += p[4] * q;
      }
      const o = (j * nx + i) * 4;
      im.data[o] = r / W;
      im.data[o + 1] = gg / W;
      im.data[o + 2] = b / W;
      im.data[o + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return k;
}
const kasten = (p, r = 4) => {
  const xs = p.map((q) => q[0]),
    ys = p.map((q) => q[1]);
  const x = Math.min(...xs) - r,
    y = Math.min(...ys) - r;
  return [x, y, Math.max(...xs) + r - x, Math.max(...ys) + r - y];
};
// F = { p: Umriss, f: Farbpunkte }; rund = Kurvenspannung, kante/kw = duenner Rand, licht = Innenkante
export function flaeche(c, F, { rund = 0.4, kante, kw = 1, pot, n, weich = 0, deck = 1, plus = 0 } = {}) {
  const b = kasten(F.p, 6);
  c.save();
  c.globalAlpha *= deck;
  if (weich) {
    // weicher Rand: Flaeche auf eigene Leinwand, Maske unscharf
    const z = 1.5,
      r = weich * 2.5,
      B = kasten(F.p, r);
    const k = document.createElement('canvas');
    k.width = Math.ceil(B[2] * z);
    k.height = Math.ceil(B[3] * z);
    const g = k.getContext('2d');
    g.scale(z, z);
    g.translate(-B[0], -B[1]);
    g.save();
    g.filter = `blur(${weich * z}px)`;
    kurve(g, F.p, true, rund);
    g.fill();
    g.restore();
    g.globalCompositeOperation = 'source-in';
    g.imageSmoothingQuality = 'high';
    g.drawImage(netz(F.f, B, n, pot), ...B);
    c.drawImage(k, ...B);
  } else {
    c.save();
    kurve(c, F.p, true, rund);
    c.clip();
    c.imageSmoothingQuality = 'high';
    c.drawImage(netz(F.f, b, n, pot), ...b);
    c.restore();
    if (plus) {
      // Nahtueberdeckung zwischen Nachbarflaechen: Rand in Flaechenfarbe
      kurve(c, F.p, true, rund);
      c.strokeStyle = F.f[Math.floor(F.f.length / 2)][2];
      c.lineWidth = plus;
      c.stroke();
    }
  }
  if (kante) {
    kurve(c, F.p, true, rund);
    c.strokeStyle = kante;
    c.lineWidth = kw;
    c.lineJoin = 'round';
    c.stroke();
  }
  c.restore();
}
export const farbe = (p, col) => ({ p, f: [[p[0][0], p[0][1], col]] });
// weicher Fleck (Licht oder Schatten)
export function fleck(c, p, col, a = 1, bl = 0, rund = 0.5, art) {
  c.save();
  if (art) c.globalCompositeOperation = art;
  c.globalAlpha *= a;
  if (bl) c.filter = `blur(${bl}px)`;
  kurve(c, p, true, rund);
  c.fillStyle = col;
  c.fill();
  c.restore();
}
export function linie(c, p, col, w = 1, { a = 1, bl = 0, strich, rund = 0.6, zu = false, kappe = 'round' } = {}) {
  c.save();
  c.globalAlpha *= a;
  if (bl) c.filter = `blur(${bl}px)`;
  if (strich) c.setLineDash(strich);
  c.lineCap = kappe;
  c.lineJoin = 'round';
  kurve(c, p, zu, rund);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
  c.restore();
}
// Punkte gleichen Abstands auf der Kurve, mit Richtung
export function schritte(p, d, zu = false) {
  const q = [],
    n = p.length;
  const at = (i) => (zu ? p[(i + n) % n] : p[Math.min(n - 1, Math.max(0, i))]);
  const fein = [];
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const a = at(i - 1),
      b = at(i),
      e = at(i + 1),
      f = at(i + 2);
    for (let k = 0; k < 16; k++) {
      const u = k / 16,
        u2 = u * u,
        u3 = u2 * u;
      fein.push(
        [0, 1].map(
          (j) => 0.5 * (2 * b[j] + (e[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * e[j] - f[j]) * u2 + (3 * b[j] - a[j] - 3 * e[j] + f[j]) * u3),
        ),
      );
    }
  }
  fein.push(at(n - 1));
  let rest = 0;
  for (let i = 1; i < fein.length; i++) {
    const a = fein[i - 1],
      b = fein[i],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let s = rest;
    while (s < l) {
      q.push([lerp(a[0], b[0], s / l), lerp(a[1], b[1], s / l), Math.atan2(b[1] - a[1], b[0] - a[0])]);
      s += d;
    }
    rest = s - l;
  }
  return q;
}
// Ziernaht: dunkle Rinne, schraege helle Stiche
export function naht(c, p, { d = 7.4, l = 4.6, w = 2.4, col = '#ff5a86', rinne = '#3a0418', rw = 3.4, dreh = 0.12 } = {}) {
  if (rinne) linie(c, p, rinne, rw, { a: 0.9 });
  c.save();
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.beginPath();
  for (const [x, y, r] of schritte(p, d)) {
    const u = (Math.cos(r + dreh) * l) / 2,
      v = (Math.sin(r + dreh) * l) / 2;
    c.moveTo(x - u, y - v);
    c.lineTo(x + u, y + v);
  }
  c.stroke();
  c.restore();
}
// Ledernarbung: kurze Glanzstriche mit Schattenkante, dicht in der Mitte des Flecks
export function narben(
  c,
  m,
  { n = 200, rx = 60, ry = 30, rot = 0, l = 5, a = 0.5, hell = '#f3e9e6', dunkel = '#3d3236', w = 1.1, sd = 1, dir = 0 } = {},
) {
  const R = rng(sd);
  c.save();
  c.translate(...m);
  c.rotate(rot);
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(R()),
      th = R() * 6.283,
      x = Math.cos(th) * r * rx,
      y = Math.sin(th) * r * ry,
      k = (0.4 + R() * 0.8) * l,
      s = dir + (R() - 0.5) * 1.5,
      al = a * (1 - r * r * 0.8) * (0.4 + 0.6 * R());
    const u = Math.cos(s) * k * 0.5,
      v = Math.sin(s) * k * 0.5;
    for (const [col, dy, q] of [
      [dunkel, 1.1, 0.7],
      [hell, 0, 1],
    ]) {
      c.globalAlpha = al * q;
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.moveTo(x - u, y - v + dy);
      c.quadraticCurveTo(x + v * 0.5, y - u * 0.4 + dy, x + u, y + v + dy);
      c.stroke();
    }
  }
  c.restore();
}

// Pinselgrund: weiche, unregelmaessige Tupfer in leicht wechselnder Farbe, nur auf schon Gemaltem. Klein gemalt und weich
// vergroessert; a = Staerke, dir = Strichrichtung, fein = Zellgroesse in Bildpunkten
export function pinselgrund(c, [x, y, w, h], { a = 0.1, sd = 1, dir = 1.45, fein = 2.4 } = {}) {
  const R = rng(sd),
    k = document.createElement('canvas'),
    toene = ['#ffffff', '#000000', '#ffe2b8', '#1c1230', '#d8ccff', '#241400'];
  k.width = Math.ceil(w / fein);
  k.height = Math.ceil(h / fein);
  const p = k.getContext('2d');
  p.lineCap = 'round';
  for (let i = (k.width * k.height) / 9; i > 0; i--) {
    const u = R() * k.width,
      v = R() * k.height,
      l = 1 + R() * R() * 7,
      s = dir + (R() - 0.5) * 1.1,
      j = Math.floor(R() * toene.length);
    p.strokeStyle = toene[j];
    // dunkle Tupfer wirken auf den meist dunklen Flaechen schwaecher und decken deshalb mehr
    p.globalAlpha = (0.25 + 0.75 * R()) * (j % 2 ? 1 : 0.5);
    p.lineWidth = 0.9 + R() * 2.2;
    p.beginPath();
    p.moveTo(u, v);
    p.quadraticCurveTo(u + Math.cos(s) * l * 0.5 + (R() - 0.5) * 2, v + Math.sin(s) * l * 0.5, u + Math.cos(s) * l, v + Math.sin(s) * l);
    p.stroke();
  }
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = a;
  c.imageSmoothingQuality = 'high';
  c.drawImage(k, x, y, w, h);
  c.restore();
}

// ---------- Raum ----------
export const F0 = 620; // Brennweite in Pixeln (720x1280)
// 3x3-Matrizen als Zahlenfelder, zeilenweise
const mal3 = (a, b) => [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => a[i * 3] * b[j] + a[i * 3 + 1] * b[j + 3] + a[i * 3 + 2] * b[j + 6]));
const mv3 = (a, v) => [0, 1, 2].map((i) => a[i * 3] * v[0] + a[i * 3 + 1] * v[1] + a[i * 3 + 2] * v[2]);
const KA = [F0, 0, 360, 0, F0, 640, 0, 0, 1],
  KI = [1 / F0, 0, -360 / F0, 0, 1 / F0, -640 / F0, 0, 0, 1];
// Kamerapose [Drehvektor, Verschiebung]: Welt -> Kamera (x rechts, y unten, z nach vorn)
export const pose = (k) => {
  const w = Math.hypot(k[0], k[1], k[2]) || 1e-9;
  const e = new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(k[0] / w, k[1] / w, k[2] / w), w).elements;
  return { R: [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]], t: [k[3], k[4], k[5]] };
};
// Abbildung Referenzbild -> gezeigtes Bild fuer eine Ebene 1/z = q0 x + q1 y + q2
export function abbildung(von, nach, q) {
  const RT = [0, 3, 6, 1, 4, 7, 2, 5, 8].map((i) => von.R[i]),
    A = mal3(nach.R, RT),
    d = mv3(A, von.t),
    t = nach.t.map((v, i) => v - d[i]);
  return mal3(
    mal3(
      KA,
      [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => A[i * 3 + j] + t[i] * q[j])),
    ),
    KI,
  );
}
// verzug = kleine Verschiebung der gemalten Ansicht im Referenzbild, ton = Farbabgleich (gezeigte Farbe), beide je Netzpunkt
const VS = `attribute vec2 verzug; attribute vec3 ton; varying vec2 r; varying vec3 tn; uniform mat3 H;
  void main(){ r=position.xy; tn=ton; vec3 p=H*vec3(position.xy+verzug,1.); gl_Position=vec4(p.x/360.-p.z,p.z-p.y/640.,0.,p.z); }`;
// Umkehrung der Farbkorrektur aus engine.js: gemalte Farbe = gezeigte Farbe
const FS = `varying vec2 r; varying vec3 tn; uniform sampler2D map; uniform vec4 box; uniform vec2 gr; uniform vec3 lift, licht; uniform float sat,con,vig,expo,thr,deck;
  void main(){ vec2 u=(r-box.xy)/box.zw; vec4 t=texture2D(map,vec2(u.x,1.-u.y)); float A=t.a; if(A<.003) discard; vec3 d=clamp(t.rgb/A*licht+tn,0.,1.);
    vec2 q=gl_FragCoord.xy/gr-.5; d/=1.-vig*smoothstep(.35,.85,length(q*vec2(.9,1.))); d=min(d,vec3(1.));
    const vec3 L=vec3(.3,.59,.11); float lw=dot(lift,L); float l=(dot(d,L)-.5+.5*con-lw)/(con-lw);
    vec3 s=(d-.5-lift*(1.-l))/con+.5; s=l+(s-l)/sat; s=clamp(s,0.,1.);
    vec3 a=mix(s/12.92,pow((s+.055)/1.055,vec3(2.4)),step(.04045,s));
    a=mix(a,.75-log(max(1.-a,vec3(.02))*4.)/1.6,step(.75,a)); a=min(a/expo,vec3(thr)); gl_FragColor=vec4(a,A*deck); }`;

// Gitterwert an einem Punkt (linear zwischen den Knoten, aussen gehalten)
const gitterwert = (G, n, x, y) => {
  if (!G) return Array(n).fill(0);
  const u = clamp((x - G.x) / G.dx, 0, G.nx - 1.001),
    v = clamp((y - G.y) / G.dy, 0, G.ny - 1.001),
    i = Math.floor(u),
    j = Math.floor(v),
    k = (a, b, q) => G.w[((j + b) * G.nx + i + a) * n + q];
  return Array.from({ length: n }, (_, q) => lerp(lerp(k(0, 0, q), k(1, 0, q), u - i), lerp(k(0, 1, q), k(1, 1, q), u - i), v - j));
};
// Rechteck einer Lage; mit Abgleich als feines Netz, sonst zwei Dreiecke
function netzflaeche([x, y, w, h], A) {
  const nx = A ? Math.max(1, Math.ceil(w / 14)) : 1,
    ny = A ? Math.max(1, Math.ceil(h / 14)) : 1,
    P = [],
    V = [],
    F = [],
    I = [];
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const p = [x + (w * i) / nx, y + (h * j) / ny];
      P.push(...p, 0);
      V.push(...gitterwert(A?.verzug, 2, ...p));
      F.push(...gitterwert(A?.ton, 3, ...p));
      const k = j * (nx + 1) + i;
      if (i < nx && j < ny) I.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  geo.setAttribute('verzug', new THREE.Float32BufferAttribute(V, 2));
  geo.setAttribute('ton', new THREE.Float32BufferAttribute(F, 3));
  geo.setIndex(I);
  return geo;
}

export class Raum {
  // bahn: Kameraposen je Bild (30 je Sekunde); nach: kleine Nachstellungen je Lage { name: [[bild, a, b, c, d, e, f], ...] }
  // abgleich: { name: { verzug: Gitter, ton: Gitter } } mit Gitter = { x, y, dx, dy, nx, ny, w: Werte je Knoten }
  constructor(bahn, look, nach = {}, gr = [1080, 1920], abgleich = {}) {
    this.g = new THREE.Group();
    this.bahn = bahn;
    this.look = look;
    this.nach = nach;
    this.abgleich = abgleich;
    this.lagen = {};
    this.V = pose(bahn[0]);
    this.u = {
      gr: { value: new THREE.Vector2(...gr) },
      lift: { value: new THREE.Vector3() },
      sat: { value: 1 },
      con: { value: 1 },
      vig: { value: 0 },
      expo: { value: 1 },
      thr: { value: 1.6 },
    };
  }
  // e = { ref, q } Ebene im Referenzbild (null: Karte, wird mit stelle() gesetzt); box [x, y, w, h] im Referenzbild; malen(c, t)
  // lebt: Bild wird zu jeder Zeit neu gemalt; schub(t): eigene Bewegung [dx, dy] im Referenzbild; stell: Name der Nachstellung
  lage(name, e, box, ro, malen, { S = 2, lebt = false, schub, stell = name, netz = stell, pinsel = 0 } = {}) {
    const [x, y, w, h] = box;
    const k = document.createElement('canvas');
    k.width = Math.round(w * S);
    k.height = Math.round(h * S);
    const c = k.getContext('2d', { willReadFrequently: lebt });
    const male = (t) => {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, k.width, k.height);
      c.setTransform(S, 0, 0, S, -x * S, -y * S);
      malen(c, t);
      if (pinsel) pinselgrund(c, box, { a: pinsel, sd: ro * 10 });
    };
    if (!lebt) male(0);
    const tex = new THREE.CanvasTexture(k);
    tex.premultiplyAlpha = true;
    tex.colorSpace = THREE.NoColorSpace;
    tex.anisotropy = 8;
    const geo = netzflaeche(box, this.abgleich[netz]);
    const m = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        vertexShader: VS,
        fragmentShader: FS,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          ...this.u,
          map: { value: tex },
          box: { value: new THREE.Vector4(...box) },
          H: { value: new THREE.Matrix3() },
          deck: { value: 1 },
          licht: { value: new THREE.Vector3(1, 1, 1) },
        },
      }),
    );
    m.userData.kind = 'noink';
    m.frustumCulled = false;
    m.renderOrder = ro;
    this.g.add(m);
    this.lagen[name] = { m, e, tex, male, lebt, schub, stell, gr: [w, h] };
    return m;
  }
  // frei bewegte Karte (Handy, Geldschein): gemalt auf w x h, gestellt ueber vier Bildpunkte
  karte(name, w, h, ro, malen, o = {}) {
    return this.lage(name, null, [0, 0, w, h], ro, malen, o);
  }
  // Ecken: links oben, rechts oben, rechts unten, links unten (Bildpunkte)
  stelle(name, e) {
    const { m, gr } = this.lagen[name],
      [w, h] = gr;
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = e;
    const dx1 = x1 - x2,
      dx2 = x3 - x2,
      dy1 = y1 - y2,
      dy2 = y3 - y2,
      sx = x0 - x1 + x2 - x3,
      sy = y0 - y1 + y2 - y3,
      D = dx1 * dy2 - dx2 * dy1,
      g = (sx * dy2 - dx2 * sy) / D,
      k = (dx1 * sy - sx * dy1) / D;
    const H = [(x1 - x0 + g * x1) / w, (x3 - x0 + k * x3) / h, x0, (y1 - y0 + g * y1) / w, (y3 - y0 + k * y3) / h, y0, g / w, k / h, 1];
    m.material.uniforms.H.value.set(...H);
  }
  deck(name, a) {
    const { m } = this.lagen[name];
    m.visible = a > 0.004;
    m.material.uniforms.deck.value = a;
  }
  // Kamera zur Zeit t setzen (zwischen den Bildern linear)
  zeit(t) {
    const n = this.bahn.length - 1,
      f = clamp(t * 30, 0, n),
      i = Math.min(n - 1, Math.floor(f + 1e-6)),
      k = clamp(f - i);
    this.V = pose(this.bahn[i].map((v, j) => lerp(v, this.bahn[i + 1][j], k)));
    for (const l of Object.values(this.lagen)) {
      if (l.lebt) {
        l.male(t);
        l.tex.needsUpdate = true;
      }
      if (!l.e) continue;
      let H = abbildung(pose(this.bahn[l.e.ref]), this.V, l.e.q);
      const N = this.nach[l.stell];
      if (N) {
        let j = 0;
        while (j < N.length - 2 && N[j + 1][0] <= f) j++;
        const u = clamp((f - N[j][0]) / (N[j + 1][0] - N[j][0]));
        H = mal3(H, [...N[j].slice(1).map((v, q) => lerp(v, N[j + 1][q + 1], u)), 0, 0, 1]);
      }
      if (l.schub) {
        const [dx, dy] = l.schub(t);
        H = mal3(H, [1, 0, dx, 0, 1, dy, 0, 0, 1]);
      }
      l.H = H;
      l.m.material.uniforms.H.value.set(...H);
    }
    const L = this.look;
    for (const key of ['sat', 'con', 'vig', 'expo', 'thr']) if (L[key] !== undefined) this.u[key].value = L[key];
    if (L.lift) this.u.lift.value.set(...L.lift);
  }
  // Bildpunkt einer Lage (Referenzbild) zur gesetzten Zeit
  punkt(name, x, y) {
    const [vx, vy] = gitterwert(this.abgleich[this.lagen[name].stell]?.verzug, 2, x, y),
      p = mv3(this.lagen[name].H, [x + vx, y + vy, 1]);
    return [p[0] / p[2], p[1] / p[2]];
  }
}
