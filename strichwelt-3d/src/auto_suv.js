// Autos fuer die Unfallszene: weisser Gelaendewagen, blauer Wagen und Fernverkehr.
// Alle Flaechen sind 3D-Netze mit gezeichneten Tafeln in fertigen Bildfarben; das Material rechnet die Farbkorrektur
// der Engine zurueck, damit genau diese Farben im Bild landen. Vorne = +x, hoch = +y, rechts = +z, Boden y = 0, Meter.
import * as THREE from 'three';
import { SCHEIBEN } from './suv_scheiben.js';

const TAU = Math.PI * 2;
const klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, t) => a + (b - a) * t,
  weich = (a, b, x) => {
    const t = klemm((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
// stueckweise lineare Kurve [[x,y],...]
const kurve = (K, x) => {
  if (x <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return mix(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
  return K[K.length - 1][1];
};

// ---------- Farbe: gewuenschte Bildfarbe -> Szenenwert ----------
export const GRAD = {
  sat: { value: 1.14 },
  con: { value: 1.07 },
  lift: { value: new THREE.Vector3(0, 0.004, 0.03) },
  vig: { value: 0.22 },
  bild: { value: new THREE.Vector2(720, 1280) },
};
export function setGrad(look = {}) {
  for (const k of ['sat', 'con', 'vig']) if (look[k] != null) GRAD[k].value = look[k];
  if (look.lift) GRAD.lift.value.set(...look.lift);
}
export const RUECK = `uniform float sat,con,vig; uniform vec3 lift; uniform vec2 bild;
vec3 rueck(vec3 d){ vec3 w=vec3(.3,.59,.11); vec2 q=gl_FragCoord.xy/bild-.5; d=min(d/(1.-vig*smoothstep(.35,.85,length(q*vec2(.9,1.)))),vec3(.995));
  float L=dot(w,lift), l=(dot(w,d)-.5+.5*con-L)/(con-L); vec3 x=(d-.5-lift*(1.-l))/con+.5; x=clamp(mix(vec3(l),x,1./sat),0.,1.);
  x=mix(x/12.92,pow((x+.055)/1.055,vec3(2.4)),step(.04045,x)); return min(mix(x,.75-log(max(1.-x,.001)/.25)/1.6,step(.75,x)),vec3(1.52)); }`;
const VS = `varying vec2 u; varying vec3 lp; uniform mat4 zumAuto; void main(){ u=uv; vec4 w=modelMatrix*vec4(position,1.); lp=(zumAuto*w).xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = `uniform sampler2D map; uniform vec4 dunst,ton; uniform vec4 dunstH; uniform float cut,leucht,glas,voll,staerke,dunstZ,hell,bleich,weichheit,blech; varying vec2 u; varying vec3 lp; ${RUECK}
void main(){ vec4 c=texture2D(map,u); if(c.a<cut) discard; if(glas<.5&&weichheit>0.){ vec4 k=texture2D(map,u,weichheit); c.rgb=k.rgb/max(k.a,.02); } vec3 d=mix(c.rgb,ton.rgb,ton.a);
  float n=dunst.a*mix(dunstH.z,1.,max(voll,1.-smoothstep(dunstH.x,dunstH.y,lp.y))); n*=mix(1.,mix(mix(1.,dunstZ,.5),dunstZ,smoothstep(.45,.75,lp.y)),1.-smoothstep(-.55,.35,lp.z))*mix(dunstH.w,1.,smoothstep(.25,.8,lp.y)); d=mix(d,mix(max(d,dunst.rgb),dunst.rgb*(1.-.06*voll*smoothstep(.72,.86,dunst.r)),voll*.7),n*mix(blech,1.,voll)); if(glas<.5) d=mix(d,vec3(1.),bleich*(1.-voll)*smoothstep(.72,.9,dot(d,vec3(.3,.59,.11)))); d=min(d*hell,vec3(1.)); gl_FragColor=vec4(rueck(d)*leucht,glas>.5?c.a*staerke:1.); }`;
const LEER = new THREE.Vector4(0, 0, 0, 0);
function malMat(U, map, o = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: FS,
    uniforms: {
      map: { value: map },
      cut: { value: o.cut ?? (o.glas ? 0.004 : 0.5) },
      leucht: { value: o.leucht ?? 1 },
      glas: { value: o.glas ? 1 : 0 },
      voll: { value: o.voll ? 1 : 0 }, // Raeder und Unterboden stehen ganz im Dunst
      staerke: { value: 1 },

      ...GRAD,
      ...U,
    },
    side: o.side ?? THREE.DoubleSide,
    transparent: !!o.glas,
    depthWrite: !o.glas,
    polygonOffset: !!o.vor,
    polygonOffsetFactor: -(o.vor ?? 0),
    polygonOffsetUnits: -(o.vor ?? 0) * 4,
  });
}
// eigenes ID-Material: loescht Tuschelinien, die Kanten sind gezeichnet
const KEINELINIE = new THREE.ShaderMaterial({
  side: THREE.DoubleSide,
  vertexShader: `varying float z; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `varying float z; void main(){ gl_FragColor=vec4(0.,0.,-1.,z); }`,
});
const idAusschnitt = (map) =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { map: { value: map } },
    vertexShader: `varying vec2 u; varying float z; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform sampler2D map; varying vec2 u; varying float z; void main(){ if(texture2D(map,u).a<.5) discard; gl_FragColor=vec4(0.,0.,-1.,z); }`,
  });

// ---------- Zeichnen in Metern ----------
export class Stift {
  constructor(c, ppm) {
    this.c = c;
    this.ppm = ppm;
  }
  weg(p, rund, zu) {
    const c = this.c;
    c.beginPath();
    if (!rund) p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    else {
      const n = p.length,
        g = (i) => (zu ? p[(i + n) % n] : p[klemm(i, 0, n - 1)]);
      c.moveTo(p[0][0], p[0][1]);
      for (let i = 0; i < (zu ? n : n - 1); i++) {
        const a = g(i - 1),
          b = g(i),
          d = g(i + 1),
          e = g(i + 2),
          k = 1 / 6;
        c.bezierCurveTo(b[0] + (d[0] - a[0]) * k, b[1] + (d[1] - a[1]) * k, d[0] - (e[0] - b[0]) * k, d[1] - (e[1] - b[1]) * k, d[0], d[1]);
      }
    }
    if (zu) c.closePath();
  }
  fl(col, p, rund = false) {
    this.c.fillStyle = col;
    this.weg(p, rund, true);
    this.c.fill();
    return this;
  }
  li(col, w, p, rund = true) {
    const c = this.c;
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    this.weg(p, rund, false);
    c.stroke();
    return this;
  }
  re(col, x0, y0, x1, y1) {
    this.c.fillStyle = col;
    this.c.fillRect(x0, y0, x1 - x0, y1 - y0);
    return this;
  }
  el(col, x, y, rx, ry = rx, rot = 0) {
    this.c.fillStyle = col;
    this.c.beginPath();
    this.c.ellipse(x, y, rx, ry, rot, 0, TAU);
    this.c.fill();
    return this;
  }
  ring(col, w, x, y, rx, ry = rx, a = 0, b = TAU) {
    this.c.strokeStyle = col;
    this.c.lineWidth = w;
    this.c.lineCap = 'butt';
    this.c.beginPath();
    this.c.ellipse(x, y, rx, ry, 0, a, b);
    this.c.stroke();
    return this;
  }
  gr(x0, y0, x1, y1, ...s) {
    const g = this.c.createLinearGradient(x0, y0, x1, y1);
    s.forEach(([o, k]) => g.addColorStop(o, k));
    return g;
  }
  // weicher Fleck, col als 'r,g,b'
  fleck(rgb, a, x, y, rx, ry = rx, rot = 0) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(rx, ry);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(0.5, `rgba(${rgb},${a * 0.6})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
    return this;
  }
  unscharf(m, fn) {
    this.c.save();
    this.c.filter = `blur(${m * this.ppm}px)`;
    fn(this);
    this.c.restore();
    return this;
  }
  innen(p, rund, fn) {
    this.c.save();
    this.weg(p, rund, true);
    this.c.clip();
    fn(this);
    this.c.restore();
    return this;
  }
  loch(p, rund = true) {
    this.c.save();
    this.c.globalCompositeOperation = 'destination-out';
    this.fl('#000', p, rund);
    this.c.restore();
    return this;
  }
  // beide Seiten: fn(stift, vorzeichen)
  beide(fn) {
    for (const s of [1, -1]) {
      this.c.save();
      this.c.scale(s, 1);
      fn(this, s);
      this.c.restore();
    }
    return this;
  }
}
function tafel([x0, x1, y0, y1], ppm, fn) {
  const c = document.createElement('canvas');
  c.width = Math.round((x1 - x0) * ppm);
  c.height = Math.round((y1 - y0) * ppm);
  const g = c.getContext('2d');
  g.setTransform(ppm, 0, 0, -ppm, -x0 * ppm, y1 * ppm);
  fn(new Stift(g, ppm));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}
// abgemessene Scheibenzeichnung (suv_scheiben.js); gemalt wird nur auf dem Glas, die Rahmenlinien duerfen darueber hinaus
function maleScheibe(s, L, randlos = false) {
  const glas = [
      [-1.004, -0.045],
      [-1.004, 1.01],
      [1.004, 1.01],
      [1.004, -0.045],
    ],
    farbe = (f) => (typeof f === 'string' ? f : s.gr(...f));
  for (const [art, f, p, a, b, c] of L) {
    const mal = () => {
      if (art === 'f') s.fl(farbe(f), p, !!a);
      else if (art === 'l') s.li(farbe(f), c, p, !!a);
      else s.fleck(f, a, ...p[0], b, c);
    };
    const weich = () => (art !== 'm' && b ? s.unscharf(b, mal) : mal());
    if (art === 'l' || randlos) weich();
    else s.innen(glas, false, weich);
  }
}
// Armaturen und Pult im aufgewirbelten Staub: dieselben Flaechen heller
SCHEIBEN.Bl = SCHEIBEN.Bv.slice(0, 3).map(([art, , p, ...o]) => [art, '#7f84ae', p, ...o]);
const EIN = {};
const farbTafel = (col) =>
  (EIN[col] ??= tafel([0, 0.04, 0, 0.04], 100, (s) => {
    s.re(col, 0, 0, 0.04, 0.04);
  }));

// ---------- Netze ----------
// Gitter: ort(i/nu, j/nv) -> [x,y,z,u,v]
function gitter(nu, nv, ort) {
  const P = [],
    T = [],
    I = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const q = ort(i / nu, j / nv);
      P.push(q[0], q[1], q[2]);
      T.push(q[3], q[4]);
      if (i < nu && j < nv) {
        const a = j * (nu + 1) + i;
        I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2));
  g.setIndex(I);
  return g;
}
const uvIn = ([x0, x1, y0, y1], x, y) => [(x - x0) / (x1 - x0), (y - y0) / (y1 - y0)];

// ---------- Wagen aus Umrissmassen und gezeichneten Tafeln ----------
function bau(D) {
  const G = new THREE.Group();
  const U = {
    dunst: { value: LEER.clone() },
    dunstH: { value: new THREE.Vector4(0.35, 1.05, 0.1, 1) },
    ton: { value: LEER.clone() },
    dunstZ: { value: 1 },
    hell: { value: 1 },
    bleich: { value: 0 },
    weichheit: { value: 0 },
    blech: { value: 1 },
    zumAuto: { value: new THREE.Matrix4() },
  };
  const teil = (geo, map, o = {}) => {
    const m = new THREE.Mesh(geo, malMat(U, map, o));
    m.castShadow = m.receiveShadow = false;
    m.frustumCulled = false;
    if (o.glas || o.leucht) m.userData.kind = 'noink';
    else {
      m.userData.kind = 'figure';
      m.userData.idm = o.ausschnitt ? idAusschnitt(map) : KEINELINIE;
    }
    m.renderOrder = o.ro ?? 0.3; // nach Strasse (0) und Schatten (0.2)
    m.onBeforeRender = (r) => {
      r.getDrawingBufferSize(GRAD.bild.value);
      U.zumAuto.value.copy(G.matrixWorld).invert();
      m.material.uniformsNeedUpdate = true;
    };
    (o.in ?? G).add(m);
    return m;
  };
  // Tafeln je Zustand (z.B. heil/kaputt, Tageslicht), erst bei Bedarf gezeichnet
  const wechsel = [];
  const mitZustand = (geo, feld, ppm, fn, o = {}) => {
    const T = {};
    const hol = (z) => (T[z] ??= tafel(feld, ppm, (s) => fn(s, z)));
    const m = teil(geo, hol(D.zustaende[0]), o);
    wechsel.push((z) => {
      const t = hol(z);
      m.material.uniforms.map.value = t;
      if (o.ausschnitt) m.userData.idm.uniforms.map.value = t;
    });
    return m;
  };
  const q = D.ppm ?? 1;
  // Grundriss der Nase: Bogenlaenge s -> (x,z)
  const PL = D.plan,
    SL = [0];
  for (let i = 1; i < PL.length; i++) SL.push(SL[i - 1] + Math.hypot(PL[i][0] - PL[i - 1][0], PL[i][1] - PL[i - 1][1]));
  const sMax = SL[SL.length - 1],
    KZ = SL.map((s, i) => [s, PL[i][0]]),
    KX = SL.map((s, i) => [s, PL[i][1]]);
  const xEnde = PL[PL.length - 1][1],
    zEnde = PL[PL.length - 1][0];
  const { WB, WT, B1, T1 } = D;
  // linke Ecke darf breiter ausladen als die rechte (D.ecke)
  const planZ = (s) => Math.sign(s) * kurve(KZ, Math.abs(s)) - (s < 0 ? (D.ecke ?? 0) * weich(0.75, 1.05, -s) : 0);
  const yo = (s) => kurve(D.oben, Math.abs(s));
  // Front
  {
    const F = [-sMax, sMax, D.unten - 0.02, 1.16];
    const geo = (dx) =>
      gitter(72, 10, (u, v) => {
        const s = mix(-sMax, sMax, u),
          y = mix(D.unten, yo(s), v),
          a = Math.abs(s),
          r = D.nase ? D.nase(y) : 0;
        return [kurve(KX, a) + dx + r * klemm(1.6 - a, 0, 1), y, planZ(s), ...uvIn(F, s, y)];
      });
    mitZustand(geo(0), F, 760 * q, D.front, { ausschnitt: true });
    if (D.licht) teil(geo(0.006), tafel(F, 400 * q, D.licht), { leucht: 1.2, cut: 0.5, vor: 2 });
    if (D.schein) teil(geo(0.03), tafel(F, 160 * q, D.schein), { glas: true, vor: 3, ro: 4 });
  }
  // Haube zwischen Nasenkante und Scheibenfuss
  {
    const F = [-1.02, 1.02, WB[0] - 0.1, D.plan[0][1] + 0.05];
    mitZustand(
      gitter(40, 16, (u, v) => {
        const a = mix(-1, 1, u),
          s = a * sMax,
          b = Math.abs(a),
          vx = kurve(KX, b * sMax),
          vz = planZ(s),
          vy = yo(s);
        const hx = WB[0] + D.bauch[0] * (1 - a * a),
          hy = WB[1] + D.bauch[1] * (1 - a * a),
          hz = a * WB[2];
        const x = mix(vx, hx, v),
          z = mix(vz, hz, v),
          y = mix(vy, hy, v) + D.wolbe * (1 - a ** 4) * Math.sin(Math.PI * Math.pow(v, 0.7));
        return [x, y, z, ...uvIn(F, z, x)];
      }),
      F,
      420 * q,
      D.haube,
    );
  }
  // Seiten
  const hinten = D.heck[D.heck.length - 1][0];
  const SF = [D.hinten, xEnde + 0.02, 0.18, 1.5];
  const gurt = (x) => {
    if (x > WB[0]) {
      const t = (x - WB[0]) / (xEnde - WB[0]);
      return [mix(WB[1], yo(sMax), t), mix(WB[2], zEnde, t)];
    }
    const t = (WB[0] - x) / (WB[0] - B1[0]);
    return [mix(WB[1], B1[1], t), mix(WB[2], B1[2], Math.min(t, 1.1))];
  };
  const seiteGeo = (vz) =>
    gitter(60, 14, (u, v) => {
      const x = mix(D.hinten, xEnde, u),
        [yt, zt] = gurt(x),
        y = mix(D.schweller, yt, v),
        k = weich(yt - 0.16, yt, y),
        e = Math.max(0, D.hinten + 0.3 - x) / 0.3;
      const z = mix(zEnde - 0.03 * weich(0.5, 0.28, y), zt, k * k) - e * e * 0.12;
      return [x, y, vz * z, ...uvIn(SF, x, y)];
    });
  for (const vz of [1, -1]) mitZustand(seiteGeo(vz), SF, 460 * q, (s, z) => D.seite(s, z, vz), { ausschnitt: true });
  // Radkasten und Unterboden
  const kasten = (x0, x1, y0, y1, z0, z1, col) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return teil(g, farbTafel(col), { voll: true });
  };
  const zi = zEnde - 0.19;
  kasten(D.unterboden ?? D.hinten + 0.12, WB[0] - 0.05, D.schweller - 0.02, Math.min(WB[1], B1[1]) - 0.06, -zi, zi, '#0b0d15');
  kasten(WB[0] - 0.1, xEnde + 0.1, D.schweller - 0.02, yo(sMax) - 0.14, -zi, zi, '#0b0d15');
  const kr = D.radkasten ?? 0.13;
  for (const vz of [1, -1])
    for (const w of [D.radV, D.radH]) {
      const g = new THREE.CylinderGeometry(w[2] + kr, w[2] + kr, 0.17, 26, 1, true, 0, Math.PI);
      g.rotateX(Math.PI / 2);
      g.rotateZ(Math.PI / 2);
      g.translate(w[0], w[1], vz * (zEnde - 0.1));
      teil(g, farbTafel(D.radkastenFarbe ?? '#06070c'), { voll: true });
    }
  // Raeder
  const wheels = [];
  const RF = [-1, 1, -1, 1];
  const radT = tafel(RF, 200 * q, D.rad);
  const lauf = tafel([0, 1, 0, 1], 64, (s) => {
    s.re(s.gr(0, 0, 0, 1, [0, D.reifen[0]], [0.5, D.reifen[1]], [1, D.reifen[0]]), 0, 0, 1, 1);
  });
  for (const w of [D.radV, D.radH])
    for (const vz of [1, -1]) {
      const g = new THREE.Group();
      g.position.set(w[0], w[1], vz * w[3]);
      g.scale.x = w[4] ?? 1;
      const zyl = new THREE.CylinderGeometry(w[2], w[2], 0.26, 34, 1, true).rotateX(Math.PI / 2);
      zyl.translate(0, 0, vz * -0.13);
      teil(zyl, lauf, { in: g, voll: true });
      const sch = new THREE.CircleGeometry(w[2], 40);
      if (vz < 0) (sch.rotateY(Math.PI), sch.scale(1, 1, 1));
      teil(sch, radT, { in: g, voll: true });
      const innen = new THREE.CircleGeometry(w[2] * 0.985, 30);
      innen.translate(0, 0, vz * -0.25);
      teil(innen, farbTafel('#0a0c14'), { in: g, voll: true });
      G.add(g);
      g.userData.wheel = vz;
      wheels.push(g);
    }
  // Dach
  const dachEnde = T1;
  const wOben = (a) => [WT[0] + D.bauch[2] * (1 - a * a), WT[1] + D.bauch[3] * (1 - a * a), a * WT[2]];
  {
    const F = [-0.85, 0.85, T1[0] - 0.05, WT[0] + 0.25];
    mitZustand(
      gitter(48, 12, (u, v) => {
        const a = mix(-1, 1, u),
          o = wOben(a),
          x = mix(o[0], dachEnde[0], v),
          y = mix(WT[1], T1[1], v) + kurve(D.dachbogen, v) * (1 - Math.abs(a) ** (D.dachkante ?? 5)),
          z = a * mix(WT[2], T1[2], v);
        return [x, y, z, ...uvIn(F, z, x)];
      }),
      F,
      300 * q,
      D.dach,
    );
  }
  // Seitenfenster: aussen deckend gemalt, innen mit durchsichtigen Scheiben
  const KF = [-0.02, 1.02, -0.02, 1.02];
  const kabGeo = (vz, dz) =>
    gitter(16, 6, (u, v) => {
      const p = mix(KF[0], KF[1], u),
        r = mix(KF[2], KF[3], v);
      const b = WB.map((w, i) => mix(w, B1[i], p)),
        t = WT.map((w, i) => mix(w, T1[i], p));
      return [mix(b[0], t[0], r), mix(b[1], t[1], r), vz * (mix(b[2], t[2], r) + 0.02 * Math.sin(Math.PI * r) + dz), ...uvIn(KF, p, r)];
    });
  for (const vz of [1, -1]) {
    // Umlaufsinn: +z zeigt nach aussen, wenn x mit u faellt
    mitZustand(kabGeo(vz, 0), KF, 1000 * q, (s, z) => D.kab(s, z, vz), { side: vz > 0 ? THREE.BackSide : THREE.FrontSide });
    if (D.kabInnen)
      mitZustand(kabGeo(vz, -0.015), KF, 900 * q, (s, z) => D.kabInnen(s, z, vz), {
        side: vz > 0 ? THREE.FrontSide : THREE.BackSide,
        glas: true,
        ro: 3,
      });
  }
  // Windschutzscheibe mit Rahmen, Schlieren und Wischern
  const VF = [-1.1, 1.1, -0.1, 1.1];
  const scheibe = (a, b) => {
    const h = 1 - klemm(a * a, 0, 1.2);
    return [
      mix(WB[0], WT[0], b) + mix(D.bauch[0], D.bauch[2], b) * h,
      mix(WB[1], WT[1], b) + mix(D.bauch[1], D.bauch[3], b) * h,
      a * mix(WB[2], WT[2], b),
    ];
  };
  const scheibenNetz = () =>
    gitter(30, 8, (u, v) => {
      const a = mix(VF[0], VF[1], u),
        b = mix(VF[2], VF[3], v),
        p = scheibe(a, b);
      return [p[0] + 0.006, p[1] + 0.004, p[2], ...uvIn(VF, a, b)];
    });
  if (D.scheibe) mitZustand(scheibenNetz(), VF, 620 * q, D.scheibe, { glas: true, ro: 6 });
  // gemalte Lagen vor und hinter dem Kopf: [Name, Namen der Zeichnungen, Reihenfolge, Anfangsstaerke]
  const lagen = {};
  for (const [name, bilder, ro, k = 1] of D.lagen ?? []) {
    const m = teil(
      scheibenNetz(),
      tafel(VF, 800 * q, (s) => bilder.forEach((n) => maleScheibe(s, SCHEIBEN[n]))),
      { glas: true, ro },
    );
    m.material.uniforms.dunst = { value: LEER.clone() };
    m.material.uniforms.staerke.value = k;
    m.visible = k > 0.01;
    lagen[name] = m;
  }
  // helle Spiegelung auf der Scheibe, Staerke steuerbar (userData.spiegelung)
  let spiegelung = null;
  if (D.spiegelung) {
    spiegelung = teil(
      gitter(16, 6, (u, v) => {
        const a = mix(-0.985, 0.985, u),
          b = mix(0.03, 0.96, v),
          p = scheibe(a, b);
        return [p[0] + 0.012, p[1] + 0.008, p[2], ...uvIn(VF, a, b)];
      }),
      tafel(VF, 90, D.spiegelung),
      { glas: true, ro: 7 },
    );
    spiegelung.visible = false;
  }
  // Heck: Profil (x,y) mal halbe Breite
  {
    const HF = [-1.02, 1.02, 0.18, 1.98],
      H = D.heck;
    mitZustand(
      gitter(16, (H.length - 1) * 3, (u, v) => {
        const k = v * (H.length - 1),
          i = Math.min(H.length - 2, Math.floor(k)),
          f = k - i,
          a = mix(-1, 1, u),
          x = mix(H[i][0], H[i + 1][0], f),
          y = mix(H[i][1], H[i + 1][1], f),
          w = mix(H[i][2], H[i + 1][2], f);
        return [x + 0.07 * a * a, y, a * w, ...uvIn(HF, a * w, y)];
      }),
      HF,
      360 * q,
      D.rueck,
    );
  }
  // Tuerverkleidung innen, sonst saehe man durch die Scheibe die Aussenhaut
  if (D.tuer)
    for (const vz of [1, -1])
      teil(
        gitter(8, 1, (u, v) => {
          const x = mix(B1[0], WB[0] + 0.03, u),
            [y, z] = gurt(x);
          return [x, mix(D.tuerAb ?? 1.02, y + 0.012 + 0.05 * weich(0.75, 1, u), v), vz * (z - 0.012), u, v];
        }),
        farbTafel(D.tuer),
        { side: D.tuerAb ? THREE.DoubleSide : vz > 0 ? THREE.FrontSide : THREE.BackSide },
      );
  // Innenraum
  if (D.innen) D.innen({ G, teil, mitZustand, kasten, scheibe });
  // Spiegel
  if (D.spiegel) {
    const [mx, my, mz, hx, hy, hz] = D.spiegel;
    for (const vz of [1, -1]) {
      const g = new THREE.SphereGeometry(1, 26, 18);
      const P = g.attributes.position,
        T = g.attributes.uv;
      for (let i = 0; i < P.count; i++) {
        const f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
        const x = P.getX(i),
          y = P.getY(i),
          z = P.getZ(i);
        T.setXY(i, 0.5 + 0.5 * f(z, 0.55), 0.5 + 0.5 * f(y, 0.55));
        P.setXYZ(i, f(x, 0.6) * hx, f(y, 0.55) * hy, f(z, 0.55) * hz);
      }
      g.translate(mx, my, vz * mz);
      mitZustand(g, [-1, 1, -1, 1], 90, (s, z) => D.spiegelBild(s, z, vz));
      const [fr, fl] = D.spiegelFuss ?? [0.045, 0.12],
        f = D.spiegelFuss ? new THREE.CapsuleGeometry(fr, fl, 4, 10) : new THREE.ConeGeometry(fr, fl, 7);
      f.rotateX((-vz * Math.PI) / 2).translate(mx + 0.03, my - hy * 0.45, vz * (mz - hz - 0.02));
      teil(f, farbTafel(D.spiegelFussFarbe ?? '#0c0e1a'));
    }
  }
  // Dachreling
  if (D.reling) {
    for (const vz of [1, -1]) {
      const K = new THREE.CatmullRomCurve3(D.reling.map((p) => new THREE.Vector3(p[0], p[1], vz * p[2])));
      teil(new THREE.TubeGeometry(K, 40, D.relingR ?? 0.017, 7), farbTafel(D.relingFarbe?.[0] ?? '#0a0c22'));
      for (const f of D.relingFuss ?? []) {
        const g = new THREE.CapsuleGeometry(f[3] / 2, Math.max(0.001, f[4] - f[3]), 4, 10).scale(1, 1, 0.8);
        g.translate(f[0], f[1], vz * f[2]);
        teil(g, farbTafel(D.relingFarbe?.[1] ?? '#0b0b1a'));
      }
    }
  }
  if (D.finne) {
    const g = new THREE.ConeGeometry(0.05, 0.07, 8);
    g.scale(1.6, 1, 0.5).translate(...D.finne);
    teil(g, farbTafel('#2b3f7c'));
  }
  // Schatten am Boden (dunkelblau, multipliziert die Strasse)
  let schatten = null;
  if (D.schatten) {
    const F = D.schattenFeld ?? [-3.6, 4.4, -3.6, 1.6];
    const umriss = (K, mehr = []) =>
        tafel(F, 110, (s) => {
          s.unscharf(0.012, () => [K, ...mehr].forEach((k, i) => s.fl('#fff', k, !i)));
          for (const L of D.schattenLoch ?? []) s.loch(L, false);
        }),
      t = umriss(D.schatten),
      t2 = D.schatten2 ? umriss(D.schatten2, D.schattenMehr) : t;
    const m = new THREE.Mesh(
      gitter(1, 1, (u, v) => {
        const x = mix(F[0], F[1], u),
          z = mix(F[2], F[3], v);
        return [x, 0, z, u, v];
      }),
      new THREE.ShaderMaterial({
        uniforms: {
          map: { value: t },
          map2: { value: t2 },
          wahl: { value: 0 },
          zug: { value: D.schattenZug ?? 0.7 },
          f: { value: new THREE.Vector3(0.03, 0.072, 0.2) },
          k: { value: D.schattenK ?? 1 },
        },
        vertexShader: `uniform float zug; varying vec2 u; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; vec4 q=projectionMatrix*vec4(p.xyz*(1.-zug/max(-p.z,1.)),1.); gl_Position.z=q.z/q.w*gl_Position.w; }`,
        fragmentShader: `uniform sampler2D map,map2; uniform vec3 f; uniform float k,wahl; varying vec2 u; void main(){ float a=mix(texture2D(map,u).a,texture2D(map2,u).a,wahl)*k; if(a<.004) discard; gl_FragColor=vec4(mix(vec3(1.),f,a),1.); }`,
        side: THREE.DoubleSide,
        transparent: false,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.SrcColorFactor,
      }),
    );
    m.userData.kind = 'noink';
    m.renderOrder = 0.2;
    m.frustumCulled = false;
    G.add(m);
    schatten = m;
  }
  const ud = G.userData;
  ud.D = D;
  ud.U = U;
  ud.wheels = wheels;
  ud.seat = new THREE.Vector3(...D.sitz);
  ud.T = { r: D.radV[2], mod: 2, L: PL[0][1] - D.hinten };
  ud.paint = malMat(U, farbTafel(D.farbe));
  ud.top = Math.max(WT[1], T1[1]);
  ud.schatten = schatten;
  ud.zustand = (z) => {
    if (ud.z === z) return;
    ud.z = z;
    wechsel.forEach((f) => f(z));
  };
  // Dunst: Farbe, Staerke, Hoehe von/bis, Anteil darueber, Anteil auf der fernen Seite, Anteil am Boden, Anteil auf Blech gegenueber den Raedern
  ud.dunst = (col, a, von = 0.35, bis = 1.05, oben = 0.1, fern = 1, unten = 1, blech = 1) => {
    U.dunstZ.value = fern;
    U.blech.value = blech;
    const k = new THREE.Color(col);
    U.dunst.value.set(...k.toArray().map((v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)), a);
    U.dunstH.value.set(von, bis, oben, unten);
  };
  ud.spiegelung = (k) => {
    if (!spiegelung) return;
    spiegelung.visible = k > 0.01;
    spiegelung.material.uniforms.staerke.value = k;
  };
  // Gegenlicht: helle Flaechen laufen nach Weiss aus, feine Striche verschwimmen (weichheit = Stufen der Tafelunschaerfe)
  ud.hell = (k, bleich = 0, weichheit = 0) => {
    U.hell.value = k;
    U.bleich.value = bleich;
    U.weichheit.value = weichheit;
  };
  // Staerke einer gemalten Scheibenlage
  ud.lage = (name, k) => {
    const m = lagen[name];
    if (!m) return;
    m.visible = k > 0.01;
    m.material.uniforms.staerke.value = k;
  };
  ud.damage = () => ud.zustand(D.kaputt ?? D.zustaende[0]);
  return G;
}

// Wagen mit eigener Form je Zustand (D.form): die Varianten entstehen bei Bedarf, sichtbar ist immer nur eine
function bauFormen(D) {
  const G = new THREE.Group(),
    ud = G.userData,
    F = {},
    letzte = {};
  let an = null;
  for (const n of ['dunst', 'hell'])
    ud[n] = (...a) => {
      letzte[n] = a;
      an.userData[n](...a);
    };
  ud.lage = (...a) => an.userData.lage(...a);
  ud.zustand = (z) => {
    if (ud.z === z) return;
    if (an) an.visible = false;
    ud.z = z;
    if (!F[z]) G.add((F[z] = bau({ ...D, ...D.form[z], zustaende: [z] })));
    an = F[z];
    an.visible = true;
    for (const n of ['D', 'U', 'wheels', 'seat', 'T', 'paint', 'top', 'schatten']) ud[n] = an.userData[n];
    for (const n in letzte) an.userData[n](...letzte[n]);
  };
  ud.damage = () => ud.zustand(D.kaputt);
  ud.zustand(D.zustaende[0]);
  return G;
}

// ---------- Lage im Bild ----------
// Lage = [Gier, Neigung, Rollen, X, Y, Z, ln(f/1000)] relativ zu einer Kamera, die nach -z blickt; Bild 720x1280
const dreh = ([y, p, l]) => {
  const cy = Math.cos(y),
    sy = Math.sin(y),
    cp = Math.cos(p),
    sp = Math.sin(p),
    cl = Math.cos(l),
    sl = Math.sin(l);
  const A = [cy, 0, sy, sp * sy, cp, -sp * cy, -cp * sy, sp, cp * cy];
  return [
    cl * A[0] - sl * A[3],
    cl * A[1] - sl * A[4],
    cl * A[2] - sl * A[5],
    sl * A[0] + cl * A[3],
    sl * A[1] + cl * A[4],
    sl * A[2] + cl * A[5],
    A[6],
    A[7],
    A[8],
  ];
};
// stetige Bahn aus Stuetzstellen [Zeit, ...Lage]
export function bahn(K, t) {
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1][0]) i++;
  const a = K[i],
    b = K[i + 1],
    u = klemm((t - a[0]) / (b[0] - a[0]));
  return a.slice(1).map((v, j) => mix(v, b[j + 1], u));
}
// Stellt den Wagen so, dass er im Bild genau die gemessene Lage hat, auch wenn die Kamera einen anderen Bildwinkel hat:
// die Tiefe wird dafuer laengs der Blickachse gestaucht (Teleobjektiv je Wagen), danach um das Auge auf die Strasse gestreckt.
// weite: feste Entfernung statt Bodenkontakt (ferne Wagen, deren Strasse im Nachbau anders liegt)
export function stelle(car, cam, lage, weite = 0) {
  cam.updateMatrixWorld();
  const R = dreh(lage),
    z = (640 / Math.tan((cam.fov * Math.PI) / 360) / Math.exp(lage[6]) / 1000) * 1,
    M = new THREE.Matrix4()
      .set(R[0], R[1], R[2], lage[3], R[3], R[4], R[5], lage[4], R[6] * z, R[7] * z, R[8] * z, lage[5] * z, 0, 0, 0, 1)
      .premultiply(cam.matrixWorld);
  const o = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld),
    D = car.userData.D;
  let tief = 1e9;
  for (const w of [D.radV, D.radH]) for (const v of [1, -1]) tief = Math.min(tief, new THREE.Vector3(w[0], 0, v * w[3]).applyMatrix4(M).y);
  const k = weite ? weite / Math.abs(lage[5] * z) : klemm((o.y - 0.015) / Math.max(0.05, o.y - tief), 0.2, 5);
  M.premultiply(new THREE.Matrix4().makeTranslation(-o.x, -o.y, -o.z))
    .premultiply(new THREE.Matrix4().makeScale(k, k, k))
    .premultiply(new THREE.Matrix4().makeTranslation(o.x, o.y, o.z));
  car.matrixAutoUpdate = false;
  car.matrix.copy(M);
  car.updateMatrixWorld(true);
  car.userData.auge = new THREE.Vector3(
    -(R[0] * lage[3] + R[3] * lage[4] + R[6] * lage[5]),
    -(R[1] * lage[3] + R[4] * lage[4] + R[7] * lage[5]),
    -(R[2] * lage[3] + R[5] * lage[4] + R[8] * lage[5]),
  );
  // Mittelpunkt fuer andere (Rauch, Schaerfe)
  car.position.setFromMatrixPosition(car.matrix);
}
// Punkt in Wagenkoordinaten -> Welt, dazu der Massstab des Wagens (fuer Rauch und Dampf)
export function amWagen(car, x, y, z) {
  const p = new THREE.Vector3(x, y, z).applyMatrix4(car.matrix),
    e = car.matrix.elements;
  return [p.x, p.y, p.z, Math.hypot(e[4], e[5], e[6])];
}
// Lage eines fernen Wagens aus seinem Kasten im Bild [xl, xr, yo, yu], breit = sichtbare Breite in Metern.
// Gier > 0: Heckansicht, Gier < 0: kommt entgegen
export function lageAusKasten(cam, [xl, xr, , yu], gier = 1.8, neigung = 0.05, breit = 2.15) {
  const f = 640 / Math.tan((cam.fov * Math.PI) / 360),
    Z = (f * breit) / (xr - xl),
    R = dreh([gier, neigung, 0]),
    l = 1.45 * Math.sign(gier);
  return [gier, neigung, 0, (((xl + xr) / 2 - 360) / f) * Z + l * R[0], ((640 - yu) / f) * Z + l * R[3], -Z + l * R[6], Math.log(f / 1000)];
}
// Glasschleier: heller, halb durchsichtiger Kreis vor einem Kopf (Spiegelung der Scheibe)
export function schleier(car, [x, y, z], r, rgb, a) {
  const u = car.userData;
  u.schleier ??= (() => {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(1, 40),
      malMat(
        u.U,
        tafel([-1, 1, -1, 1], 64, (s) => s.unscharf(0.03, () => s.el('#fff', 0, 0, 0.94))),
        { glas: true },
      ),
    );
    m.userData.kind = 'noink';
    m.renderOrder = 5;
    m.material.uniforms.ton = { value: new THREE.Vector4() };
    car.add(m);
    return m;
  })();
  const m = u.schleier,
    b = u.auge ?? new THREE.Vector3(9, y, z),
    d = new THREE.Vector3(b.x - x, b.y - y, b.z - z).normalize();
  m.visible = a > 0;
  m.position.set(x, y, z).addScaledVector(d, 0.05);
  m.rotation.set(0, Math.atan2(d.x, d.z), 0);
  m.scale.setScalar(r);
  m.material.uniforms.ton.value.set(...rgb.map((v) => v / 255), 1);
  m.material.uniforms.staerke.value = a;
}
// Setzt nur den Kopf einer Figur in den Wagen: Mitte (x,y,z) in Wagenkoordinaten, Radius r in Metern; der Koerper bleibt hinter den Armaturen verborgen
export function kopf(fig, car, [x, y, z], r, PX, o = {}) {
  const W = fig.cv.width,
    H = fig.cv.height,
    zeile = o.zeile ?? 550,
    radius = o.radius ?? 178,
    unten = o.unten ?? zeile + radius - 6;
  if (fig.userData?.kopf !== unten) {
    const g = new THREE.PlaneGeometry(W * PX, unten * PX);
    g.translate(0, (zeile - unten / 2) * PX, 0);
    const T = g.attributes.uv;
    for (let i = 0; i < T.count; i++) T.setY(i, 1 - ((1 - T.getY(i)) * unten) / H);
    fig.plane.geometry = g;
    (fig.userData ??= {}).kopf = unten;
  }
  fig.plane.position.set(0, 0, 0);
  if (fig.g.parent !== car) car.add(fig.g);
  fig.g.visible = true;
  fig.g.position.set(x, y, z);
  fig.g.scale.setScalar(r / (radius * PX));
  const a = car.userData.auge;
  fig.g.rotation.set(0, a ? Math.atan2(a.x - x, a.z - z) : Math.PI / 2, 0);
}

// ---------- gemeinsame Zeichenteile ----------
// Radlauf-Umriss um (x,y)
const lauf = (x, y, r, o = 0.47) => [
  [x + r * 1.02, 0.1],
  [x + r * 1.03, y],
  [x + r * 0.98, y + o * 0.55],
  [x + r * 0.72, y + o * 0.86],
  [x + r * 0.3, y + o * 0.99],
  [x - r * 0.2, y + o],
  [x - r * 0.62, y + o * 0.88],
  [x - r * 0.92, y + o * 0.55],
  [x - r * 1.03, y],
  [x - r * 1.02, 0.1],
];
// Rad: dunkle Felge, blaue Lichtsichel links unten, schmale helle Speichenkanten rechts oben
function radBild(o = {}) {
  const glanz = o.glanz ?? '#8fb4f6',
    weiss = o.weiss ?? '#dfeaff',
    r = o.felge ?? 0.65;
  return (s) => {
    s.el('#2b2c34', 0, 0, 1);
    s.ring('#383a43', 0.2, 0, 0, 0.84);
    s.unscharf(0.03, () => s.ring('#4a4c56', 0.05, 0, 0, 0.88, 0.88, 0.5, 2.5));
    s.ring('#1c1d25', 0.035, 0, 0, 0.98);
    s.ring('#14161e', 0.045, 0, 0, r + 0.03);
    s.el('#0a0d18', 0, 0, r);
    // Speichen
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i * TAU) / 5 - 0.2,
        q = (w, d) => [Math.cos(a + w) * d, Math.sin(a + w) * d];
      s.fl(i === 2 ? '#1d2436' : '#232b40', [q(-0.6, 0.15), q(-0.17, r * 0.95), q(0.17, r * 0.95), q(0.6, 0.15)]);
    }
    s.innen(
      [
        [-1, -1],
        [-1, 1],
        [1, 1],
        [1, -1],
      ],
      false,
      () => {
        s.el('rgba(20,26,46,.55)', 0.12, -0.18, 0.4, 0.34);
        // Kante der oberen Speiche
        s.fl(glanz, [
          [0.08, 0.54],
          [0.1, 0.3],
          [0.0, 0.1],
          [-0.03, 0.16],
          [0.03, 0.34],
          [0.02, 0.54],
        ]);
        s.li(
          weiss,
          0.022,
          [
            [0.02, 0.54],
            [0.02, 0.32],
            [-0.05, 0.12],
          ],
          false,
        );
        s.fl('#6f92d8', [
          [0.14, 0.12],
          [0.4, 0.2],
          [0.44, 0.12],
          [0.2, 0.02],
        ]);
        s.li(
          weiss,
          0.02,
          [
            [0.13, 0.13],
            [0.4, 0.22],
          ],
          false,
        );
        s.li(
          '#a9c4f8',
          0.024,
          [
            [-0.34, 0.12],
            [-0.12, 0.02],
          ],
          false,
        );
        s.li(
          '#8fa9dc',
          0.018,
          [
            [0.4, -0.3],
            [0.2, -0.1],
          ],
          false,
        );
      },
    );
    // Sichel: Innenseite des Felgenrands
    s.fl(
      s.gr(-0.62, 0.1, 0.1, -0.6, [0, '#7ba6f0'], [0.5, glanz], [0.85, '#a9c6fb'], [1, weiss]),
      [
        [-0.65, 0.12],
        [-0.55, 0.08],
        [-0.46, -0.12],
        [-0.32, -0.29],
        [-0.13, -0.42],
        [0.08, -0.48],
        [0.2, -0.47],
        [0.22, -0.53],
        [0.12, -0.61],
        [-0.04, -0.65],
        [-0.3, -0.59],
        [-0.51, -0.42],
        [-0.62, -0.18],
      ],
      true,
    );
    s.li(
      '#e9f1ff',
      0.018,
      [
        [-0.53, -0.37],
        [-0.3, -0.57],
        [-0.04, -0.63],
        [0.14, -0.59],
      ],
      true,
    );
    s.el('#2c3448', 0.02, 0, 0.13);
    s.ring('#5d6c92', 0.02, 0.02, 0, 0.12, 0.12, 2, 4.2);
    // im Dunst bleiben Felge und Speichen blass
    if (o.matt) s.el('rgba(160,160,166,.6)', 0, 0, r + 0.06);
  };
}
// Rad des blauen Wagens: zwei helle Speichen oben, blanker Felgenrand unten
function radBlau(s) {
  s.el('#26252d', 0, 0, 1);
  s.ring('#312f37', 0.16, 0, 0, 0.86);
  s.unscharf(0.02, () => s.ring('#77757a', 0.022, 0, 0, 0.975, 0.975, 1.2, 3.0));
  s.ring('#15151d', 0.05, 0, 0, 0.975, 0.975, 3.3, 7.2);
  s.ring('#46464c', 0.02, 0, 0, 0.7);
  s.el('#2c2c33', 0, 0, 0.69);
  s.el('#070a12', 0.03, -0.03, 0.61);
  s.unscharf(0.04, () => {
    s.fl('#16243c', [
      [0.3, 0.05],
      [0.6, 0.1],
      [0.5, 0.35],
      [0.4, 0.3],
    ]);
    s.el('#1d1a24', 0.12, -0.42, 0.3, 0.16);
  });
  s.unscharf(0.008, () => {
    s.fl('#4a4c52', [
      [-0.18, 0.04],
      [-0.58, -0.07],
      [-0.4, -0.12],
      [-0.18, -0.13],
    ]);
    s.fl('#33373d', [
      [0.26, -0.02],
      [0.65, -0.2],
      [0.6, -0.27],
      [0.18, -0.22],
    ]);
    s.fl(s.gr(0, -0.1, 0, -0.48, [0, '#474e53'], [1, '#232832']), [
      [-0.08, -0.1],
      [0.22, -0.1],
      [0.2, -0.46],
      [-0.03, -0.42],
    ]);
    s.el('#474e53', 0.06, -0.05, 0.22, 0.24);
    s.fl(s.gr(-0.2, 0.5, 0, 0.18, [0, '#8fb4e6'], [0.5, '#cfcbf0'], [1, '#aab4ea']), [
      [-0.215, 0.545],
      [-0.14, 0.56],
      [0.01, 0.22],
      [-0.155, 0.15],
      [-0.205, 0.29],
    ]);
    s.fl(s.gr(0.42, 0.42, 0.2, 0.1, [0, '#7f9cec'], [0.6, '#a9b6f2'], [1, '#d5daf6']), [
      [0.44, 0.45],
      [0.43, 0.24],
      [0.27, 0.08],
      [0.12, 0.21],
    ]);
  });
  const hell = (P, b = 0.026) => s.li('#e6effb', b, P, false);
  hell([
    [-0.155, 0.15],
    [-0.205, 0.29],
    [-0.215, 0.545],
    [-0.15, 0.56],
  ]);
  hell([
    [0.12, 0.21],
    [0.44, 0.45],
    [0.425, 0.24],
    [0.27, 0.08],
  ]);
  hell(
    [
      [-0.15, 0.17],
      [0, 0.215],
      [0.12, 0.2],
      [0.2, 0.15],
    ],
    0.04,
  );
  hell([
    [-0.18, 0.05],
    [-0.6, -0.07],
  ]);
  hell(
    [
      [0.28, -0.01],
      [0.52, -0.09],
      [0.66, -0.2],
    ],
    0.03,
  );
  // blanker Felgenrand
  const rand = [
    [-0.655, -0.03],
    [-0.61, -0.27],
    [-0.47, -0.49],
    [-0.26, -0.64],
    [-0.02, -0.695],
    [0.25, -0.65],
    [0.5, -0.47],
    [0.665, -0.21],
    [0.62, -0.25],
    [0.46, -0.45],
    [0.2, -0.55],
    [-0.05, -0.56],
    [-0.21, -0.5],
    [-0.42, -0.3],
    [-0.54, -0.08],
  ];
  s.fl(s.gr(-0.65, 0, 0.66, 0, [0, '#4f8fdc'], [0.2, '#6f97ea'], [0.34, '#b4b8f0'], [0.5, '#e8f2fc'], [0.7, '#cfe0ec'], [1, '#8d9ba8']), rand, true);
  s.li(
    '#dcebfa',
    0.02,
    [
      [-0.64, -0.05],
      [-0.6, -0.27],
      [-0.46, -0.48],
      [-0.25, -0.63],
    ],
    true,
  );
}
// gespiegelter Kratzer-/Strichhaufen, fester Zufall
const zufall = (n) => {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ---------- weisser Gelaendewagen ----------
const SUV_LICHT = [
  [0.663, 0.877],
  [0.667, 1.03],
  [0.72, 1.034],
  [0.86, 1.012],
  [0.99, 1.0],
  [1.07, 0.99],
  [1.13, 1.008],
  [1.17, 1.05],
  [1.185, 1.092],
  [1.207, 1.095],
  [1.212, 1.0],
  [1.18, 0.975],
  [1.13, 0.96],
  [1.06, 0.955],
  [0.9, 0.965],
  [0.78, 0.98],
  [0.717, 0.98],
  [0.712, 0.877],
];
// nach dem Aufprall: schmalerer Winkel, darueber eine breite dunkle Fuge
const SUV_LICHT_B2 = [
  [0.66, 0.877],
  [0.658, 0.99],
  [0.664, 1.014],
  [0.72, 1.014],
  [0.86, 0.996],
  [0.99, 0.984],
  [1.07, 0.976],
  [1.13, 0.99],
  [1.165, 1.03],
  [1.183, 1.08],
  [1.205, 1.085],
  [1.21, 1.0],
  [1.18, 0.972],
  [1.13, 0.957],
  [1.06, 0.95],
  [0.9, 0.96],
  [0.78, 0.974],
  [0.71, 0.972],
  [0.703, 0.96],
  [0.7, 0.877],
];
const SUV_LICHT_B2R = [
  [0.65, 0.877],
  [0.645, 1.02],
  [0.72, 1.026],
  [0.86, 1.01],
  [0.99, 0.998],
  [1.07, 0.99],
  [1.13, 1.008],
  [1.185, 1.08],
  [1.21, 1.0],
  [1.13, 0.955],
  [0.9, 0.965],
  [0.74, 0.98],
  [0.722, 0.965],
  [0.718, 0.877],
];
const lichtB2 = (v) => (v > 0 ? SUV_LICHT_B2 : SUV_LICHT_B2R);
const LICHTFUGE_B2 = [
  [0.662, 1.0],
  [0.662, 1.04],
  [0.76, 1.036],
  [0.85, 1.022],
  [0.95, 1.018],
  [1.03, 1.005],
  [1.09, 0.998],
  [1.14, 1.01],
  [1.17, 1.034],
  [1.19, 1.08],
  [1.15, 1.02],
  [1.08, 0.97],
  [0.9, 0.975],
  [0.72, 1.0],
];
// in der Verfolgung ist der Wagen heil und ueberstrahlt; 'Bk' = dieselbe Form kurz nach dem Aufprall
const imDunst = (z) => z === 'B' || z === 'Bk';
function suvFront(s, z) {
  const heil = imDunst(z),
    D = z === 'D';
  const S = 1.364;
  s.re('#f3f2f6', -S - 0.1, 0.2, S + 0.1, 1.2);
  // Wangen: links warmweiss, rechts und Mitte blaugrau
  s.re(s.gr(0, 0.84, 0, 0.62, [0, '#ececec'], [1, '#e2e1e2']), 0.655, 0.6, S, 0.86);
  s.unscharf(0.02, () => {
    s.fl(
      s.gr(0, 0.84, 0, 0.66, [0, '#a9b6cf'], [0.45, '#7f9cbf'], [1, '#3f658e']),
      [
        [0.86, 0.6],
        [0.8, 0.66],
        [0.76, 0.74],
        [0.7, 0.76],
        [0.62, 0.86],
        [0.5, 0.86],
        [0.5, 0.6],
      ],
      true,
    );
    s.fleck('150,170,205', 0.5, 0.8, 0.72, 0.12, 0.1);
    if (z === 'B2') s.fleck('118,136,172', 0.75, 0.7, 0.765, 0.15, 0.1);
    s.fl(s.gr(0, 0.84, 0, 0.64, [0, D ? '#4a82c8' : '#4a7fc0'], [0.4, D ? '#4377b6' : '#4d749c'], [1, D ? '#46719f' : '#40658f']), [
      [-0.62, 0.86],
      [-1.0, 0.85],
      [-1.1, 0.8],
      [-1.06, 0.62],
      [-0.62, 0.62],
    ]);
  });
  // Lippe unter dem Grill
  s.re(s.gr(0.6, 0, -0.66, 0, [0, '#46729c'], [0.3, '#5d8495'], [0.55, '#6f7f8c'], [0.8, '#4f78a0'], [1, '#436a92']), -0.67, 0.62, 0.665, 0.75);
  // Haubenlippe mit blaugrauen Flecken
  s.re(s.gr(0, 1.08, 0, 0.98, [0, '#f1eff2'], [1, '#d9dbe6']), -0.66, 0.96, 0.66, 1.075);
  if (heil) s.unscharf(0.008, () => s.re('rgba(160,175,210,.6)', -0.6, 0.975, 0.6, 1.0));
  if (z !== 'B2')
    s.li('#55585f', 0.004, [
      [1.0, 1.083],
      [0.72, 1.069],
      [0.3, 1.08],
      [0, 1.083],
      [-0.3, 1.081],
      [-0.69, 1.066],
      [-0.76, 1.052],
      [-0.86, 1.056],
    ]);
  if (z !== 'B2')
    s.li('#2b2c33', 0.005, [
      [-0.2, 1.082],
      [-0.45, 1.078],
      [-0.69, 1.066],
      [-0.76, 1.052],
    ]);
  // Kuehlergrill
  const gr = heil
    ? [
        [0.655, 0.722],
        [0.655, 0.952],
        [0.3, 0.968],
        [0, 0.976],
        [-0.3, 0.972],
        [-0.655, 0.958],
        [-0.655, 0.722],
      ]
    : [
        [0.655, 0.724],
        [0.61, 0.722],
        [0.6, 0.733],
        [-0.63, 0.728],
        [-0.67, 0.72],
        [-0.662, 0.845],
        [-0.62, 0.86],
        [-0.62, 0.998],
        [-0.275, 1.003],
        [-0.285, 0.987],
        [0, 0.991],
        [0.3, 0.983],
        [0.655, 0.965],
      ];
  if (heil) s.re('rgba(222,232,246,.6)', -S, 0.6, S, 0.86); // Dunst hellt Wangen und Lippe auf
  s.fl(
    s.gr(
      0,
      0.73,
      0,
      0.98,
      ...(heil
        ? [
            [0, '#2f3a70'],
            [0.5, '#47537f'],
            [1, '#5f678e'],
          ]
        : [
            [0, '#041741'],
            [0.5, '#01124a'],
            [1, '#020f42'],
          ]),
    ),
    gr,
  );
  s.innen(gr, false, () => {
    // im Staub ist der Grill links grau, nach rechts klarer und dunkler
    if (heil)
      s.re(
        s.gr(0.655, 0, -0.655, 0, [0, 'rgba(128,124,146,.4)'], [0.45, 'rgba(70,72,112,.2)'], [0.78, 'rgba(24,28,76,.5)'], [1, 'rgba(44,46,92,.4)']),
        -1,
        0.7,
        1,
        1,
      );
    s.unscharf(0.02, () => {
      s.re('#3a3550', 0.6, 0.84, 0.66, 1.0);
      s.re('#22264c', -0.63, 0.85, -0.58, 1.0);
    });
    if (!heil)
      s.unscharf(0.008, () => {
        s.fl(
          '#02020c',
          [
            [0.66, 0.975],
            [0.6, 0.95],
            [0.52, 0.945],
            [0.45, 0.962],
            [0.2, 0.972],
            [0.1, 1.0],
            [0.66, 1.0],
          ],
          true,
        );
      });
    s.re('#04040e', -0.67, 0.72, -0.64, 0.86);
    s.re('#02051a', 0.645, 0.72, 0.66, 0.86);
  });
  // Scheinwerfer beidseitig
  s.beide((_, v) => {
    // Blauglas am Kotfluegel
    s.fl(
      s.gr(
        1.24,
        0,
        1.4,
        0,
        ...(heil
          ? [
              [0, '#efeff3'],
              [0.5, '#c6c6cd'],
              [1, '#a9a9b2'],
            ]
          : [
              [0, '#e9ebf6'],
              [0.35, '#b9c2e2'],
              [0.75, '#6f95d8'],
              [1, '#4c79cc'],
            ]),
      ),
      [
        [1.19, 1.095],
        [1.25, 1.088],
        [1.4, 1.05],
        [1.4, 0.95],
        [1.2, 0.98],
      ],
      false,
    );
    s.unscharf(0.012, () =>
      s.fl(
        heil ? '#9d9da6' : '#3f5fb0',
        [
          [1.23, 1.0],
          [1.3, 1.01],
          [1.4, 1.0],
          [1.4, 0.96],
          [1.25, 0.97],
        ],
        true,
      ),
    );
    s.li('#cfe0ff', 0.006, [
      [1.24, 0.995],
      [1.3, 0.998],
      [1.34, 1.003],
    ]);
    // Gehaeuse
    s.fl(
      s.gr(0.7, 0, 1.4, 0, [0, '#33303e'], [0.2, '#232a44'], [0.45, '#2a2f33'], [0.7, '#3a3a34'], [1, '#33312f']),
      [
        [0.66, 0.845],
        [0.66, 1.0],
        [1.06, 0.97],
        [1.2, 0.99],
        [1.4, 0.975],
        [1.4, 0.942],
        [1.28, 0.915],
        [1.2, 0.875],
        [1.16, 0.842],
        [1.1, 0.834],
        [1.0, 0.836],
      ],
      false,
    );
    s.li(heil ? '#8d92a4' : '#08080c', 0.009, [
      [0.655, 0.843],
      [0.9, 0.838],
      [1.05, 0.834],
      [1.13, 0.836],
      [1.165, 0.848],
      [1.2, 0.88],
      [1.26, 0.915],
      [1.36, 0.942],
      [1.4, 0.947],
    ]);
    s.li('#fbfbfb', 0.007, [
      [0.7, 0.834],
      [1.0, 0.828],
      [1.14, 0.829],
      [1.175, 0.842],
      [1.21, 0.872],
      [1.27, 0.906],
      [1.36, 0.933],
    ]);
    // gerippte Einsaetze
    const R = zufall(v > 0 ? 7 : 3);
    s.fl(
      '#0b1238',
      [
        [1.06, 0.93],
        [1.04, 0.95],
        [0.9, 0.95],
        [0.89, 0.9],
        [0.93, 0.87],
        [1.03, 0.86],
        [1.07, 0.89],
      ],
      true,
    );
    s.unscharf(0.003, () => {
      s.fl(
        heil ? '#8b8e9a' : '#a9d3f2',
        [
          [0.985, 0.94],
          [0.972, 0.925],
          [0.975, 0.865],
          [1.0, 0.862],
          [0.995, 0.92],
        ],
        true,
      );
      s.re('#cfe6f7', 0.88, 0.93, 0.93, 0.945);
    });
    const [rx, rh] = z === 'B2' ? [0.95, 0.048] : [0.975, 0.042];
    for (let i = 0; i < (heil ? 0 : 15); i++) {
      const a = R() * TAU,
        b = a + 1.6 + R() * 2;
      s.li(
        ['#d9ecfb', '#9fc0e6', '#f4faff'][i % 3],
        0.0032,
        [
          [rx + Math.cos(a) * 0.085, 0.905 + Math.sin(a) * rh],
          [rx + (R() - 0.5) * 0.09, 0.905 + (R() - 0.5) * 0.06],
          [rx + Math.cos(b) * 0.085, 0.905 + Math.sin(b) * rh],
        ],
        false,
      );
    }
    if (!heil) s.ring('#e4f1ff', 0.004, 0.965, 0.915, 0.028, 0.018);
    s.fl(heil ? '#4a5270' : z === 'B2' ? '#29396e' : '#2a55b8', [
      [0.77, 0.94],
      [0.8, 0.935],
      [0.8, 0.9],
      [0.765, 0.89],
    ]);
    s.li(
      '#b9d2f6',
      0.004,
      [
        [0.742, 0.948],
        [0.8, 0.937],
        [0.815, 0.93],
        [0.82, 0.898],
        [0.78, 0.888],
      ],
      false,
    );
    s.fl(heil ? '#aab2c4' : '#6fa4f4', [
      [0.748, 0.945],
      [0.763, 0.943],
      [0.765, 0.878],
      [0.75, 0.878],
    ]);
    if (D && v < 0) {
      s.fl(s.gr(0, 0.98, 0, 0.84, [0, '#e4e8f2'], [0.4, '#a9b6cf'], [1, '#5d6c92']), [
        [0.72, 0.985],
        [1.06, 0.975],
        [1.12, 0.9],
        [1.08, 0.845],
        [0.73, 0.85],
      ]);
      for (let i = 0; i < 5; i++) s.re(['#3f66c4', '#26407f', '#5b86dc'][i % 3], 0.78 + i * 0.062, 0.855, 0.806 + i * 0.062, 0.945);
    }
    // im Dunst bleibt vom Innenleben der Lampen wenig uebrig
    if (heil)
      s.fl('rgba(222,228,242,.5)', [
        [0.66, 0.845],
        [0.66, 1.0],
        [1.06, 0.97],
        [1.4, 0.975],
        [1.4, 0.942],
        [1.2, 0.875],
        [1.1, 0.834],
      ]);
    // Lichtwinkel (das Leuchten kommt aus der zweiten Lage)
    if (z === 'B2') {
      const fuge = s.gr(0.66, 0, 1.19, 0, [0, '#8e8e92'], [0.12, '#3c3c40'], [0.45, '#4c4c4e'], [0.65, '#a6a6a2'], [0.82, '#777775'], [1, '#9a9a98']);
      s.fl(v > 0 ? fuge : '#dcdce0', LICHTFUGE_B2);
      s.fl('#ffffff', lichtB2(v));
    } else s.fl('#ffffff', SUV_LICHT);
    s.li(heil ? '#c3c6d2' : '#4a4a4e', z === 'B2' ? 0.004 : 0.0085, [
      [0.66, 1.04],
      [0.76, 1.035],
      [0.85, 1.021],
      [0.95, 1.017],
      [1.03, 1.004],
      [1.09, 0.996],
      [1.14, 1.008],
      [1.17, 1.03],
      [1.19, 1.075],
      [1.203, 1.1],
      [1.25, 1.094],
      [1.32, 1.075],
      [1.37, 1.058],
    ]);
    s.li(heil ? '#b9bcc8' : '#1c1c20', 0.004, [
      [0.66, 1.043],
      [0.76, 1.039],
      [0.85, 1.024],
    ]);
  });
  // schwarze Schuerze, daneben das weisse Bein
  const bein = z === 'B2' ? 0.927 : 0.945;
  const sch = [
    [bein, 0.632],
    [0.5, 0.647],
    [0, 0.655],
    [-0.5, 0.648],
    [-0.945, 0.63],
    [-0.945, 0.415],
    [-1.25, 0.415],
    [-1.28, 0.35],
    [-1.3, 0.2],
    [1.3, 0.2],
    [1.28, 0.35],
    [1.25, 0.415],
    [bein, 0.415],
  ];
  s.li(D ? '#c9d9ea' : 'rgba(150,172,196,.55)', 0.005, [
    [0.95, 0.639],
    [0.5, 0.653],
    [0, 0.661],
    [-0.5, 0.654],
    [-0.95, 0.637],
  ]);
  s.fl(
    heil
      ? s.gr(0, 0.65, 0, 0.27, [0, '#04061a'], [0.35, '#0a1224'], [0.75, '#0f1a2a'], [1, '#080c16'])
      : s.gr(0, 0.65, 0, 0.27, [0, '#010515'], [0.35, D ? '#010718' : '#03091a'], [0.75, '#08111d'], [1, '#04070e']),
    sch,
  );
  s.innen(sch, false, () => {
    s.unscharf(0.012, () => {
      s.re(s.gr(0.7, 0, 1.05, 0, [0, 'rgba(40,42,48,0)'], [1, 'rgba(46,48,54,.5)']), 0.7, 0.2, 1.3, 0.65);
      s.fleck('44,48,58', 0.3, 0.75, 0.5, 0.35, 0.2);
    });
    s.unscharf(0.004, () => {
      s.fl(
        '#1c2d55',
        [
          [0.27, 0.6],
          [0.2, 0.626],
          [0.1, 0.638],
          [0, 0.632],
          [-0.03, 0.605],
          [0.03, 0.585],
          [0.13, 0.578],
          [0.23, 0.583],
        ],
        true,
      );
      s.fl(
        '#25344c',
        [
          [0.42, 0.607],
          [0.35, 0.612],
          [0.34, 0.598],
          [0.43, 0.598],
        ],
        true,
      );
      s.fl(
        '#28395a',
        [
          [-0.21, 0.608],
          [-0.3, 0.605],
          [-0.3, 0.592],
          [-0.2, 0.592],
        ],
        true,
      );
      // Kennzeichenband und blauer Lichtreflex
      s.re('#1c262b', -0.9, 0.33, 0.73, 0.392);
      s.re('#0a0f18', -0.9, 0.315, 0.73, 0.33);
    });
    s.fl(
      '#1f5cc0',
      [
        [0.47, 0.353],
        [0.43, 0.38],
        [0.36, 0.393],
        [0.27, 0.397],
        [0.34, 0.37],
        [0.4, 0.356],
      ],
      true,
    );
    s.li('#79a8ee', 0.004, [
      [0.45, 0.355],
      [0.4, 0.358],
      [0.34, 0.372],
      [0.27, 0.397],
      [0.1, 0.402],
      [-0.3, 0.4],
      [-0.6, 0.394],
    ]);
    s.li('#5d6b78', 0.004, [
      [0.73, 0.394],
      [0.3, 0.4],
      [-0.2, 0.402],
    ]);
    s.li('#2a3038', 0.006, [
      [1.2, 0.36],
      [1.12, 0.3],
      [1.0, 0.278],
      [0.5, 0.268],
      [-0.5, 0.268],
      [-1.0, 0.278],
      [-1.12, 0.3],
      [-1.2, 0.36],
    ]);
  });
  if (!heil) maleScheibe(s, D ? SCHEIBEN.FD : SCHEIBEN.FB2, true);
  // gerissene Lippe unter dem Grill
  if (z === 'Bk')
    for (const [b, p] of [
      [
        0.006,
        [
          [0.5, 0.703],
          [0.4, 0.71],
          [0.3, 0.7],
          [0.12, 0.705],
          [0.02, 0.698],
        ],
      ],
      [
        0.007,
        [
          [0.46, 0.684],
          [0.34, 0.69],
          [0.2, 0.681],
          [0.05, 0.686],
          [-0.1, 0.68],
          [-0.3, 0.69],
        ],
      ],
      [
        0.004,
        [
          [0.4, 0.667],
          [0.22, 0.671],
          [0.1, 0.664],
          [-0.15, 0.67],
        ],
      ],
    ])
      s.li('#3b4152', b, p);
  // weisse Beine mit schwarzem Schlitz
  s.beide((_, v) => {
    s.fl(v > 0 ? '#eeeef0' : '#7f9cc0', [
      [(v > 0 ? bein : 0.945) - 0.005, 0.66],
      [(v > 0 ? bein : 0.945) - 0.005, 0.412],
      [heil ? 1.36 : 1.24, 0.412],
      [heil ? 1.4 : 1.26, 0.66],
    ]);
    s.li(
      '#ffffff',
      0.008,
      [
        [(v > 0 ? bein : 0.945) - 0.001, 0.64],
        [(v > 0 ? bein : 0.945) - 0.001, 0.416],
        [v > 0 && z === 'B2' ? 1.17 : 1.23, 0.416],
      ],
      false,
    );
    const sx = v > 0 ? bein - 0.945 : 0;
    s.re('#07070a', 1.06 + sx, 0.432, 1.112 + sx, 0.684);
    s.li(
      '#ffffff',
      0.006,
      [
        [1.054 + sx, 0.43],
        [1.054 + sx, 0.69],
        [1.118 + sx, 0.69],
      ],
      false,
    );
    if (heil) return; // das Rad steht im Dunst vor der Ecke
    const vor = ([x, y]) => [v > 0 && z === 'B2' && y < 0.78 ? x - (y < 0.5 ? 0.06 : 0.035) : x, y];
    // Radlauf schneidet in die Ecke
    const a = [
      [1.272, 0.1],
      [1.27, 0.6],
      [1.275, 0.752],
      [1.32, 0.778],
      [1.34, 0.81],
      [1.42, 0.85],
      [1.42, 0.1],
    ].map(vor);
    s.fl(
      '#0a0a10',
      [
        [1.262, 0.1],
        [1.255, 0.415],
        [1.258, 0.62],
        [1.262, 0.768],
        [1.31, 0.79],
        [1.33, 0.828],
        [1.42, 0.87],
        [1.42, 0.1],
      ].map(vor),
    );
    s.li(
      '#ffffff',
      0.012,
      [
        [1.235, 0.42],
        [1.245, 0.62],
        [1.25, 0.775],
        [1.3, 0.8],
        [1.33, 0.842],
        [1.42, 0.886],
      ].map(vor),
      false,
    );
    s.loch(a, false);
  });
  // Bodenecke rund abschneiden
  s.beide(() =>
    s.loch(
      [
        [1.0, 0.262],
        [1.12, 0.282],
        [1.19, 0.33],
        [1.24, 0.42],
        [1.5, 0.42],
        [1.5, 0.1],
        [1.0, 0.1],
      ],
      false,
    ),
  );
}
// Radlaeufe je Ansicht, in der Seitenebene nachgemessen (vorn, hinten)
const SUV_LAUF = [
  [
    [2.11, 0.1],
    [2.104, 0.416],
    [2.066, 0.592],
    [2.026, 0.739],
    [1.955, 0.79],
    [1.784, 0.862],
    [1.605, 0.89],
    [1.414, 0.845],
    [1.239, 0.7],
    [1.167, 0.474],
    [1.15, 0.1],
  ],
  [
    [-1.02, 0.1],
    [-1.034, 0.556],
    [-1.097, 0.787],
    [-1.252, 0.934],
    [-1.507, 0.995],
    [-1.733, 0.978],
    [-1.928, 0.867],
    [-2.0, 0.598],
    [-2.05, 0.1],
  ],
];
function suvSeite(s, z, vz) {
  const nah = vz > 0,
    dunst = imDunst(z),
    dx = dunst ? 0.1 : z === 'B2' ? 0.07 : 0;
  s.re(s.gr(0, 1.35, 0, 0.45, [0, '#fbfafa'], [0.35, '#f5f4f3'], [0.7, '#f1f0ee'], [1, '#ecebe9']), -3, 0.1, 2.2, 1.6);
  s.re(s.gr(-2.5, 0, -1.6, 0, [0, 'rgba(206,206,214,.4)'], [1, 'rgba(230,230,230,0)']), -3, 0.1, -1.6, 1.6);
  // Schweller, hintere Schuerze
  s.fl(s.gr(0, 0.48, 0, 0.28, [0, '#2c313c'], [0.4, '#2a303c'], [1, '#262f3e']), [
    [-1.3, 0.482],
    [0.03, 0.464],
    [1.4, 0.415],
    [1.4, 0.1],
    [-1.3, 0.1],
  ]);
  s.fl('#2b303b', [
    [-3, 0.645],
    [-2.39, 0.638],
    [-2.2, 0.56],
    [-2.05, 0.565],
    [-1.9, 0.44],
    [-3, 0.44],
  ]);
  s.loch(
    [
      [-3, 0.53],
      [-2.4, 0.53],
      [-2.13, 0.455],
      [-1.9, 0.44],
      [-1.9, 0],
      [-3, 0],
    ],
    false,
  );
  // blauer Schattenstreif unter dem Spiegel
  if (!dunst) {
    s.unscharf(0.006, () =>
      s.fl(
        '#9db8e2',
        [
          [1.0, 1.212],
          [0.83, 1.2],
          [0.71, 1.15],
          [0.66, 1.085],
          [0.685, 1.085],
          [0.75, 1.135],
          [0.87, 1.172],
          [1.0, 1.186],
        ],
        true,
      ),
    );
    s.li('#6a84ae', 0.005, [
      [0.66, 1.09],
      [0.7, 1.145],
      [0.78, 1.188],
      [0.9, 1.21],
    ]);
  }
  // Tuergriffe
  for (const [x, y] of [
    [-1.42, 1.232],
    [-0.24, 1.035],
  ]) {
    s.li(
      dunst ? '#c4c4c8' : '#1c1f28',
      0.02,
      [
        [x - 0.02, y - 0.012],
        [x + 0.06, y - 0.004],
      ],
      false,
    );
    s.li(
      '#ffffff',
      0.018,
      [
        [x - 0.06, y + 0.002],
        [x + 0.045, y + 0.01],
      ],
      false,
    );
  }
  // Ruecklicht
  s.unscharf(0.01, () =>
    s.fl(
      'rgba(206,120,124,.75)',
      [
        [-3, 1.28],
        [-2.34, 1.27],
        [-2.36, 1.0],
        [-3, 0.99],
      ],
      false,
    ),
  );
  // Gummi am Fenster
  if (!dunst)
    s.li(
      '#1d2438',
      0.01,
      [
        [-2.3, 1.39],
        [-0.8, 1.3],
        [0.934, 1.214],
      ],
      false,
    );
  for (const L of SUV_LAUF) {
    const K = L.map(([x, y]) => [x + dx, y]);
    // im Dunst hat der Radlauf keine Kontur
    if (!dunst) s.li('#0c0e16', 0.022, K);
    s.loch(K);
  }
  if (!nah) s.unscharf(0.05, () => s.re('rgba(90,120,175,.45)', -3, 0.1, 2.2, 1.6));
}
function suvHaube(s, z) {
  // Koordinaten: Breite z, Laenge x
  s.re(s.gr(0, 0.85, 0, 2.6, [0, '#f1f0f5'], [0.5, '#f4f3f8'], [1, '#f0eff3']), -1.1, 0.7, 1.1, 2.7);
  s.unscharf(0.05, () => {
    s.fleck('226,226,234', 0.7, 0.1, 1.95, 0.5, 0.3);
    s.fleck('255,255,255', 0.8, -0.5, 1.6, 0.35, 0.5);
    s.fleck('222,222,230', 0.6, 0.55, 1.3, 0.25, 0.35);
    s.fleck('228,229,238', 0.7, -0.75, 1.9, 0.2, 0.5);
  });
  s.beide(() => {
    s.li(imDunst(z) ? '#cfd2de' : '#3a3b42', 0.007, [
      [0.885, 1.85],
      [0.9, 2.05],
      [0.902, 2.2],
      [0.895, 2.32],
    ]);
    s.li(imDunst(z) ? '#e2e4ec' : '#8d909c', 0.006, [
      [0.885, 1.02],
      [0.925, 1.4],
      [0.955, 1.75],
    ]);
    s.li(imDunst(z) ? '#cfd2de' : '#23242b', 0.009, [
      [0.955, 1.75],
      [0.972, 1.95],
    ]);
  });
  if (z === 'B2')
    s.unscharf(0.03, () => {
      s.fl(
        'rgba(214,214,224,.55)',
        [
          [0.5, 2.4],
          [0.2, 1.7],
          [0.05, 1.5],
          [0.12, 1.9],
          [0.32, 2.4],
        ],
        true,
      );
      s.fl(
        'rgba(214,214,226,.5)',
        [
          [-0.1, 1.5],
          [-0.35, 2.0],
          [-0.6, 2.35],
          [-0.7, 2.2],
          [-0.45, 1.7],
        ],
        true,
      );
    });
  if (z === 'D') {
    // gestauchte Kante
    s.li('#c4c6d2', 0.012, [
      [-0.8, 2.36],
      [-0.55, 2.43],
      [-0.2, 2.44],
    ]);
    s.unscharf(0.01, () =>
      s.fl(
        'rgba(180,190,215,.5)',
        [
          [-0.3, 2.5],
          [-0.5, 2.46],
          [-0.66, 2.42],
          [-0.6, 2.5],
        ],
        true,
      ),
    );
  }
}
function suvDach(s) {
  s.re(s.gr(-0.8, 0, 0.8, 0, [0, '#e9e6e6'], [0.3, '#fbf9f7'], [0.75, '#f6f3f0'], [1, '#e4e4ec']), -1, -2.1, 1, 0.4);
  s.unscharf(0.03, () => s.fleck('226,222,222', 0.6, 0, -0.5, 0.6, 0.4));
}
// Seitenfenster von aussen: p laengs (0 vorn), q hoch
function kabAussen(rahmen, pfosten, farben) {
  return (s, z) => {
    const F = farben[z] ?? farben.sonst;
    s.re(rahmen, -0.1, -0.1, 1.1, 1.1);
    s.fl('#0a0d18', [
      [0.02, 0.0],
      [0.03, 0.965],
      [0.93, 0.965],
      [0.985, 0.0],
    ]);
    const P = pfosten,
      G = [
        [0.035, 0.045, 0.045, 0.93, P[0][0] - 0.012, P[0][1] - 0.012],
        [P[0][0] + 0.03, 0.045, P[0][1] + 0.03, 0.93, P[1][0] - 0.012, P[1][1] - 0.012],
        [P[1][0] + 0.03, 0.045, P[1][1] + 0.03, 0.93, 0.955, 0.905],
      ];
    G.forEach((g, i) => {
      const u = [
        [g[0], g[1]],
        [g[2], g[3]],
        [g[5], g[3]],
        [g[4], g[1]],
      ];
      s.fl(s.gr(0, 0.95, 0, 0, ...F[i].map((k, n, a) => [n / (a.length - 1), k])), u);
      s.innen(u, false, () => {
        s.unscharf(0.02, () => {
          s.fl('rgba(255,255,255,.16)', [
            [g[0] + 0.02, -0.1],
            [g[2] + 0.1, 1.1],
            [g[2] + 0.17, 1.1],
            [g[0] + 0.08, -0.1],
          ]);
          s.re('rgba(10,20,60,.28)', g[0] - 0.1, -0.1, g[4] + 0.1, 0.18);
        });
      });
    });
    // weisse Rahmenlinien an den Pfosten
    for (const [a, b] of P)
      s.li(
        '#f4f6fb',
        0.011,
        [
          [a - 0.002, 0.0],
          [b - 0.002, 0.96],
        ],
        false,
      );
    s.li(
      '#f6f7fb',
      0.03,
      [
        [0.0, -0.02],
        [0.012, 1.02],
      ],
      false,
    );
    s.li(
      '#0c1024',
      0.012,
      [
        [0.03, -0.02],
        [0.034, 1.02],
      ],
      false,
    );
    s.li(
      '#f4f4f6',
      0.02,
      [
        [0, 0.99],
        [1, 0.99],
      ],
      false,
    );
  };
}
// Seitenfenster nach Messung: felder [unten vorn, unten hinten, oben vorn, oben hinten], farben je Feld von oben nach unten
function kabFelder(rahmen, felder, farben, o = {}) {
  const { u0 = 0.02, u1 = 0.97, fuge = '#101a38', fb = 0.016, steg = null, sb = 0.012 } = o;
  return (s) => {
    s.re(rahmen, -0.1, -0.1, 1.1, 1.1);
    felder.forEach(([a, b, c, d], i) => {
      const u = [
        [a, u0],
        [c, u1],
        [d, u1],
        [b, u0],
      ];
      s.fl(s.gr(0, u1, 0, u0, ...farben[i].map((k, n, l) => [n / (l.length - 1), k])), u);
      s.li(fuge, fb, [...u, u[0]], false);
    });
    if (steg) {
      for (let i = 1; i < felder.length; i++) {
        const [, b, , d] = felder[i - 1],
          [a, , c] = felder[i];
        s.li(
          steg,
          sb,
          [
            [(a + b) / 2, u0 - 0.02],
            [(c + d) / 2, u1 + 0.02],
          ],
          false,
        );
      }
    }
    if (o.vorn)
      s.li(
        o.vorn,
        0.03,
        [
          [felder[0][0] - 0.03, -0.02],
          [felder[0][2] - 0.03, 1.02],
        ],
        false,
      );
  };
}
// Innenseite der Fensterwand: Verkleidung deckend, Scheiben halb durchsichtig getoent
function kabInnenBild(P, farben) {
  return (s, z, vz) => {
    const F = farben[z] ?? farben.sonst;
    s.re(F.rahmen, -0.1, -0.1, 1.1, 1.1);
    if (F.felder && vz < 0) {
      if (F.saeule) s.fl(F.saeule[0], F.saeule[1]);
      F.felder.forEach(([col, u]) => {
        s.loch(u, false);
        s.fl(Array.isArray(col) ? s.gr(0, 1, 0, 0, ...col.map((c, i, a) => [i / (a.length - 1), c])) : col, u);
      });
      for (const [col, b, u] of F.linien) s.li(col, b, u, false);
      return;
    }
    const G = [
      [0.05, 0.06, P[0][0] - 0.03, P[0][1] - 0.03],
      [P[0][0] + 0.045, P[0][1] + 0.045, P[1][0] - 0.02, P[1][1] - 0.02],
      [P[1][0] + 0.03, P[1][1] + 0.03, 0.95, 0.9],
    ];
    G.forEach((g, i) => {
      const u = [
        [g[0], 0.05],
        [g[1], 0.93],
        [g[3], 0.93],
        [g[2], 0.05],
      ];
      s.loch(u, false);
      s.fl(F.glas[i], u);
      s.innen(u, false, () => F.extra && F.extra(s, i, g));
      s.li(F.linie, 0.009, [...u, u[0]], false);
    });
    if (F.tuer) s.fl(F.rahmenTief ?? F.rahmen, F.tuer);
    s.li(
      '#1a1d3a',
      0.016,
      [
        [0.0, 0.03],
        [1, 0.03],
      ],
      false,
    );
  };
}
const suvRueck = (s) => {
  s.re('#f1f0f1', -1.1, 0.1, 1.1, 2);
  s.fl('#141c4e', [
    [-0.68, 1.8],
    [0.68, 1.8],
    [0.8, 1.42],
    [-0.8, 1.42],
  ]);
  s.re('#0e121c', -1.1, 0.1, 1.1, 0.62);
  s.beide(() => {
    s.re('#2a1015', 0.72, 1.0, 1.1, 1.33);
    s.re('#c02432', 0.76, 1.04, 1.1, 1.29);
  });
  s.re('#e9eef6', -0.26, 0.8, 0.26, 0.94);
  s.li(
    '#6b6f7c',
    0.006,
    [
      [-0.95, 0.72],
      [0.95, 0.72],
    ],
    false,
  );
};
const spiegelFarben = (o) => (s, z, vz) => {
  const f = (o[z] ?? o)[vz > 0 ? 'nah' : 'fern'];
  s.re(s.gr(0, 1, 0, -1, ...f), -1, -1, 1, 1);
  // innen vom Licht ueberstrahlt
  if (o[z]?.innen && vz < 0) {
    s.re(s.gr(1, 0, o[z].bis ?? -0.1, 0, [0, o[z].innen], [0.35, o[z].innen], [1, 'rgba(240,244,252,0)']), -1, -1, 1, 1);
    return;
  }
  s.unscharf(0.05, () =>
    s.li(
      'rgba(255,255,255,.85)',
      0.07,
      [
        [-0.7, 0.72],
        [0.6, 0.78],
      ],
      true,
    ),
  );
  s.li(
    'rgba(20,26,50,.75)',
    0.035,
    [
      [-0.75, -0.62],
      [0, -0.68],
      [0.75, -0.62],
    ],
    true,
  );
};

// Schatten in der Verfolgung: schmales Band neben dem Wagen, dahinter eine helle Ecke am Hinterrad
const SCHATTEN_B = [
    [-1.1, 1.1],
    [-0.82, 1.05],
    [-0.7, 0.89],
    [-0.55, 0.75],
    [0.05, 0.71],
    [0.63, 0.66],
    [1.3, 0.86],
    [1.74, 1.0],
    [2.0, 0.96],
    [2.15, 0.9],
    [2.3, 0.75],
    [2.5, 0.67],
    [2.7, 0.3],
    [2.85, -0.4],
    [2.6, -1.6],
    [0.3, -2.3],
    [-2.4, -2.9],
    [-2.6, 0.2],
    [-2.3, 0.4],
    [-1.5, 0.62],
  ],
  LICHTECKE = [
    [-1.5, 0.62],
    [-1.55, 0.38],
    [-2.3, 0.37],
    [-2.6, 0.7],
  ];
const SUV_FENSTER = [
  [-0.03, 0.249, -0.045, 0.247],
  [0.281, 0.602, 0.323, 0.598],
  [0.634, 0.876, 0.67, 0.863],
];
const SPIEGEL_B = {
  nah: [
    [0, '#ffffff'],
    [0.4, '#f1f3f6'],
    [0.7, '#cdd4dc'],
    [1, '#aab3c0'],
  ],
  fern: [
    [0, '#fbfbfd'],
    [0.35, '#e3e7ee'],
    [0.7, '#c9d0da'],
    [1, '#b0b9c6'],
  ],
};
// Form in der Verfolgung, an den Bildern 60 bis 99 nachgemessen
// Schein um Lampe und Lichtwinkel
const suvSchein =
  (winkel, rechts = 0.7) =>
  (s) =>
    s.beide((_, v) => {
      const k = v > 0 ? 1 : rechts;
      s.unscharf(0.03, () => s.fl(`rgba(255,255,255,${0.45 * k})`, winkel(v)));
      s.unscharf(0.035, () =>
        s.fl(`rgba(236,240,255,${0.34 * k})`, [
          [0.655, 0.86],
          [0.655, 1.03],
          [0.76, 1.03],
          [0.76, 0.86],
        ]),
      );
    });
const SUV_FORM_B = {
  lagen: [
    ['hinten', ['Bh'], 4],
    ['staub', ['Bd'], 4.5, 0],
    ['vorn', ['Bv'], 5.3],
    ['vornhell', ['Bl'], 5.4, 0],
  ],
  WB: [0.964, 1.2, 0.878],
  WT: [0.034, 1.824, 0.742],
  kab: kabFelder(
    '#ffffff',
    [
      [-0.03, 0.262, -0.045, 0.262],
      [0.276, 0.628, 0.284, 0.62],
      [0.642, 0.93, 0.642, 0.88],
    ],
    [
      ['#34548c', '#5a7aa6', '#b4c4dc'],
      ['#3a5e94', '#5579a8', '#a2b8d6'],
      ['#527fac', '#76a2ca', '#b6cfe6'],
    ],
    { u0: 0.05, u1: 0.99, fuge: '#2b3f6e', fb: 0.008, steg: '#ffffff', sb: 0.018 },
  ),
  radV: [1.67, 0.492, 0.422, 0.992],
  radH: [-1.46, 0.479, 0.513, 0.992, 0.95],
  radkasten: 0.02,
  rad: radBild({ glanz: '#9fb0da', weiss: '#d5dcee' }),
  spiegelFussFarbe: '#8f95a6',
  reling: [
    [-0.03, 1.885, 0.665],
    [-0.045, 1.912, 0.665],
    [-0.25, 1.935, 0.665],
    [-0.55, 1.957, 0.665],
    [-1.0, 1.972, 0.665],
    [-1.5, 1.98, 0.665],
    [-1.88, 1.972, 0.665],
  ],
  relingR: 0.012,
  relingFuss: [
    [-0.045, 1.885, 0.66, 0.045, 0.06],
    [-0.86, 1.967, 0.665, 0.04, 0.045],
    [-1.8, 1.962, 0.67, 0.045, 0.05],
  ],
  schatten: [
    ...SCHATTEN_B.slice(0, 7),
    [1.74, 0.98],
    [1.92, 0.96],
    [2.04, 0.86],
    [2.16, 0.7],
    [2.28, 0.5],
    [2.38, 0.2],
    [2.42, -0.4],
    [2.36, -1.6],
    ...SCHATTEN_B.slice(15),
  ],
  schattenLoch: [LICHTECKE],
  bauch: [0.09, 0.004, 0.09, 0.027],
};
const SUV = {
  farbe: '#f4f3f4',
  zustaende: ['B', 'Bk', 'B2', 'D'],
  tuer: '#39457f',
  kaputt: 'B2',
  ppm: 1,
  plan: [
    [0, 2.56],
    [0.3, 2.555],
    [0.65, 2.52],
    [0.8, 2.45],
    [0.88, 2.36],
    [0.93, 2.23],
    [0.96, 2.13],
    [0.985, 1.95],
  ],
  oben: [
    [0, 1.086],
    [0.69, 1.072],
    [1.0, 1.085],
    [1.2, 1.103],
    [1.364, 1.112],
  ],
  unten: 0.262,
  schweller: 0.3,
  hinten: -2.43,
  WB: [0.934, 1.214, 0.873],
  WT: [-0.05, 1.85, 0.722],
  B1: [-2.3, 1.39, 0.905],
  T1: [-1.9, 1.868, 0.73],
  bauch: [0.09, 0.012, 0.09, 0.035],
  wolbe: 0.02,
  ecke: 0.065,
  dachbogen: [
    [0, 0],
    [0.03, 0.045],
    [0.2, 0.1],
    [0.5, 0.132],
    [0.8, 0.138],
    [1, 0.1],
  ],
  // Radmitte, Halbmesser, Abstand zur Mitte, Streckung
  radV: [1.63, 0.385, 0.425, 0.955],
  radH: [-1.555, 0.435, 0.435, 0.96, 1.12],
  unterboden: -1.9,
  reifen: ['#0a0c14', '#14161f'],
  rad: radBild(),
  front: suvFront,
  licht: (s) => s.beide(() => s.fl('#fff', SUV_LICHT)),
  schein: suvSchein(() => SUV_LICHT),
  haube: suvHaube,
  seite: suvSeite,
  dach: suvDach,
  heck: [
    [-1.9, 1.868, 0.73],
    [-2.3, 1.39, 0.905],
    [-2.4, 1.2, 0.93],
    [-2.43, 0.8, 0.95],
    [-2.4, 0.56, 0.93],
  ],
  rueck: suvRueck,
  spiegel: [0.826, 1.296, 1.03, 0.07, 0.066, 0.114],
  spiegelFuss: [0.024, 0.02],
  relingFarbe: ['#1b2342', '#1d2132'],
  spiegelBild: spiegelFarben({
    ...Object.fromEntries(['B', 'Bk'].map((z) => [z, SPIEGEL_B])),
    D: {
      nah: [
        [0, '#dfe6ea'],
        [0.3, '#b4c0c6'],
        [0.7, '#9dabb3'],
        [1, '#6d7d8a'],
      ],
      fern: [
        [0, '#b9c8d4'],
        [0.35, '#8ea3b6'],
        [0.7, '#7890a4'],
        [1, '#55697c'],
      ],
    },
    B2: {
      innen: 'rgba(246,248,252,.95)',
      bis: 0.3,
      nah: [
        [0, '#ccd6de'],
        [0.25, '#8fa2b4'],
        [0.6, '#647d9e'],
        [1, '#4e668c'],
      ],
      fern: [
        [0, '#f8f8fa'],
        [0.17, '#eef1f6'],
        [0.27, '#7fa0c8'],
        [0.36, '#4c72a8'],
        [0.75, '#47699a'],
        [1, '#516a7c'],
      ],
    },
    nah: [
      [0, '#ffffff'],
      [0.4, '#e9eef4'],
      [0.7, '#a9bccb'],
      [1, '#7f97ab'],
    ],
    fern: [
      [0, '#e6eefb'],
      [0.35, '#a9bed8'],
      [0.7, '#7f9ab4'],
      [1, '#6b8299'],
    ],
  }),
  reling: [
    [0.06, 1.9, 0.665],
    [0.045, 1.928, 0.665],
    [-0.2, 1.952, 0.665],
    [-0.55, 1.98, 0.665],
    [-1.0, 1.998, 0.665],
    [-1.5, 2.006, 0.665],
    [-1.88, 1.998, 0.665],
  ],
  relingR: 0.0145,
  relingFuss: [
    [0.045, 1.895, 0.66, 0.052, 0.08],
    [-0.86, 1.99, 0.665, 0.05, 0.06],
    [-1.86, 1.985, 0.67, 0.055, 0.06],
  ],
  dachkante: 12,
  // Scheibe, Dach und Reling je Ansicht am Bild nachgemessen
  form: {
    B: SUV_FORM_B,
    Bk: SUV_FORM_B,
    B2: {
      lagen: [
        ['hinten', ['B2h'], 4],
        ['staub', ['Bd'], 4.5, 0],
        ['vorn', ['B2v'], 8],
      ],
      WB: [0.903, 1.197, 0.897],
      kab: kabFelder(
        '#f5f4f5',
        SUV_FENSTER,
        [
          ['#4a6088', '#566a8a', '#7d89a4'],
          ['#506790', '#66789a', '#8c97b0'],
          ['#6680a4', '#8296b2', '#a4b2c6'],
        ],
        { u0: 0.04, u1: 0.98, fuge: '#1a2850', fb: 0.012, steg: '#ffffff', sb: 0.016 },
      ),
      reifen: ['#05070f', '#0c101b'],
      radV: [1.6, 0.35, 0.43, 0.955, 1.35],
      rad: radBild({ felge: 0.53 }),
      radkastenFarbe: '#1d1f25',
      schatten: SCHATTEN_B,
      schattenLoch: [LICHTECKE],
      WT: [-0.126, 1.852, 0.752],
      T1: [-1.9, 1.862, 0.76],
      dachkante: 16,
      finne: [-1.6, 2.02, 0.08],
      licht: (s) => s.beide((_, v) => s.fl('#fff', lichtB2(v))),
      schein: suvSchein(lichtB2, 1.1),
      bauch: [0.09, -0.004, 0.09, 0.03],
      dachbogen: [
        [0, 0],
        [0.03, 0.045],
        [0.2, 0.1],
        [0.5, 0.137],
        [0.8, 0.15],
        [1, 0.115],
      ],
      reling: [
        [0.03, 1.9, 0.665],
        [0.02, 1.935, 0.665],
        [-0.19, 1.962, 0.665],
        [-0.565, 2.007, 0.665],
        [-0.95, 2.034, 0.665],
        [-1.5, 2.055, 0.665],
        [-2.0, 2.05, 0.665],
      ],
      relingR: 0.0125,
      relingFuss: [
        [-0.02, 1.9, 0.665, 0.06, 0.085],
        [-1.0, 2.0, 0.665, 0.06, 0.06],
        [-1.98, 2.02, 0.665, 0.07, 0.06],
      ],
    },
    D: {
      lagen: [
        ['frueh', ['D0h', 'D0v'], 4],
        ['mitte', ['D1h', 'D1v'], 4.1, 0],
        ['dampf', ['Dd'], 4.2, 0],
        ['spaet', ['D2h', 'D2v'], 4.3, 0],
      ],
      WB: [0.956, 1.201, 0.866],
      kab: kabFelder(
        '#f8f8fa',
        [
          [0.036, 0.344, 0.063, 0.42],
          [0.384, 0.668, 0.462, 0.787],
          [0.722, 0.945, 0.86, 0.985],
        ],
        [
          ['#5a9ceb', '#3b7bd2', '#4d8ad2'],
          ['#4590dc', '#5193e4', '#7ab4f0'],
          ['#6fa8e6', '#86b8ee', '#a9d2fb'],
        ],
        { u0: 0.015, u1: 0.975, fuge: '#10203f', fb: 0.013, steg: '#ffffff', sb: 0.014 },
      ),
      WT: [0.047, 1.831, 0.732],
      relingR: 0.0125,
      reling: [
        [0.06, 1.88, 0.665],
        [0.045, 1.908, 0.665],
        [-0.2, 1.937, 0.665],
        [-0.55, 1.968, 0.665],
        [-1.0, 1.99, 0.665],
        [-1.5, 1.998, 0.665],
        [-1.88, 1.99, 0.665],
      ],
      relingFuss: [
        [0.045, 1.878, 0.66, 0.048, 0.07],
        [-0.86, 1.98, 0.665, 0.045, 0.05],
        [-1.86, 1.975, 0.67, 0.05, 0.05],
      ],
      bauch: [0.09, 0.004, 0.09, 0.035],
      dachbogen: [
        [0, 0],
        [0.03, 0.06],
        [0.2, 0.114],
        [0.5, 0.144],
        [0.8, 0.148],
        [1, 0.115],
      ],
    },
  },
  finne: [-1.6, 1.975, 0],
  sitz: [-0.36, 1.5, -0.5],
  schatten: [
    [-1.75, 0.92],
    [-1.45, 0.78],
    [-1.2, 0.65],
    [-0.6, 0.68],
    [0.26, 0.84],
    [1.5, 0.97],
    [1.9, 0.94],
    [2.2, 0.85],
    [2.55, 0.68],
    [2.8, 0.4],
    [2.91, 0.04],
    [2.93, -0.5],
    [2.88, -1.0],
    [2.8, -1.4],
    [2.45, -1.7],
    [1.35, -1.95],
    [0.27, -2.3],
    [-1.1, -2.68],
    [-2.6, -2.95],
    [-3.0, -1.0],
    [-2.7, 0.2],
  ],
};

// ---------- blauer Wagen (flacher Crossover) ----------
const BLAU_LICHT = [
  [0.628, 0.787],
  [0.622, 0.92],
  [0.64, 0.928],
  [0.95, 0.928],
  [1.12, 0.932],
  [1.2, 0.947],
  [1.25, 0.982],
  [1.29, 0.985],
  [1.29, 0.94],
  [1.23, 0.922],
  [1.16, 0.905],
  [0.9, 0.9],
  [0.69, 0.9],
  [0.68, 0.787],
];
function blauFront(s, z) {
  const S = 1.283;
  s.re(s.gr(0, 1.0, 0, 0.89, [0, '#9ad4f6'], [0.15, '#90caf2'], [0.45, '#6fa9e6'], [1, '#4a7fd2']), -S - 0.1, 0.2, S + 0.1, 1.2);
  // seitlich heller Dunst um die Leuchten
  s.beide(() => s.unscharf(0.03, () => s.fleck('190,200,225', 0.7, 0.85, 0.96, 0.3, 0.05)));
  // Nase unter dem Band
  s.re(
    s.gr(1.1, 0, -1.1, 0, [0, '#5fa6da'], [0.22, '#3f7fce'], [0.42, '#1f5bb9'], [0.55, '#0c3fa4'], [0.7, '#0a3aa2'], [1, '#2a63b8']),
    -S,
    0.63,
    S,
    0.8,
  );
  s.unscharf(0.02, () => {
    s.fl(
      'rgba(80,140,220,.55)',
      [
        [0.6, 0.8],
        [0.1, 0.795],
        [-0.4, 0.8],
        [-0.4, 0.77],
        [0.1, 0.76],
        [0.6, 0.74],
      ],
      true,
    );
    s.fl(
      'rgba(60,120,205,.6)',
      [
        [0.6, 0.64],
        [0, 0.65],
        [-0.7, 0.64],
        [-0.7, 0.665],
        [0, 0.68],
        [0.6, 0.68],
      ],
      true,
    );
  });
  // dunkles Band mit Auge
  const band = [
    [0.62, 0.879],
    [0.3, 0.889],
    [0, 0.892],
    [-0.3, 0.889],
    [-0.62, 0.879],
    [-0.62, 0.79],
    [-0.3, 0.797],
    [0, 0.8],
    [0.3, 0.797],
    [0.62, 0.79],
  ];
  if (z === 'D1') {
    // in schneller Fahrt verwischt: tiefblauer Verlauf statt scharfem Band
    s.unscharf(0.05, () =>
      s.fl('rgba(14,60,170,.85)', [
        [0.55, 0.96],
        [-1.2, 0.98],
        [-1.2, 0.76],
        [0.5, 0.76],
      ]),
    );
    s.unscharf(0.02, () => s.fl('rgba(8,30,110,.55)', band));
  } else {
    s.fl(s.gr(0.62, 0, -0.62, 0, [0, '#1a2566'], [0.12, '#05083f'], [0.5, '#030240'], [0.85, '#08062f'], [1, '#2a3a78']), band);
    s.li('rgba(110,160,235,.8)', 0.005, band.slice(0, 5));
    s.li('rgba(160,190,240,.65)', 0.005, band.slice(5));
    s.ring('#5c58c8', 0.006, 0, 0.849, 0.056, 0.02);
    s.el('#5b63ee', 0, 0.85, 0.022, 0.013);
    s.el('#0a0a4a', 0, 0.85, 0.011, 0.007);
  }
  s.beide((_, v) => {
    // Lampengehaeuse
    s.unscharf(0.012, () => {
      s.fl(
        '#8d92b4',
        [
          [0.6, 0.94],
          [0.6, 0.78],
          [0.72, 0.775],
          [0.74, 0.9],
        ],
        true,
      );
      s.fl(s.gr(0.7, 0, 1.3, 0, [0, '#6f78a4'], [0.35, '#6d7488'], [0.55, '#77787c'], [0.8, '#4d4c4c'], [1, '#6b6a68']), [
        [0.7, 0.9],
        [1.3, 0.93],
        [1.3, 0.79],
        [1.24, 0.772],
        [1.1, 0.772],
        [0.7, 0.785],
      ]);
    });
    s.fl('#1f2a5c', [
      [0.712, 0.875],
      [1.025, 0.87],
      [1.03, 0.803],
      [0.712, 0.803],
    ]);
    s.fl(s.gr(0, 0.87, 0, 0.8, [0, '#5a6488'], [1, '#27346e']), [
      [0.73, 0.868],
      [1.02, 0.864],
      [1.02, 0.81],
      [0.73, 0.81],
    ]);
    s.li(
      '#c9d2ff',
      0.009,
      [
        [0.713, 0.803],
        [1.038, 0.803],
        [1.025, 0.872],
        [0.72, 0.876],
        [0.713, 0.803],
      ],
      false,
    );
    s.li(
      '#a9baff',
      0.014,
      [
        [0.82, 0.808],
        [0.82, 0.858],
      ],
      false,
    );
    s.li(
      '#b9c6ff',
      0.012,
      [
        [0.928, 0.808],
        [0.928, 0.866],
      ],
      false,
    );
    s.fl('#fff', BLAU_LICHT);
    s.li(
      'rgba(120,130,150,.8)',
      0.007,
      [
        [0.64, 0.938],
        [0.95, 0.938],
        [1.12, 0.942],
        [1.2, 0.957],
        [1.25, 0.99],
      ],
      false,
    );
    s.li(
      '#0d2558',
      0.008,
      [
        [1.03, 0.77],
        [1.24, 0.77],
        [1.3, 0.79],
      ],
      false,
    );
    // Eckverkleidung mit Schlitz
    s.fl(s.gr(0, 0.77, 0, 0.3, [0, v > 0 ? '#76bbde' : '#2b5cae'], [0.4, v > 0 ? '#74b2dc' : '#2a59ab'], [1, v > 0 ? '#6a9fdb' : '#27519c']), [
      [0.98, 0.68],
      [1.02, 0.766],
      [1.3, 0.766],
      [1.3, 0.28],
      [0.98, 0.28],
    ]);
    s.li(
      'rgba(190,220,250,.9)',
      0.006,
      [
        [1.02, 0.762],
        [1.22, 0.764],
      ],
      false,
    );
    s.re('#04060e', 1.012, 0.362, 1.085, 0.684);
    s.li(
      '#cfe0ff',
      0.005,
      [
        [1.09, 0.36],
        [1.09, 0.688],
        [1.01, 0.688],
      ],
      false,
    );
    s.li(
      '#a9c4f4',
      0.005,
      [
        [1.005, 0.36],
        [1.085, 0.355],
      ],
      false,
    );
    s.li(
      '#1f4686',
      0.014,
      [
        [1.24, 0.768],
        [1.243, 0.3],
      ],
      false,
    );
  });
  // schwarzer Unterbau, sehr hoch, mit duenner beiger Kante
  const sch = [
    [0.985, 0.642],
    [0.5, 0.645],
    [0, 0.65],
    [-0.5, 0.645],
    [-0.985, 0.642],
    [-1.0, 0.31],
    [-1.3, 0.31],
    [-1.3, 0.1],
    [1.3, 0.1],
    [1.3, 0.31],
    [1.0, 0.31],
  ];
  s.fl('#000003', sch);
  s.unscharf(0.03, () => s.re('rgba(14,18,30,.9)', -0.9, 0.31, 0.9, 0.36));
  s.li('#57544c', 0.006, [
    [1.02, 0.318],
    [0.6, 0.323],
    [0, 0.326],
    [-0.6, 0.322],
    [-0.85, 0.312],
    [-1.0, 0.33],
  ]);
  s.li(
    '#0a0f22',
    0.012,
    [
      [1.3, 0.3],
      [1.0, 0.298],
      [0, 0.305],
      [-1.0, 0.298],
      [-1.3, 0.3],
    ],
    false,
  );
  s.li(
    '#9fc4f4',
    0.008,
    [
      [0.99, 0.35],
      [0.99, 0.645],
    ],
    false,
  );
  s.li(
    '#3f6cb8',
    0.008,
    [
      [-0.99, 0.35],
      [-0.99, 0.645],
    ],
    false,
  );
  s.beide(() =>
    s.loch(
      [
        [0.9, 0.268],
        [1.1, 0.278],
        [1.18, 0.292],
        [1.4, 0.3],
        [1.4, 0.1],
        [0.9, 0.1],
      ],
      false,
    ),
  );
}
function blauSeite(s) {
  s.re(
    s.gr(
      0,
      1.22,
      0,
      0.3,
      [0, '#eafcff'],
      [0.12, '#bfe6fb'],
      [0.24, '#74b0dc'],
      [0.4, '#5697cd'],
      [0.62, '#4f8fc6'],
      [0.85, '#4a84bd'],
      [1, '#3a6aa4'],
    ),
    -3,
    0.1,
    2.2,
    1.6,
  );
  s.unscharf(0.03, () => {
    s.fl(
      'rgba(150,205,240,.7)',
      [
        [1.3, 1.2],
        [2.1, 1.0],
        [2.1, 0.94],
        [1.4, 1.02],
        [1.2, 1.1],
      ],
      true,
    );
    s.fl(
      'rgba(120,185,235,.6)',
      [
        [0.55, 0.6],
        [0.9, 0.62],
        [0.9, 0.57],
        [0.5, 0.55],
      ],
      true,
    );
    s.fl('rgba(150,205,240,.6)', [
      [1.96, 0.95],
      [2.1, 0.95],
      [2.1, 0.3],
      [1.98, 0.3],
    ]);
  });
  // Schattenstreif vom Spiegel
  s.unscharf(0.008, () =>
    s.fl(
      s.gr(0, 1.16, 0, 0.88, [0, '#4f78c4'], [0.35, '#456ab6'], [0.6, '#1f4596'], [1, '#0a3370']),
      [
        [1.02, 1.16],
        [1.14, 1.18],
        [1.24, 1.1],
        [1.27, 0.98],
        [1.32, 0.9],
        [1.22, 0.87],
        [1.14, 0.95],
        [1.1, 1.06],
      ],
      true,
    ),
  );
  s.li('#12264f', 0.008, [
    [1.12, 1.12],
    [1.11, 0.9],
    [1.115, 0.72],
  ]);
  s.li(
    '#0c1830',
    0.022,
    [
      [-2, 0.5],
      [0.5, 0.49],
      [0.98, 0.46],
    ],
    false,
  );
  s.li(
    'rgba(180,215,245,.8)',
    0.008,
    [
      [-2, 0.522],
      [0.98, 0.482],
    ],
    false,
  );
  s.li(
    '#163a6a',
    0.008,
    [
      [0.4, 0.345],
      [1.0, 0.33],
    ],
    false,
  );
  s.fl('#0a1530', [
    [-3, 0.3],
    [2.2, 0.27],
    [2.2, 0.1],
    [-3, 0.1],
  ]);
  s.li(
    '#173a70',
    0.012,
    [
      [1.985, 0.8],
      [1.985, 0.3],
    ],
    false,
  );
  for (const x of [-1.0, 0.18])
    s.li(
      '#12264f',
      0.018,
      [
        [x - 0.06, 1.0],
        [x + 0.06, 1.004],
      ],
      false,
    );
  for (const [x, y] of [
    [1.5, 0.4],
    [-1.5, 0.4],
  ]) {
    const L = lauf(x, y, 0.44, 0.45),
      A = lauf(x, y, 0.5, 0.5);
    s.li('#0c1c3f', 0.012, A);
    s.li('#2f62a4', 0.05, L);
    s.li('#0a0f20', 0.016, L);
    s.loch(L);
  }
  s.fl(s.gr(1.79, 0, 1.98, 0, [0, '#a08f6c'], [0.4, '#6b6252'], [1, '#4d4a48']), [
    [1.79, 0.985],
    [1.86, 1.0],
    [1.92, 0.95],
    [2.1, 0.93],
    [2.1, 0.785],
    [1.95, 0.79],
    [1.9, 0.86],
    [1.85, 0.925],
    [1.795, 0.94],
  ]);
  s.li(
    '#1c1a1c',
    0.009,
    [
      [1.79, 0.985],
      [1.86, 1.002],
      [1.92, 0.952],
    ],
    false,
  );
  s.li(
    '#f4f6fa',
    0.02,
    [
      [1.88, 0.972],
      [1.93, 0.948],
      [2.0, 0.94],
    ],
    false,
  );
  s.fl('#7a1622', [
    [-3, 1.12],
    [-2.2, 1.1],
    [-2.25, 0.88],
    [-3, 0.86],
  ]);
}
function blauHaube(s) {
  s.re(s.gr(0, 1.1, 0, 2.55, [0, '#97d6f4'], [0.5, '#a2dcf7'], [0.8, '#9ad4f6'], [1, '#8cc6f0']), -1.1, 0.9, 1.1, 2.7);
  s.unscharf(0.06, () => {
    s.fleck('176,226,255', 0.8, 0.3, 1.9, 0.6, 0.35);
    s.fleck('130,196,244', 0.6, -0.6, 1.7, 0.35, 0.5);
    s.fleck('200,240,255', 0.7, 0.75, 1.6, 0.18, 0.6);
  });
  s.beide(() => {
    s.li('#e6f7ff', 0.012, [
      [0.9, 1.25],
      [0.925, 1.6],
      [0.94, 1.95],
    ]);
    s.li('#2c4f86', 0.007, [
      [0.86, 1.4],
      [0.885, 1.7],
      [0.9, 1.95],
      [0.87, 2.2],
    ]);
  });
  s.li('#dff2ff', 0.012, [
    [-0.8, 1.24],
    [0, 1.33],
    [0.8, 1.24],
  ]);
}
const BLAU_P = [
  [0.34, 0.38],
  [0.7, 0.76],
];
function blauScheibe(s, z) {
  const seitlich = z === 'D1'; // schraeg von vorn: klares Glas, spaeter violette Spiegelung
  s.innen(
    [
      [-1.0, -0.02],
      [-1.0, 1.0],
      [1.0, 1.0],
      [1.0, -0.02],
    ],
    false,
    () => {
      if (!seitlich)
        s.unscharf(0.03, () => {
          s.re(
            s.gr(
              1,
              0,
              -1,
              0,
              [0, 'rgba(76,80,140,.96)'],
              [0.3, 'rgba(74,80,146,.95)'],
              [0.45, 'rgba(66,76,148,.9)'],
              [0.56, 'rgba(56,68,146,.35)'],
              [0.62, 'rgba(50,64,150,0)'],
              [1, 'rgba(50,64,150,0)'],
            ),
            -1.1,
            -0.1,
            1.1,
            1.1,
          );
          s.fl('rgba(98,108,178,.35)', [
            [0.55, 1.1],
            [0.3, -0.1],
            [0.05, -0.1],
            [0.25, 1.1],
          ]);
          s.fl(
            'rgba(90,110,190,.5)',
            [
              [1.0, 0.45],
              [0.86, 0.42],
              [0.82, 0.0],
              [1.0, 0.0],
            ],
            true,
          );
        });
      if (!seitlich)
        s.unscharf(0.008, () => {
          s.fl(
            'rgba(62,70,150,.55)',
            [
              [0.7, 0.6],
              [0.67, 0.47],
              [0.62, 0.43],
              [0.45, 0.43],
              [0.42, 0.5],
              [0.44, 0.62],
              [0.5, 0.66],
              [0.64, 0.66],
            ],
            true,
          );
          s.fl(
            'rgba(72,80,152,.5)',
            [
              [0.77, 0.36],
              [0.7, 0.44],
              [0.5, 0.42],
              [0.38, 0.3],
              [0.32, 0],
              [0.75, 0],
            ],
            true,
          );
        });
      if (!seitlich)
        s.li(
          'rgba(150,160,215,.8)',
          0.008,
          [
            [0.96, 0.45],
            [0.77, 0.455],
            [0.71, 0.47],
            [0.76, 0.38],
            [0.75, 0.2],
            [0.72, 0.03],
          ],
          true,
        );
      if (!seitlich)
        s.li(
          'rgba(150,160,215,.55)',
          0.007,
          [
            [0.69, 0.6],
            [0.66, 0.5],
            [0.6, 0.43],
            [0.42, 0.42],
          ],
          true,
        );
      s.re(seitlich ? 'rgba(120,130,225,.13)' : 'rgba(120,108,200,.12)', -1, 0, 1, 1);
      s.fl('#1c3596', [
        [-1, 0.955],
        [-0.5, 0.975],
        [0, 0.98],
        [0.5, 0.975],
        [1, 0.955],
        [1, 1.05],
        [-1, 1.05],
      ]);
      s.fl('#1d2136', [
        [1, 0.028],
        [0.4, 0.05],
        [0, 0.05],
        [-0.5, 0.045],
        [-1, 0.022],
        [-1, -0.05],
        [1, -0.05],
      ]);
      s.li(
        '#060714',
        0.022,
        [
          [0.67, 0.03],
          [0.48, 0.032],
        ],
        false,
      );
      s.li(
        'rgba(170,176,215,.8)',
        0.009,
        [
          [0.25, 0.034],
          [0.1, 0.036],
        ],
        false,
      );
    },
  );
  for (const v of [1, -1]) {
    s.li(
      '#0d1a56',
      0.024,
      [
        [v, -0.03],
        [v, 1.0],
      ],
      false,
    );
    s.li(
      '#eaf4ff',
      0.012,
      [
        [0.965 * v, 0.03],
        [0.965 * v, 0.96],
      ],
      false,
    );
    s.li(
      '#12245c',
      0.01,
      [
        [0.945 * v, 0.03],
        [0.945 * v, 0.96],
      ],
      false,
    );
    s.li(
      '#cdeaff',
      0.012,
      [
        [1.02 * v, -0.05],
        [1.02 * v, 1.02],
      ],
      false,
    );
    s.li(
      '#0c1230',
      0.012,
      [
        [1.036 * v, -0.05],
        [1.036 * v, 1.03],
      ],
      false,
    );
  }
  s.li('#12256e', 0.03, [
    [-1.0, 1.0],
    [0, 1.014],
    [1.0, 1.0],
  ]);
  s.li(
    '#0c1024',
    0.022,
    [
      [-1.0, -0.03],
      [0, -0.026],
      [1.0, -0.03],
    ],
    false,
  );
}
function blauInnen({ mitZustand, kasten }) {
  const wand = (F, x, neig, fn, form = (z) => z) =>
    mitZustand(
      gitter(2, 6, (u, v) => {
        const z = mix(F[0], F[1], u),
          y = mix(F[2], F[3], v);
        return [x + (y - F[2]) * neig, y, form(z, y), ...uvIn(F, z, y)];
      }),
      F,
      200,
      fn,
      { ausschnitt: true },
    );
  const oben = (z, y) => klemm(z, -0.7, mix(0.86, 0.68, klemm((y - 1.2) / 0.6)));
  wand(
    [-0.86, 0.9, 0.5, 1.92],
    -1.7,
    0.3,
    (s, z) => {
      s.re(s.gr(-0.86, 0, 0.9, 0, [0, '#2c4cb0'], [0.25, '#2d3a88'], [0.6, '#33428e'], [1, '#454c8c']), -1, 0.4, 1, 2);
      // Blick durch die Heckscheibe
      if (z === 'D1')
        s.fl(s.gr(0, 1.8, 0, 1.25, [0, '#4d5a72'], [1, '#5d6266']), [
          [-0.62, 1.78],
          [0.62, 1.78],
          [0.74, 1.24],
          [-0.74, 1.24],
        ]);
    },
    oben,
  );
  for (const vz of [1, -1])
    wand([vz * 0.5 - 0.3, vz * 0.5 + 0.3, 0.75, 1.62], 0.15, -0.18, (s) => {
      if (vz < 0) return; // der Fahrer verdeckt seine Lehne ganz
      const m = vz * 0.5;
      s.fl(
        '#434b92',
        [
          [m - 0.28, 0.7],
          [m - 0.27, 1.25],
          [m - 0.18, 1.36],
          [m + 0.18, 1.36],
          [m + 0.27, 1.25],
          [m + 0.28, 0.7],
        ],
        true,
      );
      s.fl(
        '#3a4696',
        [
          [m - 0.14, 1.36],
          [m - 0.15, 1.52],
          [m - 0.09, 1.59],
          [m + 0.09, 1.59],
          [m + 0.15, 1.52],
          [m + 0.14, 1.36],
        ],
        true,
      );
      s.li(
        '#8c96cc',
        0.006,
        [
          [m + 0.15, 1.53],
          [m + 0.14, 1.4],
          [m + 0.08, 1.36],
          [m - 0.06, 1.355],
        ],
        true,
      );
    });
  // Armaturenbrett steigt zur Fahrerseite an
  wand([-0.92, 0.85, 0.9, 1.4], 1.05, -0.4, (s) => {
    s.fl(s.gr(0, 1.35, 0, 1.0, [0, '#2f479e'], [1, '#2a3c8c']), [
      [-0.92, 1.14],
      [-0.8, 1.165],
      [-0.72, 1.18],
      [-0.6, 1.17],
      [-0.3, 1.15],
      [0.85, 1.12],
      [0.85, 0.9],
      [-0.92, 0.9],
    ]);
  });
  kasten(0.8, 1.25, 0.95, 1.115, -0.86, 0.86, '#2a3c8a');
}
const BLAU = {
  farbe: '#8fd0f9',
  zustaende: ['D', 'D1'],
  tuer: '#2f3f94',
  tuerAb: 0.72, // von vorn schaut man ueber das Armaturenbrett tief in den Fussraum
  ppm: 1,
  plan: [
    [0, 2.53],
    [0.3, 2.5],
    [0.6, 2.415],
    [0.8, 2.34],
    [0.9, 2.27],
    [0.945, 2.19],
    [0.97, 2.05],
    [0.975, 1.95],
  ],
  oben: [
    [0, 1.0],
    [0.6, 0.985],
    [1.0, 0.98],
    [1.15, 0.985],
    [1.283, 1.0],
  ],
  nase: (y) => 0.05 * weich(1.0, 0.72, y) - 0.05 * weich(0.8, 1.0, y),
  unten: 0.28,
  schweller: 0.27,
  hinten: -2.35,
  WB: [1.207, 1.12, 0.891],
  WT: [0.217, 1.841, 0.734],
  B1: [-2.05, 1.27, 0.9],
  T1: [-1.7, 1.85, 0.72],
  bauch: [0.18, -0.018, 0.1, 0.03],
  wolbe: 0.05,
  dachbogen: [
    [0, 0.03],
    [0.05, 0.055],
    [0.2, 0.09],
    [0.5, 0.12],
    [0.8, 0.11],
    [1, 0.05],
  ],
  radV: [1.475, 0.381, 0.385, 0.965, 0.9],
  radH: [-1.5, 0.381, 0.385, 0.965],
  reifen: ['#06090f', '#101318'],
  rad: radBlau,
  front: blauFront,
  licht: (s) => s.beide(() => s.fl('#fff', BLAU_LICHT)),
  haube: blauHaube,
  seite: blauSeite,
  dach: (s) => {
    s.re(s.gr(-0.8, 0, 0.8, 0, [0, '#2360b8'], [0.32, '#3a80d0'], [0.36, '#a5dcf4'], [1, '#b7e9f8']), -1, -2.1, 1, 0.6);
  },
  kab: kabAussen('#a9d6f4', BLAU_P, {
    sonst: [
      ['#141c34', '#10182c', '#1f3050'],
      ['#141c34', '#10182c', '#1f3050'],
      ['#1f3258', '#1c2c4c', '#30486c'],
    ],
  }),
  kabInnen: kabInnenBild(BLAU_P, {
    sonst: {
      rahmen: '#3550b4',
      rahmenTief: '#2e3d92',
      tuer: [
        [-0.1, 0],
        [0.04, 0.04],
        [0.2, 0.26],
        [0.36, 0.42],
        [1.1, 0.5],
        [1.1, -0.1],
        [-0.1, -0.1],
      ],
      linie: '#cfdcff',
      glas: ['rgba(196,206,252,.86)', 'rgba(163,180,190,.9)', 'rgba(150,168,176,.92)'],
    },
    D1: {
      rahmen: '#6f9fe6',
      rahmenTief: '#2d3c96',
      tuer: [
        [-0.1, 0],
        [0.04, 0.04],
        [0.4, 0.15],
        [1.1, 0.3],
        [1.1, -0.1],
        [-0.1, -0.1],
      ],
      linie: 'rgba(150,176,240,.8)',
      glas: ['rgba(206,238,255,.92)', 'rgba(84,92,108,.95)', 'rgba(88,94,106,.95)'],
      extra: (s, i) => {
        if (i) return;
        s.fl('rgba(190,196,250,.95)', [
          [-0.1, 0.42],
          [0.5, 0.52],
          [0.5, -0.1],
          [-0.1, -0.1],
        ]);
        s.fl('rgba(150,180,248,.8)', [
          [0.2, 0.7],
          [0.3, 0.72],
          [0.3, 0.84],
          [0.22, 0.82],
        ]);
        s.li(
          'rgba(235,244,255,.9)',
          0.02,
          [
            [0.0, 0.33],
            [0.4, 0.42],
          ],
          false,
        );
      },
    },
  }),
  scheibe: blauScheibe,
  innen: blauInnen,
  heck: [
    [-1.7, 1.85, 0.72],
    [-2.1, 1.27, 0.9],
    [-2.3, 1.1, 0.92],
    [-2.35, 0.7, 0.94],
    [-2.3, 0.3, 0.92],
  ],
  rueck: (s) => {
    s.re('#4f8fc6', -1.1, 0.1, 1.1, 2);
    s.fl('#141c4e', [
      [-0.66, 1.76],
      [0.66, 1.76],
      [0.78, 1.32],
      [-0.78, 1.32],
    ]);
    s.re('#0b0f1c', -1.1, 0.1, 1.1, 0.6);
    s.beide(() => s.re('#c02432', 0.7, 0.9, 1.1, 1.08));
    s.re('#e9eef6', -0.26, 0.76, 0.26, 0.9);
  },
  spiegel: [1.087, 1.206, 1.05, 0.07, 0.075, 0.12],
  spiegelBild: spiegelFarben({
    nah: [
      [0, '#9fd6fa'],
      [0.4, '#5fa6da'],
      [1, '#2f5fa4'],
    ],
    fern: [
      [0, '#5f9fd8'],
      [0.3, '#2a62aa'],
      [0.7, '#1c4488'],
      [1, '#162c60'],
    ],
  }),
  reling: [
    [0.28, 1.86, 0.69],
    [0.22, 1.91, 0.695],
    [-0.2, 1.95, 0.7],
    [-0.9, 1.955, 0.71],
    [-1.5, 1.9, 0.71],
  ],
  relingFuss: [[0.27, 1.865, 0.69, 0.1, 0.05]],
  sitz: [0.29, 1.33, -0.45],
  // Schatten bei Ansicht von vorn (kuerzer zur rechten Bildseite)
  schatten2: [
    [-2.5, 0.92],
    [1.7, 0.9],
    [2.0, 0.74],
    [2.25, 0.4],
    [2.4, -0.05],
    [2.409, -0.415],
    [2.379, -0.777],
    [2.348, -1.152],
    [2.256, -1.48],
    [2.1, -1.634],
    [1.673, -1.713],
    [1.108, -1.789],
    [0.465, -1.824],
    [0.42, -1.6],
    [0.448, -2.056],
    [0.422, -2.413],
    [-0.381, -2.465],
    [-0.388, -2.231],
    [-1.367, -2.311],
    [-2.6, -2.4],
  ],
  // Aussenspiegel wirft Stiel und Kappe daneben
  schattenMehr: [
    [
      [0.993, -1.802],
      [0.448, -2.056],
      [0.43, -2.001],
      [0.806, -1.795],
    ],
    [
      [1.06, -1.8],
      [1.07, -1.95],
      [1.058, -2.072],
      [0.985, -2.08],
      [0.93, -1.98],
      [0.908, -1.918],
      [0.95, -1.8],
    ],
  ],
  schatten: [
    [-2.5, 0.92],
    [0.6, 0.9],
    [1.7, 0.9],
    [2.27, 0.8],
    [2.55, 0.66],
    [2.8, 0.5],
    [3.0, 0.25],
    [3.08, -0.2],
    [3.08, -0.5],
    [3.03, -0.85],
    [2.9, -1.17],
    [2.68, -1.38],
    [2.21, -1.6],
    [1.79, -1.62],
    [0, -1.7],
    [-2.6, -1.9],
  ],
};

// ---------- Fernverkehr: Kombi, Gelaendewagen, Pritschenwagen ----------
const hexMix = (a, b, t) => {
  const A = new THREE.Color(a).convertLinearToSRGB(),
    B = new THREE.Color(b).convertLinearToSRGB();
  return '#' + A.lerp(B, t).getHexString(THREE.LinearSRGBColorSpace);
};
// Wagen im Gegenverkehr und in der Ferne: matt, wenig Kontrast. Masse der beiden nahen Wagen sind am Bild ausgeglichen.
function fernDef(art, farbe, o = {}) {
  const prit = art === 'pritsche',
    flach = art === 'limousine',
    f = '#' + new THREE.Color(farbe).getHexString();
  const hell = o.hell ?? hexMix(f, '#cfe2ff', 0.3),
    heckF = o.heck ?? '#1c3464',
    glasH = o.glasH ?? '#131f53';
  const WB = prit ? [1.19, 1.31, 0.88] : flach ? [0.95, 0.98, 0.84] : [0.85, 1.125, 0.81],
    WT = prit ? [0.62, 1.835, 0.735] : flach ? [0.1, 1.42, 0.6] : [0.06, 1.6, 0.6],
    B1 = prit ? [-0.72, 1.29, 0.86] : flach ? [-1.9, 1.06, 0.84] : [-2.15, 1.165, 0.83],
    T1 = prit ? [-0.67, 1.83, 0.735] : flach ? [-1.2, 1.4, 0.6] : [-1.69, 1.585, 0.64];
  const lampe = (s, x0, x1, y0, y1) => {
    s.re('#4a1026', x0 - 0.015, y0 - 0.012, x1 + 0.015, y1 + 0.012);
    s.re(prit ? '#8c2440' : '#981f38', x0, y0, x1, y1);
    s.re(prit ? '#681c32' : '#7c1a32', x0 + 0.02, mix(y0, y1, 0.3), x1, mix(y0, y1, 0.66));
    for (const k of prit ? [0.14, 0.8] : [0.14, 0.86])
      s.li(
        '#dc8a94',
        prit ? 0.035 : 0.014,
        [
          [x0 + 0.02, mix(y0, y1, k)],
          [x1 - 0.02, mix(y0, y1, k)],
        ],
        false,
      );
  };
  const kombi = !prit && !flach;
  return {
    farbe: f,
    zustaende: ['D'],
    ppm: o.ppm ?? 0.42,
    plan: prit
      ? [
          [0, 2.72],
          [0.6, 2.7],
          [0.85, 2.64],
          [0.95, 2.54],
          [1.0, 2.44],
          [1.02, 2.1],
        ]
      : [
          [0, 2.36],
          [0.5, 2.33],
          [0.78, 2.24],
          [0.93, 2.12],
          [0.98, 2.0],
          [1.0, 1.85],
        ],
    oben: prit
      ? [
          [0, 1.22],
          [1.3, 1.2],
        ]
      : flach
        ? [
            [0, 0.78],
            [1.3, 0.86],
          ]
        : [
            [0, 0.94],
            [1.3, 0.93],
          ],
    unten: 0.28,
    schweller: prit ? 0.2 : 0.24,
    hinten: prit ? -2.63 : -2.32,
    WB,
    WT,
    B1,
    T1,
    bauch: [0.06, 0.01, 0.06, 0.03],
    wolbe: 0.02,
    dachbogen: [
      [0, 0.0],
      [0.2, 0.04],
      [0.7, 0.05],
      [1, 0.03],
    ],
    radV: prit ? [1.74, 0.4, 0.4, 1.0] : [1.48, 0.395, 0.4, 0.96],
    radH: prit ? [-1.78, 0.42, 0.37, 0.98] : [-1.45, 0.37, 0.385, 0.94],
    unterboden: prit ? -2.4 : -2.0,
    reifen: ['#17161c', '#2a282e'],
    rad: radBild({ felge: prit ? 0.55 : 0.62 }),
    front: (s) => {
      s.re(s.gr(0, 1.2, 0, 0.4, [0, hell], [0.3, f], [1, f]), -2, 0, 2, 1.4);
      s.re(o.grill ?? '#101624', -0.7, 0.55, 0.7, 0.85);
      if (prit) {
        s.re('#22242e', -2, 0.2, 2, 0.65);
        s.beide(() => {
          s.re('#4e4f59', 0.75, 0.89, 1.36, 1.03);
          s.unscharf(0.025, () => s.re('rgba(236,240,246,.75)', 0.74, 1.055, 1.42, 1.135));
          s.re('#ffffff', 0.77, 1.08, 1.34, 1.122);
        });
      } else {
        s.re(o.grill ?? '#1a2236', -2, 0.2, 2, 0.34);
        s.beide(() => s.re('#e2ecfa', 0.72, 0.76, 1.1, 0.85));
      }
    },
    haube: (s) => s.re(hell, -2, 0, 2, 3),
    seite: (s) => {
      const yo = prit ? 1.3 : 1.13;
      s.re(s.gr(0, yo, 0, 0.3, [0, hell], [0.1, hexMix(f, hell, 0.45)], [0.26, f], [0.8, f], [1, hexMix(f, hell, 0.18)]), -3, 0, 3, 1.6);
      if (kombi) {
        // Kante zum Heck laeuft dunkel aus
        s.re(s.gr(-2.35, 0, -1.95, 0, [0, hexMix(f, heckF, 0.55)], [1, 'rgba(0,0,0,0)']), -3, 0, -1.95, 1.6);
        s.unscharf(0.02, () =>
          s.li(
            hexMix(f, '#e6f2ff', 0.5),
            0.03,
            [
              [0.85, 0.49],
              [0.35, 0.51],
              [0.2, 0.49],
              [-0.3, 0.53],
              [-0.4, 0.5],
              [-0.9, 0.53],
            ],
            false,
          ),
        );
        s.li(
          hexMix(f, '#1a2a50', 0.7),
          0.012,
          [
            [-1.05, 0.262],
            [1.0, 0.262],
          ],
          false,
        );
      } else if (prit) {
        s.unscharf(0.05, () => s.re('rgba(112,110,112,.45)', 0.9, 0.75, 2.6, 1.16));
        s.li(
          '#10131c',
          0.026,
          [
            [-0.75, 1.32],
            [-0.9, 1.275],
            [-0.985, 1.2],
            [-1.0, 0.45],
          ],
          false,
        );
        s.li(
          hell,
          0.012,
          [
            [-0.955, 1.2],
            [-0.968, 0.5],
          ],
          false,
        );
        s.li(
          '#2a3040',
          0.011,
          [
            [0.98, 0.45],
            [-1.0, 0.445],
          ],
          false,
        );
        s.li(
          hexMix(f, hell, 0.6),
          0.008,
          [
            [0.95, 0.434],
            [-1.0, 0.429],
          ],
          false,
        );
        s.re('#2c2d36', -3, 0, 3, 0.34);
        s.re('#2f3a42', -3, 0.2, -2.45, 0.665);
        s.re('#26282f', 2.34, 0.2, 2.6, 0.65);
      }
      for (const [x, y] of prit
        ? [
            [0.1, 1.07],
            [-0.76, 1.06],
          ]
        : [
            [-0.3, 0.875],
            [-1.17, 1.035],
          ]) {
        s.li(
          '#1f2636',
          0.022,
          [
            [x - 0.05, y - 0.01],
            [x + 0.04, y - 0.006],
          ],
          false,
        );
        s.li(
          hexMix(hell, '#ffffff', 0.3),
          0.012,
          [
            [x - 0.045, y + 0.012],
            [x + 0.045, y + 0.014],
          ],
          false,
        );
      }
      for (const [x, y, r, h] of prit
        ? [
            [1.74, 0.42, 0.44, 0.45],
            [-1.7, 0.42, 0.44, 0.45],
          ]
        : [
            [1.47, 0.4, 0.42, 0.43],
            [-1.47, 0.385, 0.41, 0.42],
          ]) {
        const L = lauf(x, y, r, h);
        if (prit) {
          s.li('#10141d', 0.17, L);
          s.li('#2b343f', 0.14, L);
        } else s.li('#1b2438', 0.03, L);
        s.loch(L);
      }
      if (kombi) {
        s.fl('#151a2c', [
          [-3, 0.47],
          [-2.05, 0.445],
          [-1.9, 0.43],
          [-1.9, 0.1],
          [-3, 0.1],
        ]);
        lampe(s, -2.4, -1.92, 0.87, 1.07);
      } else if (prit) lampe(s, -2.64, -2.44, 0.865, 1.2);
      else lampe(s, -2.36, -2.1, 0.8, 1.02);
      s.li(
        hexMix(f, '#16203c', 0.75),
        0.01,
        [
          [B1[0], B1[1]],
          [WB[0], WB[1]],
        ],
        false,
      );
    },
    dach: (s) => s.re(s.gr(-0.8, 0, 0.8, 0, [0, hell], [0.5, hexMix(f, hell, 0.5)], [1, f]), -1, -3, 1, 1),
    kab: prit
      ? kabFelder(
          '#a4bede',
          [
            [0.0, 0.52, 0.0, 0.46],
            [0.56, 0.965, 0.555, 0.965],
          ],
          [
            ['#cfe4e6', '#c4dbe4', '#aecbe2'],
            ['#c0d8de', '#b4d0de', '#a4c2e0'],
          ],
          { u0: 0.04, u1: 1.0, fuge: '#1d2c4c', fb: 0.014 },
        )
      : kabFelder(
          hexMix(f, hell, 0.35),
          [
            [0.05, 0.4, 0.082, 0.275],
            [0.43, 0.69, 0.3, 0.6],
            [0.712, 0.85, 0.63, 0.77],
          ],
          o.glas ?? [
            ['#b4e4e6', '#bfe6ea', '#c2def0'],
            ['#73aaf0', '#78a9ee', '#8cb4ee'],
            ['#7da2e6', '#7c9de0', '#7f9bd8'],
          ],
          { u0: 0.02, u1: 0.95, fuge: '#1b2c50', fb: 0.018 },
        ),
    scheibe: (s) => {
      s.re('#2a3a6c', -1, 0, 1, 1);
      for (const x of [-1.03, 1.03])
        s.li(
          hell,
          0.04,
          [
            [x, 0],
            [x, 1],
          ],
          false,
        );
    },
    heck: prit
      ? [
          [T1[0], T1[1], T1[2]],
          [B1[0], B1[1], B1[2]],
          [-0.78, 1.2, 0.86],
          [-2.68, 1.2, 0.99],
          [-2.7, 1.26, 0.99],
          [-2.76, 0.7, 1.0],
          [-2.72, 0.36, 0.98],
        ]
      : [
          [T1[0], T1[1], T1[2]],
          [B1[0], B1[1], B1[2]],
          [-2.29, B1[1] - 0.06, 0.93],
          [-2.36, 0.75, 1.0],
          [-2.38, 0.42, 1.0],
          [-2.3, 0.3, 0.97],
        ],
    rueck: (s) => {
      if (prit) {
        s.re(s.gr(0, 1.26, 0, 0.66, [0, '#27354f'], [0.55, '#27324c'], [0.62, '#1a243a'], [1, '#141d34']), -1.2, 0, 1.2, 1.28);
        s.re(glasH, -1, 1.27, 1, 2);
        s.re(s.gr(0, 0.66, 0, 0.3, [0, '#3b4e59'], [1, '#2c3b44']), -1.2, 0, 1.2, 0.655);
        s.re(s.gr(-1.02, 0, -0.78, 0, [0, '#515f7b'], [1, 'rgba(39,53,79,0)']), -1.2, 0.66, -0.7, 1.27);
        s.li(
          '#6f86ac',
          0.01,
          [
            [-0.8, 1.285],
            [0.8, 1.285],
          ],
          false,
        );
      } else {
        s.re(s.gr(0, 1.15, 0, 0.45, [0, hexMix(heckF, f, 0.12)], [0.4, heckF], [1, hexMix(heckF, '#101a3c', 0.35)]), -1.2, 0, 1.2, 2);
        // beleuchtete Ecke, laeuft nach innen ins Dunkle aus
        s.beide(
          (_, v) =>
            v < 0 && s.re(s.gr(1.02, 0, 0.55, 0, [0, hexMix(heckF, f, 0.5)], [0.5, hexMix(heckF, f, 0.22)], [1, 'rgba(0,0,0,0)']), 0.55, 0, 1.2, 1.2),
        );
        s.re(hexMix(f, hell, 0.4), -1.2, B1[1] - 0.02, 1.2, 2);
        s.fl(glasH, [
          [-0.625, T1[1] - 0.035],
          [0.625, T1[1] - 0.035],
          [0.805, o.glasU ?? B1[1] + 0.012],
          [-0.805, o.glasU ?? B1[1] + 0.012],
        ]);
        s.li(
          hexMix(heckF, hell, 0.6),
          0.012,
          [
            [-0.86, B1[1] - 0.012],
            [0.86, B1[1] - 0.012],
          ],
          false,
        );
        s.re('#12172a', -1.2, 0, 1.2, 0.475);
        s.li(
          hexMix(heckF, '#0c1430', 0.5),
          0.007,
          [
            [-0.8, 0.83],
            [-0.36, 0.825],
          ],
          false,
        );
        s.li(
          hexMix(heckF, '#0c1430', 0.5),
          0.007,
          [
            [0.24, 0.825],
            [0.55, 0.82],
          ],
          false,
        );
      }
      if (!prit) s.beide((_, v) => (v < 0 || !o.lampeEinseitig) && lampe(s, 0.89, 1.12, 0.865, 1.065));
      // Kennzeichen, Schrift spiegelrichtig von hinten
      const ky = 0.553;
      if (!prit) {
        s.re('#16244c', -0.19, ky - 0.012, 0.23, ky + 0.155);
        s.re(o.schild ?? '#9fb4d2', -0.176, ky, 0.167, ky + 0.142);
      }
      const c = s.c;
      c.save();
      c.scale(1, -1);
      c.textAlign = 'center';
      if (prit) {
        // Schriftzug auf der Klappe
        c.fillStyle = '#c3c9d6';
        c.font = '700 0.062px "Libre Franklin"';
        [...'KETTLE'].forEach((b, i) => c.fillText(b, -0.23 + i * 0.076, -1.08));
      } else {
        c.fillStyle = '#1f3566';
        c.font = '900 0.1px "Libre Franklin"';
        c.fillText('NEU 7ORN', 0, -ky - 0.035, 0.32);
      }
      c.restore();
    },
    // Endtopf unter dem Heck
    innen: kombi ? ({ kasten }) => kasten(-2.15, -1.7, 0.125, 0.262, -0.13, 0.39, '#0d1a26') : null,
    spiegel: prit ? [1.05, 1.36, 1.1, 0.08, 0.085, 0.16] : [0.73, 1.195, 1.0, 0.055, 0.054, 0.115],
    spiegelBild: spiegelFarben({
      nah: [
        [0, prit ? '#5f7fae' : '#66789a'],
        [0.4, prit ? '#33497a' : '#425376'],
        [1, prit ? '#1e2c54' : '#343f5e'],
      ],
      fern: [
        [0, prit ? '#5f7fae' : '#66789a'],
        [0.4, prit ? '#33497a' : '#425376'],
        [1, prit ? '#1e2c54' : '#343f5e'],
      ],
    }),
    sitz: [0, 1.2, -0.4],
    // Schatten faellt auf die von der Kamera abgewandte Seite; ohne Tiefenzug, damit ihn die Leitwand verdeckt
    schattenZug: 0,
    schattenK: o.schattenK ?? 1,
    schattenFeld: [-4, 4, -1.4, 3.4],
    schatten: o.schatten ?? [
      [2.2, -0.5],
      [0.9, -0.38],
      [-1.0, -0.52],
      [-2.4, -0.4],
      [-2.9, 0.0],
      [-3.1, 0.6],
      [-2.9, 2.2],
      [1.8, 2.3],
      [2.6, 1.2],
      [2.6, 0.2],
    ],
  };
}

// ---------- Oeffentlich: gleiche Schnittstelle wie makeCar ----------
export const makeSuv = (opts = {}) => bauFormen({ ...SUV, ...opts });
export const makeBlau = (opts = {}) => bau({ ...BLAU, ...opts });
export const makeFern = (art, color, opts = {}) => bau(fernDef(art, color, opts));
