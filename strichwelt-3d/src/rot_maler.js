// Gemalte Ansichten des roten Autos auf einem Relief.
// Jede Ansicht besteht aus abgemessenen Umrissen mit Farbverlaeufen (rot_spuren.js) und liegt auf einem Tiefengitter in
// Autokoordinaten. Sie dreht und verschiebt sich damit wie das Modell darunter; das Modell selbst bleibt fuer andere Blickwinkel erhalten.
import * as THREE from 'three';
import { mesh, canvasTex, clamp } from './engine.js';
import { SPUREN } from './rot_spuren.js';
const V3 = THREE.Vector3;
const zahlen = (s) => (s.match(/-?\d+/g) || []).map(Number);

// Kamera eines Zeitpunkts in Autokoordinaten: Ort und drei Achsen. lage = [x, y, z, Gier, Bildwinkel, Nicken], bezug = [Neigung, Rollen, Bildwinkel] der Szenenkamera.
export function augen([x, y, z, gier, fov], [pO, roll, fovO]) {
  const rad = Math.PI / 180,
    fO = 1 / Math.tan((fovO * rad) / 2),
    fN = 1 / Math.tan((fov * rad) / 2),
    q = fN / fO,
    pN = Math.atan(Math.tan(pO) / q);
  const f = new V3(Math.cos(pN) * Math.cos(gier), Math.sin(pN), Math.cos(pN) * Math.sin(gier)),
    r = new V3().crossVectors(f, new V3(0, 1, 0)).normalize(),
    o = new V3().crossVectors(r, f),
    c = Math.cos(-roll),
    n = Math.sin(-roll);
  return {
    ort: new V3(x, y, z),
    f,
    r: r.clone().multiplyScalar(c).addScaledVector(o, n),
    o: o.clone().multiplyScalar(c).addScaledVector(r, -n),
    fN,
    q,
    tiefe: Math.cos(pN) / (Math.cos(pO) * q),
  };
}

// Ein Weg: Startpunkt, dann Schritte
function zug(c, text) {
  const p = zahlen(text);
  let x = p[0],
    y = p[1];
  c.moveTo(x + 0.5, y + 0.5);
  for (let i = 2; i < p.length; i += 2) c.lineTo((x += p[i]) + 0.5, (y += p[i + 1]) + 0.5);
}

// Umrisse als Pfad; mehrere Teile durch / getrennt
function umriss(c, text) {
  c.beginPath();
  for (const s of text.split('/')) {
    zug(c, s);
    c.closePath();
  }
}

// Ansicht deckend auf die Leinwand malen: Grund, dann Felder (grosse zuerst)
function male(c, w, h, A) {
  c.lineJoin = 'round';
  c.fillStyle = '#c80c24';
  c.fillRect(0, 0, w, h);
  const felder = A.felder.split('\n').map((z) => {
    const [kopf, weg] = z.split(':'),
      [farben, lage] = kopf.split(' ', 1).concat(kopf.slice(kopf.indexOf(' ') + 1)),
      f = farben.split('-').map((v) => '#' + v);
    let stil = f[0];
    if (f.length > 1) {
      const l = zahlen(lage);
      stil = c.createLinearGradient(...l);
      f.forEach((v, i) => stil.addColorStop(i / (f.length - 1), v));
    }
    return [stil, weg];
  });
  // erst breit unterlegen, damit zwischen den Feldern keine Fugen bleiben
  for (const breit of [6, 0])
    for (const [stil, weg] of felder) {
      umriss(c, weg);
      c.fillStyle = c.strokeStyle = stil;
      c.fill('evenodd');
      if (breit) {
        c.lineWidth = breit;
        c.stroke();
      }
    }
}

// Von Hand gezeichnete Beschriftung im 720er Raster der Messung
const ZUSATZ = {
  heck(c) {
    // Schriftzug unter der Leuchtleiste
    c.fillStyle = 'rgba(38,2,8,0.85)';
    c.fillRect(433, 441.6, 43, 6.6);
    c.fillStyle = 'rgba(150,58,76,0.5)';
    c.font = '700 5.4px Arial, sans-serif';
    [...'LAUREN'].forEach((b, i) => c.fillText(b, 437 + i * 7, 447.6 - i * 0.12));
    // Kennzeichen
    const schild = () => {
      c.beginPath();
      c.moveTo(440.8, 468);
      c.lineTo(484, 468);
      c.lineTo(482.2, 485.6);
      c.lineTo(439.8, 487);
      c.closePath();
    };
    let g = c.createLinearGradient(440, 0, 484, 0);
    [0, '#b3a9d8', 0.06, '#8fa9de', 0.45, '#9cc0de', 0.8, '#9bb9e2', 0.94, '#dfe2f6', 1, '#cfc6e4'].forEach(
      (v, i, L) => i % 2 || g.addColorStop(v, L[i + 1]),
    );
    c.fillStyle = g;
    schild();
    c.fill();
    c.save();
    c.clip();
    g = c.createLinearGradient(440, 0, 484, 0);
    [0, '#dd9c6c', 0.16, '#b98f5c', 0.35, '#77786c', 0.62, '#7c7a6a', 0.85, '#b98c5a', 1, '#e2a8a0'].forEach(
      (v, i, L) => i % 2 || g.addColorStop(v, L[i + 1]),
    );
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(439, 467);
    c.lineTo(485, 467);
    c.lineTo(485, 471.6);
    c.quadraticCurveTo(462, 468, 439, 472.4);
    c.fill();
    c.restore();
    c.save();
    c.translate(443.6, 483.8);
    c.transform(1, -0.022, -0.16, 1, 0, 0);
    c.fillStyle = '#07133a';
    c.font = '700 11.6px "Arial Narrow", Arial, sans-serif';
    c.scale(36.6 / c.measureText('WHPLSH').width, 1);
    c.strokeStyle = '#07133a';
    c.lineWidth = 0.75;
    c.strokeText('WHPLSH', 0, 0);
    c.fillText('WHPLSH', 0, 0);
    c.restore();
    c.beginPath();
    c.arc(477.6, 473.4, 0.9, 0, 7);
    c.arc(481, 473.2, 0.9, 0, 7);
    c.fillStyle = '#1a1e3a';
    c.fill();
  },
};

// Glaetten: schwache Stufen zwischen benachbarten Feldern verlaufen lassen, deutliche Kanten scharf halten; zuletzt die Aussenkante ausschneiden
function weich(w, h, A) {
  return canvasTex(w, h, (c) => {
    const blatt = () => {
        const k = document.createElement('canvas');
        k.width = w;
        k.height = h;
        return k.getContext('2d', { willReadFrequently: true });
      },
      roh = blatt(),
      breit = blatt(),
      fein = blatt();
    male(roh, w, h, A);
    fein.filter = `blur(${A.weich ?? 0.7}px)`;
    fein.drawImage(roh.canvas, 0, 0);
    const S = fein.getImageData(0, 0, w, h);
    for (const [r, a, b] of [
      [9, 5, 13],
      [4, 7, 18],
    ]) {
      breit.filter = `blur(${r}px)`;
      breit.drawImage(r === 9 ? fein.canvas : roh.canvas, 0, 0);
      const W = breit.getImageData(0, 0, w, h).data,
        D = S.data;
      for (let i = 0; i < D.length; i += 4) {
        const d = Math.max(Math.abs(D[i] - W[i]), Math.abs(D[i + 1] - W[i + 1]), Math.abs(D[i + 2] - W[i + 2])),
          k = d <= a ? 1 : d >= b ? 0 : 1 - (d - a) / (b - a);
        if (k) for (let q = 0; q < 3; q++) D[i + q] += (W[i + q] - D[i + q]) * k;
      }
      roh.putImageData(S, 0, 0);
    }
    const maske = blatt();
    maske.filter = `blur(${A.weich ?? 0.7}px)`;
    maske.fillStyle = '#fff';
    c.putImageData(S, 0, 0);
    // feine Linien: Fugen, Risse, Profil, Glanzkanten
    c.lineJoin = c.lineCap = 'round';
    c.filter = 'blur(0.4px)';
    for (const z of (A.linien || '').split('\n')) {
      if (!z) continue;
      const [kopf, wege] = z.split(':'),
        [farbe, breite] = kopf.split(' ');
      c.beginPath();
      for (const w of wege.split('/')) zug(c, w);
      c.strokeStyle = '#' + farbe;
      c.lineWidth = +breite;
      c.stroke();
    }
    c.filter = 'none';
    if (A.zusatz) {
      c.save();
      c.scale(2, 2);
      c.translate(-A.box[0], -A.box[1]);
      ZUSATZ[A.zusatz](c);
      c.restore();
    }
    const m2 = blatt();
    m2.fillStyle = '#fff';
    umriss(m2, A.rand);
    m2.fill('evenodd');
    maske.drawImage(m2.canvas, 0, 0);
    c.globalCompositeOperation = 'destination-in';
    c.drawImage(maske.canvas, 0, 0);
    c.globalCompositeOperation = 'source-over';
  });
}

// Rad und Wagen eines fertigen Bilds trennen: hinter dem Rad liegt der dunkle Radkasten, der beim Ausfedern sichtbar wird
function trenne(bild, loch, teil) {
  return canvasTex(bild.width, bild.height, (c) => {
    c.drawImage(bild, 0, 0);
    umriss(c, loch);
    if (teil === 'rad') {
      c.globalCompositeOperation = 'destination-in';
      c.fill('evenodd');
    } else {
      const y = zahlen(loch).filter((_, i) => i % 2);
      let hoch = y[0],
        tief = y[0];
      for (let i = 1, v = y[0]; i < y.length; i++) {
        v += y[i];
        hoch = Math.min(hoch, v);
        tief = Math.max(tief, v);
      }
      c.save();
      c.globalCompositeOperation = 'destination-out';
      c.fill('evenodd');
      c.beginPath();
      c.rect(0, 0, bild.width, hoch + (tief - hoch) * 0.72);
      c.clip();
      c.globalCompositeOperation = 'source-over';
      umriss(c, loch);
      c.fillStyle = '#0b0a14';
      c.fill('evenodd');
      c.restore();
    }
    c.globalCompositeOperation = 'source-over';
  });
}

// Leinwandfarbe = Bildfarbe: Stufung und Randabdunklung der Ausgabe werden vorab herausgerechnet
function material(map, farbe, o) {
  const m = new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, deck: { value: 1 }, bild: { value: new THREE.Vector2(1080, 1920) } },
    vertexShader: `varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 u; uniform sampler2D map; uniform float deck; uniform vec2 bild; ${farbe.glsl}
      void main(){ vec4 c=texture2D(map,u); if(c.a<.03) discard; vec3 d=mix(12.92*c.rgb,1.055*pow(max(c.rgb,0.),vec3(1./2.4))-.055,step(.0031308,c.rgb));
        vec2 q=gl_FragCoord.xy/bild-.5; d/=1.-${farbe.vig.toFixed(3)}*smoothstep(.35,.85,length(q*vec2(.9,1.))); gl_FragColor=vec4(ton(d),c.a*deck); }`,
    transparent: true,
    ...o,
  });
  m.map = map; // Kennungsdurchgang der Ausgabe liest die Deckung aus map
  return m;
}

export function ansichten(G, farbe) {
  const L = {};
  const baue = (name) => {
    const A = SPUREN[name],
      [x0, y0, w, h] = A.box,
      st = A.st,
      nx = w / st + 1,
      ny = h / st + 1,
      n = nx * ny,
      d = zahlen(A.tiefe),
      K = new Float32Array(n * 3),
      uv = new Float32Array(n * 2),
      ix = [];
    const a = augen(A.lage, A.bezug),
      m = 1 / (640 * a.fN);
    // Karosserie nickt (1), Raeder nicht (0). Rund um den abgelesenen Radumriss geht die Bewegung weich ineinander ueber.
    const rad = (A.raeder || []).map((r) => r.map(([x, y]) => new THREE.Vector2(x, y))),
      abstand = (x, y) => {
        let k = 1e9;
        for (const r of rad) {
          let innen = false;
          for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
            const a = r[i],
              b = r[j];
            if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) innen = !innen;
            const e = clamp(((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / a.distanceToSquared(b), 0, 1);
            k = Math.min(k, Math.hypot(a.x + (b.x - a.x) * e - x, a.y + (b.y - a.y) * e - y));
          }
          if (innen) return 0;
        }
        return k;
      };
    const art = Float32Array.from(d, (_, i) => Math.min(1, abstand(x0 + (i % nx) * st, y0 + Math.floor(i / nx) * st) / 45));
    for (let i = 0; i < n; i++) {
      const u = i % nx,
        v = (i - u) / nx,
        z = d[i] / 1000,
        p = a.f
          .clone()
          .addScaledVector(a.r, (x0 + u * st - 360) * m)
          .addScaledVector(a.o, -(y0 + v * st - 640) * m)
          .multiplyScalar(z)
          .add(a.ort);
      p.toArray(K, i * 3);
      uv[i * 2] = u / (nx - 1);
      uv[i * 2 + 1] = 1 - v / (ny - 1);
      if (u < nx - 1 && v < ny - 1) ix.push(i, i + nx, i + 1, i + 1, i + nx, i + nx + 1);
    }
    // Bild auf dem Gitter; teil: undefined = alles, 'wagen' = ohne Rad (Radkasten dunkel), 'rad' = nur das Rad
    const bild = weich(w * 2, h * 2, A),
      lage = (teil, art) => {
        const g = new THREE.BufferGeometry(),
          mat = material(teil ? trenne(bild.image, A.loch, teil) : bild, farbe, {
            transparent: true,
            // Fahrt (B): nichts steht vor dem Wagen, die Figur wird danach auf die Scheibe gezeichnet
            depthWrite: !A.blatt && A.szene !== 'B',
            depthTest: A.szene !== 'B',
            side: THREE.DoubleSide,
          });
        g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        g.setIndex(ix);
        const M = mesh(g, mat, { kind: 'figure', cast: false, recv: false });
        M.frustumCulled = false;
        M.onBeforeRender = (r) => r.getDrawingBufferSize(mat.uniforms.bild.value);
        M.matrixAutoUpdate = false;
        G.add(M);
        return { M, art };
      };
    const teile = A.loch ? [lage('wagen', new Float32Array(n).fill(1)), lage('rad', new Float32Array(n))] : [lage(undefined, art)];
    return { A, K, n, teile };
  };
  // Wert je Bild, dazwischen linear
  const zwischen = (L, i) => {
    const k = clamp(i, 0, L.length - 1),
      j = Math.floor(k),
      a = L[j],
      b = L[Math.min(j + 1, L.length - 1)];
    return a.map((v, q) => v + (b[q] - v) * (k - j));
  };
  const mA = new THREE.Matrix4(),
    mB = new THREE.Matrix4(),
    mC = new THREE.Matrix4(),
    mI = new THREE.Matrix4();
  // Ansichten der Szene zum Zeitpunkt t zeigen; liefert Deckung (0..1), Name und Lage der obersten Ansicht
  return (szene, t, cam, bezug, G_) => {
    const bild = t * 30;
    const aus = { voll: 0, name: '', lage: null };
    for (const name in SPUREN) {
      const A = SPUREN[name];
      let k = 0;
      if (A.szene === szene)
        k = (A.auf[1] > A.auf[0] ? clamp((bild - A.auf[0]) / (A.auf[1] - A.auf[0]), 0, 1) : 1) * (bild >= A.auf[0] && bild <= A.zu ? 1 : 0);
      if (k > 0 && !L[name]) L[name] = baue(name);
      const R = L[name];
      if (!R) continue;
      for (const { M } of R.teile) M.visible = k > 0;
      if (!k) continue;
      if (!A.beiwerk) aus.voll = Math.max(aus.voll, k);
      const q = zwischen(A.lagen, bild - A.von),
        a = augen(q, bezug),
        s = (cam.position.y / q[1]) * a.tiefe;
      mA.makeBasis(a.r, a.o, a.f.clone().negate()).setPosition(a.ort).invert();
      mB.makeScale(s * a.q, s * a.q, s);
      mC.copy(cam.matrixWorld).multiply(mB).multiply(mA);
      const lage = mI.copy(G_.matrix).invert().multiply(mC);
      if (k > 0.5 && !A.beiwerk) {
        aus.name = name;
        aus.blatt = A.blatt;
        aus.lage = R.teile[0].M.matrix;
      }
      const cn = Math.cos(q[5] - A.lage[5]) - 1,
        sn = Math.sin(q[5] - A.lage[5]),
        [rx, ry] = A.rad ? zwischen(A.rad, bild - A.von) : [0, 0];
      R.teile.forEach(({ M, art }, nr) => {
        const P = M.geometry.attributes.position,
          vor = nr * 0.05, // das Rad auf dem Sehstrahl etwas naeher heran, damit der Radkasten es nicht anschneidet
          { x: ox, y: oy, z: oz } = a.ort;
        for (let i = 0; i < R.n; i++) {
          const x = R.K[i * 3],
            y = R.K[i * 3 + 1],
            z = R.K[i * 3 + 2],
            g = art[i],
            X = x + (x * cn - y * sn) * g + rx * (1 - g),
            Y = y + (x * sn + y * cn) * g + ry * (1 - g);
          P.setXYZ(i, X + (ox - X) * vor, Y + (oy - Y) * vor, z + (oz - z) * vor);
        }
        P.needsUpdate = true;
        M.matrix.copy(lage);
        M.matrixWorldNeedsUpdate = true;
        M.material.uniforms.deck.value = k;
        M.renderOrder = (A.ordnung ?? 5.5) + A.auf[0] * 0.0001 + nr * 0.00001;
        // Ueberblendung: die neue Ansicht liegt knapp vor der alten, das Rad knapp vor dem Wagen
        M.material.polygonOffset = true;
        M.material.polygonOffsetFactor = M.material.polygonOffsetUnits = -4 - nr * 4;
      });
    }
    return aus;
  };
}
