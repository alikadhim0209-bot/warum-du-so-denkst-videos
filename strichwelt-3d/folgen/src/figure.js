// Strichfiguren: flache 2D-Figur auf einer Canvas-Textur, steht als Aufsteller in der 3D-Welt.
import * as THREE from 'three';
const INK = '#24100f';
const W = 1000,
  H = 1500; // Canvas; 1000 px = 1.36 m
export const PX = 1.36 / 1000;

function wob(i) {
  const s = Math.sin(i * 127.1) * 43758.5;
  return s - Math.floor(s) - 0.5;
}

// Gliedmasse: dicke Tuschelinie mit feiner hellerer Innenkante
function limb(c, pts, w = 24) {
  if (pts.through && pts.length === 3)
    pts = [pts[0], [2 * pts[1][0] - (pts[0][0] + pts[2][0]) / 2, 2 * pts[1][1] - (pts[0][1] + pts[2][1]) / 2], pts[2]];
  const path = () => {
    c.beginPath();
    c.moveTo(...pts[0]);
    if (pts.length === 3 && pts.elbow) {
      c.arcTo(...pts[1], ...pts[2], 42);
      c.lineTo(...pts[2]);
    } else if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
  };
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.lineWidth = w;
  path();
  c.stroke();
  c.strokeStyle = 'rgba(140,92,84,.28)';
  c.lineWidth = w * 0.18;
  c.save();
  c.translate(-w * 0.2, -w * 0.1);
  path();
  c.stroke();
  c.restore();
}
function hand(c, p, w = 24) {
  c.fillStyle = INK;
  c.beginPath();
  c.arc(p[0], p[1], w * 1.02, 0, 7);
  c.fill();
  c.fillStyle = '#b08a7e';
  c.beginPath();
  c.arc(p[0] + 2, p[1] - 2, w * 0.36, 0, 7);
  c.fill();
  c.fillStyle = INK;
  c.beginPath();
  c.arc(p[0] - 1, p[1] + 2, w * 0.24, 0, 7);
  c.fill();
}

const HAIR = {
  dale(c) {
    c.moveTo(-1.02, 0.2);
    c.bezierCurveTo(-1.12, -0.62, -0.6, -1.05, 0, -1.04);
    c.bezierCurveTo(0.62, -1.05, 1.1, -0.6, 1.03, 0.22);
    c.bezierCurveTo(1.0, 0.36, 0.95, 0.36, 0.93, 0.28);
    c.bezierCurveTo(0.9, 0.0, 0.8, -0.14, 0.62, -0.24);
    c.lineTo(0.53, -0.3);
    c.lineTo(0.42, -0.25);
    c.bezierCurveTo(0.25, -0.27, 0.1, -0.36, -0.06, -0.4);
    c.lineTo(-0.18, -0.41);
    c.lineTo(-0.22, -0.36);
    c.bezierCurveTo(-0.36, -0.34, -0.46, -0.18, -0.56, -0.08);
    c.lineTo(-0.66, -0.05);
    c.lineTo(-0.7, 0.04);
    c.bezierCurveTo(-0.8, 0.1, -0.9, 0.08, -1.02, 0.2);
  },
  kid(c) {
    c.moveTo(-1.02, 0.1);
    c.bezierCurveTo(-1.12, -0.62, -0.6, -1.06, 0, -1.05);
    c.bezierCurveTo(0.62, -1.06, 1.12, -0.6, 1.03, 0.14);
    c.bezierCurveTo(0.98, 0.16, 0.9, 0.02, 0.86, -0.1);
    c.lineTo(0.76, -0.26);
    c.lineTo(0.62, -0.23);
    c.quadraticCurveTo(0.5, -0.36, 0.36, -0.35);
    c.lineTo(0.2, -0.29);
    c.quadraticCurveTo(0.06, -0.36, -0.08, -0.33);
    c.lineTo(-0.24, -0.25);
    c.quadraticCurveTo(-0.4, -0.32, -0.52, -0.29);
    c.lineTo(-0.68, -0.2);
    c.quadraticCurveTo(-0.86, -0.1, -1.02, 0.1);
  },
  kidside(c) {
    c.moveTo(-0.86, -0.42);
    c.bezierCurveTo(-0.6, -1.0, -0.1, -1.08, 0.2, -1.03);
    c.bezierCurveTo(0.7, -0.95, 1.08, -0.5, 1.0, 0.1);
    c.lineTo(0.9, 0.12);
    c.bezierCurveTo(0.6, 0.14, 0.3, 0.1, 0.15, -0.05);
    c.lineTo(0.0, -0.2);
    c.quadraticCurveTo(0.05, -0.36, -0.08, -0.42);
    c.bezierCurveTo(-0.3, -0.5, -0.5, -0.44, -0.86, -0.42);
  },
  // Pfade relativ zum Kopf (Mitte 0,0 Radius 1)
  side(c) {
    c.moveTo(-1.03, 0.02);
    c.bezierCurveTo(-1.12, -0.62, -0.62, -1.1, 0, -1.08);
    c.bezierCurveTo(0.66, -1.1, 1.1, -0.6, 1.02, 0.0);
    c.bezierCurveTo(0.93, -0.3, 0.8, -0.42, 0.62, -0.5);
    c.bezierCurveTo(0.4, -0.36, 0.1, -0.42, -0.12, -0.56);
    c.bezierCurveTo(-0.36, -0.42, -0.72, -0.4, -0.84, -0.2);
    c.bezierCurveTo(-0.9, -0.1, -0.95, 0, -1.03, 0.02);
  },
  bowl(c) {
    c.moveTo(-1.05, 0.06);
    c.bezierCurveTo(-1.16, -0.7, -0.6, -1.13, 0, -1.12);
    c.bezierCurveTo(0.62, -1.13, 1.16, -0.7, 1.05, 0.06);
    c.lineTo(0.9, -0.2);
    c.lineTo(0.72, -0.12);
    c.lineTo(0.5, -0.28);
    c.lineTo(0.26, -0.16);
    c.lineTo(0, -0.3);
    c.lineTo(-0.26, -0.16);
    c.lineTo(-0.5, -0.3);
    c.lineTo(-0.72, -0.12);
    c.lineTo(-0.9, -0.22);
  },
  slick(c) {
    c.moveTo(-1.04, 0.1);
    c.bezierCurveTo(-1.18, -0.7, -0.6, -1.16, 0.05, -1.14);
    c.bezierCurveTo(0.75, -1.12, 1.14, -0.55, 1.04, 0.1);
    c.bezierCurveTo(1.0, -0.2, 0.9, -0.45, 0.66, -0.62);
    c.bezierCurveTo(0.3, -0.72, -0.1, -0.68, -0.4, -0.5);
    c.bezierCurveTo(-0.75, -0.4, -0.95, -0.15, -1.04, 0.1);
  },
  curly(c) {
    c.moveTo(-1.02, 0.12);
    const n = 11;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (1.06 - (1.12 * i) / n);
      const x = -Math.cos(Math.PI - a) * -1,
        r = 1.06;
      c.quadraticCurveTo(Math.cos(a + 0.06) * 1.24, -Math.sin(a + 0.06) * 1.24, Math.cos(a) * r, -Math.sin(a) * r);
    }
    c.bezierCurveTo(0.92, -0.1, 0.86, -0.34, 0.66, -0.4);
    c.quadraticCurveTo(0.5, -0.22, 0.32, -0.44);
    c.quadraticCurveTo(0.1, -0.24, -0.1, -0.46);
    c.quadraticCurveTo(-0.34, -0.24, -0.5, -0.42);
    c.quadraticCurveTo(-0.86, -0.36, -1.02, 0.12);
  },
};

function face(c, R, f) {
  // f: eyes, brow(1 wuetend .. -1 besorgt), mouth, open(0..1), look[x,y], blink
  const S = R;
  const lx = f.look?.[0] || 0,
    ly = f.look?.[1] || 0;
  const ox = lx * 0.16 * S,
    oy = ly * 0.1 * S;
  c.save();
  c.translate(ox, oy);
  c.strokeStyle = c.fillStyle = INK;
  c.lineCap = c.lineJoin = 'round';
  const ex = 0.245 * S,
    ey = 0.1 * S;
  for (const s of [-1, 1]) {
    c.save();
    c.translate(s * ex, ey);
    const e = f.blink ? 'closed' : f.eyes;
    if (e === 'wide') {
      c.lineWidth = 0.045 * S;
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(0, 0, 0.15 * S, 0, 7);
      c.fill();
      c.stroke();
      c.fillStyle = INK;
      c.beginPath();
      c.arc(lx * 0.05 * S, ly * 0.05 * S, 0.052 * S, 0, 7);
      c.fill();
    } else if (e === 'half') {
      c.beginPath();
      c.ellipse(lx * 0.04 * S, 0.02 * S, 0.082 * S, 0.12 * S, 0, 0, 7);
      c.fill();
      c.fillStyle = '#fbf9f6';
      c.fillRect(-0.12 * S, -0.16 * S, 0.24 * S, 0.1 * S);
      c.fillStyle = 'rgba(255,255,255,.8)';
      c.beginPath();
      c.arc(-0.02 * S, 0.0, 0.018 * S, 0, 7);
      c.fill();
      c.fillStyle = INK;
      c.lineWidth = 0.045 * S;
      c.beginPath();
      c.moveTo(-0.17 * S, -0.075 * S);
      c.lineTo(0.17 * S, -0.055 * S);
      c.stroke();
    } else if (e === 'squint') {
      c.lineWidth = 0.055 * S;
      c.beginPath();
      c.moveTo(s * 0.15 * S, -0.09 * S);
      c.lineTo(-s * 0.13 * S, 0);
      c.lineTo(s * 0.15 * S, 0.1 * S);
      c.stroke();
    } else if (e === 'closedflat') {
      c.lineWidth = 0.05 * S;
      c.beginPath();
      c.moveTo(-0.15 * S, 0);
      c.lineTo(0.15 * S, 0.02 * S);
      c.stroke();
    } else if (e === 'closed') {
      c.lineWidth = 0.05 * S;
      c.beginPath();
      c.arc(0, -0.05 * S, 0.14 * S, 0.25 * Math.PI, 0.75 * Math.PI);
      c.stroke();
    } else if (e === 'happy') {
      c.lineWidth = 0.055 * S;
      c.beginPath();
      c.arc(0, 0.08 * S, 0.14 * S, 1.15 * Math.PI, 1.85 * Math.PI);
      c.stroke();
    } else {
      c.beginPath();
      c.ellipse(lx * 0.05 * S, 0, 0.075 * S, 0.115 * S, 0, 0, 7);
      c.fill();
    }
    // Brauen
    const b = f.brow || 0;
    c.lineWidth = 0.062 * S;
    if (e === 'squint') {
      c.restore();
      continue;
    }
    c.beginPath();
    const by = (e === 'wide' ? -0.27 : -0.23) * S - (f.lift || 0) * 0.08 * S;
    c.moveTo(-0.17 * S, by + s * b * -0.1 * S * -1);
    c.quadraticCurveTo(0, by - 0.05 * S, 0.17 * S, by - s * b * -0.1 * S * -1);
    c.stroke();
    c.restore();
  }
  // Nase
  c.lineWidth = 0.04 * S;
  for (const q of [-1, 1]) {
    c.beginPath();
    c.moveTo(q * 0.15 * S, 0.33 * S);
    c.quadraticCurveTo(q * 0.11 * S, 0.24 * S, q * 0.045 * S, 0.285 * S);
    c.stroke();
  }
  // Mund
  const my = 0.5 * S,
    o = f.open ?? 0;
  c.lineWidth = 0.045 * S;
  if (f.stache) {
    c.fillStyle = f.hairColor;
    c.beginPath();
    c.moveTo(-0.34 * S, 0.42 * S);
    c.quadraticCurveTo(-0.16 * S, 0.24 * S, 0, 0.31 * S);
    c.quadraticCurveTo(0.16 * S, 0.24 * S, 0.34 * S, 0.42 * S);
    c.quadraticCurveTo(0.12 * S, 0.4 * S, 0, 0.4 * S);
    c.quadraticCurveTo(-0.12 * S, 0.4 * S, -0.34 * S, 0.42 * S);
    c.fill();
    c.lineWidth = 0.025 * S;
    c.stroke();
    c.lineWidth = 0.045 * S;
  }
  const mouth = f.mouth || 'flat';
  if (o > 0.08) {
    const w = (0.13 + 0.07 * (1 - o)) * S,
      h = (0.05 + 0.15 * o) * S;
    c.fillStyle = '#4a1512';
    c.beginPath();
    c.ellipse(0, my + 0.05 * S, w, h, 0, 0, 7);
    c.fill();
    c.save();
    c.clip();
    c.fillStyle = '#d8525a';
    c.beginPath();
    c.ellipse(0, my + 0.05 * S + h * 0.75, w * 0.8, h * 0.55, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(-w, my + 0.05 * S - h, 2 * w, h * 0.35);
    c.restore();
    c.beginPath();
    c.ellipse(0, my + 0.05 * S, w, h, 0, 0, 7);
    c.stroke();
  } else if (mouth === 'smile') {
    c.beginPath();
    c.moveTo(-0.24 * S, my - 0.02 * S);
    c.quadraticCurveTo(0.02 * S, my + 0.19 * S, 0.28 * S, my - 0.05 * S);
    c.stroke();
    c.beginPath();
    c.moveTo(0.24 * S, my - 0.1 * S);
    c.lineTo(0.32 * S, my - 0.02 * S);
    c.stroke();
  } else if (mouth === 'grin') {
    const p = () => {
      c.beginPath();
      c.moveTo(-0.42 * S, my - 0.1 * S);
      c.quadraticCurveTo(0, my + 0.1 * S, 0.42 * S, my + 0.0 * S);
      c.quadraticCurveTo(0.2 * S, my + 0.22 * S, -0.02 * S, my + 0.2 * S);
      c.quadraticCurveTo(-0.28 * S, my + 0.16 * S, -0.42 * S, my - 0.1 * S);
      c.closePath();
    };
    p();
    c.fillStyle = INK;
    c.fill();
    c.stroke();
    c.fillStyle = '#fff';
    for (let i = 0; i < 5; i++) {
      const x = -0.24 + i * 0.115;
      c.fillRect(x * S, my + (0.005 + 0.014 * i + (i === 0 ? 0.01 : 0)) * S, 0.098 * S, 0.085 * S);
    }
  } else if (mouth === 'smirk') {
    c.beginPath();
    c.moveTo(-0.1 * S, my + 0.1 * S);
    c.quadraticCurveTo(0.12 * S, my + 0.1 * S, 0.24 * S, my - 0.05 * S);
    c.stroke();
  } else if (mouth === 'cry') {
    const p = () => {
      c.beginPath();
      c.moveTo(-0.2 * S, my - 0.04 * S);
      c.quadraticCurveTo(-0.05 * S, my - 0.16 * S, 0.02 * S, my - 0.1 * S);
      c.quadraticCurveTo(0.1 * S, my - 0.16 * S, 0.22 * S, my - 0.02 * S);
      c.quadraticCurveTo(0.2 * S, my + 0.28 * S, 0.02 * S, my + 0.3 * S);
      c.quadraticCurveTo(-0.16 * S, my + 0.28 * S, -0.2 * S, my - 0.04 * S);
      c.closePath();
    };
    p();
    c.fillStyle = '#7a1a1c';
    c.fill();
    c.save();
    p();
    c.clip();
    c.fillStyle = '#e8606a';
    c.beginPath();
    c.ellipse(0.02 * S, my + 0.26 * S, 0.13 * S, 0.12 * S, 0, 0, 7);
    c.fill();
    c.fillStyle = '#fff';
    c.fillRect(-0.3 * S, my - 0.2 * S, 0.6 * S, 0.15 * S);
    c.restore();
    p();
    c.stroke();
  } else if (mouth === 'teeth') {
    c.fillStyle = '#fff';
    c.beginPath();
    c.roundRect(-0.19 * S, my - 0.06 * S, 0.38 * S, 0.22 * S, 0.08 * S);
    c.fill();
    c.stroke();
    c.lineWidth = 0.022 * S;
    c.beginPath();
    c.moveTo(-0.22 * S, my + 0.03 * S);
    c.lineTo(0.22 * S, my + 0.03 * S);
    for (const x of [-0.11, 0, 0.11]) {
      c.moveTo(x * S, my - 0.08 * S);
      c.lineTo(x * S, my + 0.14 * S);
    }
    c.stroke();
  } else if (mouth === 'pout') {
    c.beginPath();
    c.moveTo(-0.12 * S, my + 0.04 * S);
    c.quadraticCurveTo(-0.02 * S, my - 0.05 * S, 0.13 * S, my + 0.05 * S);
    c.stroke();
    c.beginPath();
    c.moveTo(-0.05 * S, my + 0.1 * S);
    c.lineTo(0.06 * S, my + 0.1 * S);
    c.stroke();
  } else if (mouth === 'sad') {
    c.beginPath();
    c.moveTo(-0.22 * S, my + 0.12 * S);
    c.quadraticCurveTo(0, my - 0.1 * S, 0.22 * S, my + 0.12 * S);
    c.stroke();
  } else {
    c.beginPath();
    c.moveTo(-0.16 * S, my + 0.03 * S);
    c.lineTo(0.16 * S, my + 0.02 * S);
    c.stroke();
  }
  c.restore();
  if (f.glasses) {
    c.save();
    c.translate(ox, oy);
    c.strokeStyle = '#2b2320';
    c.lineWidth = 0.05 * S;
    for (const s of [-1, 1]) {
      c.fillStyle = 'rgba(190,225,255,.28)';
      c.beginPath();
      c.roundRect(s * ex - 0.25 * S, ey - 0.2 * S, 0.5 * S, 0.42 * S, 0.14 * S);
      c.fill();
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-0.11 * S, ey - 0.02 * S);
    c.lineTo(0.11 * S, ey - 0.02 * S);
    c.stroke();
    c.restore();
  }
}

/* look = {hair, hairColor, shirt, collar, pants, tie, glasses, stache}
   pose = {lean, headTilt, headY, body:[x,y], armL:[ell,hand], armR:.., legL:[knie,fuss], legR:.., legs:false, face:{..}, wet, sweat} Koordinaten in Canvas-px relativ zur Koerpermitte */
export function drawFigure(c, look, pose) {
  c.clearRect(0, 0, W, H);
  c.save();
  const cx = 500 + (pose.body?.[0] || 0),
    cy = 860 + (pose.body?.[1] || 0);
  const bw = 236,
    bh = 335;
  c.translate(cx, cy + bh / 2);
  c.rotate(pose.lean || 0);
  c.translate(0, -bh / 2);
  // Beine
  const leg = (k, sx) => {
    const L = pose[k] || [
      [sx * 1.1, 300],
      [sx * 1.2, 455],
    ];
    const Q = [pose[k + '0'] || [sx, bh / 2 - 12], L[0], L[1]];
    Q.through = pose.px;
    limb(c, Q, pose.legW || 20);
    const d = pose.footDir ?? Math.sign(sx),
      a = -(pose.lean || 0) * (pose.px ? 1 : 0) + (pose[k + 'A'] || 0);
    limb(c, [L[1], [L[1][0] + d * 48 * Math.cos(a), L[1][1] + 9 + d * 48 * Math.sin(a)]], 21);
  };
  if (pose.legs !== false) {
    leg('legR', 48);
    if (!pose.frontLeg) leg('legL', -48);
  }
  const arm = (k, sx) => {
    const A = pose[k] || [
      [sx * 1.5, 30],
      [sx * 1.32, 150],
    ];
    const P = [pose[k + '0'] || [k === 'armL' && pose.elbow ? -34 : sx, -bh / 2 + (pose.elbow ? 30 : 62)], A[0], A[1]];
    P.elbow = pose.elbow;
    P.through = pose.px && !pose.elbow;
    limb(c, P, 21);
    hand(c, A[1], 21);
  };
  if (pose.backArm !== 'R') arm('armL', -bw / 2 + 16);
  if (pose.backArm === 'R' || pose.backArm === 'both') arm('armR', bw / 2 - 16);
  // Rumpf
  const body = () => {
    c.beginPath();
    c.moveTo(-bw * 0.4, -bh / 2);
    c.lineTo(bw * 0.4, -bh / 2);
    c.bezierCurveTo(bw * 0.56, -bh * 0.3, bw * 0.55, bh * 0.2, bw * 0.5, bh * 0.38);
    c.quadraticCurveTo(bw * 0.46, bh / 2, bw * 0.28, bh / 2);
    c.lineTo(-bw * 0.28, bh / 2);
    c.quadraticCurveTo(-bw * 0.46, bh / 2, -bw * 0.5, bh * 0.38);
    c.bezierCurveTo(-bw * 0.55, bh * 0.2, -bw * 0.56, -bh * 0.3, -bw * 0.4, -bh / 2);
    c.closePath();
  };
  body();
  c.lineWidth = 44;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  c.stroke();
  c.save();
  body();
  c.clip();
  c.fillStyle = look.shirt;
  c.fillRect(-bw, -bh, bw * 2, bh * 2);
  const g = c.createLinearGradient(-bw / 2, 0, bw / 2, 0);
  g.addColorStop(0, 'rgba(0,0,0,.10)');
  g.addColorStop(0.12, 'rgba(255,255,255,.12)');
  g.addColorStop(0.3, 'rgba(255,255,255,0)');
  g.addColorStop(0.62, 'rgba(0,0,0,0)');
  g.addColorStop(0.82, 'rgba(50,20,0,.34)');
  g.addColorStop(0.93, 'rgba(40,10,0,.20)');
  g.addColorStop(1, 'rgba(40,10,0,.10)');
  c.fillStyle = g;
  c.fillRect(-bw, -bh, bw * 2, bh * 2);
  c.fillStyle = look.pants || '#4a5266';
  c.fillRect(-bw, bh * 0.36, bw * 2, bh);
  if (look.belt) {
    c.fillStyle = look.belt;
    c.fillRect(-bw, bh * 0.29, bw * 2, bh * 0.085);
    c.fillStyle = INK;
    c.fillRect(-bw, bh * 0.285, bw * 2, 4);
    c.strokeStyle = '#f2c530';
    c.lineWidth = 7;
    c.strokeRect(-46, bh * 0.285, 34, 31);
  } else {
    c.fillStyle = INK;
    c.fillRect(-bw, bh * 0.35, bw * 2, 7);
  }
  if (look.jacket) {
    c.fillStyle = look.inner || '#fff';
    c.beginPath();
    c.moveTo(-34, -bh / 2 - 5);
    c.lineTo(34, -bh / 2 - 5);
    c.lineTo(8, 20);
    c.lineTo(-8, 20);
    c.fill();
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.stroke();
    c.beginPath();
    c.moveTo(0, 20);
    c.lineTo(0, bh * 0.31);
    c.stroke();
  }
  if (look.tie) {
    c.fillStyle = look.tie;
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(-12, -bh / 2 + 12);
    c.lineTo(12, -bh / 2 + 12);
    c.lineTo(15, -25);
    c.lineTo(0, 2);
    c.lineTo(-15, -25);
    c.closePath();
    c.fill();
    c.stroke();
  }
  if (look.buttons) {
    const bx = look.bx ?? -14;
    c.fillStyle = 'rgba(120,70,0,.35)';
    c.fillRect(bx - 13, -bh / 2, 26, 78);
    c.strokeStyle = INK;
    c.lineWidth = 4;
    c.strokeRect(bx - 13, -bh / 2 - 4, 26, 80);
    for (const y of [-0.4, -0.3]) {
      c.fillStyle = '#fff';
      c.beginPath();
      c.arc(bx, bh * y, 10, 0, 7);
      c.fill();
      c.stroke();
    }
  }
  if (look.stripe) {
    c.fillStyle = look.stripe;
    c.fillRect(-bw, -20, bw * 2, 46);
  }
  if (look.badge) {
    c.fillStyle = '#fff';
    c.strokeStyle = INK;
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(28, -bh * 0.22, 46, 34, 5);
    c.fill();
    c.stroke();
    c.fillStyle = '#2257c4';
    c.fillRect(34, -bh * 0.22 + 6, 34, 9);
  }
  if (pose.wet) {
    c.fillStyle = `rgba(10,20,60,${0.28 * pose.wet})`;
    c.fillRect(-bw, -bh, bw * 2, bh * 2);
  }
  c.restore();
  if (pose.sideBelt) {
    c.save();
    body();
    c.clip();
    c.fillStyle = '#33343f';
    c.strokeStyle = '#14131b';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(62, -bh / 2);
    c.lineTo(100, -bh / 2);
    c.bezierCurveTo(80, -20, 40, 60, 0, 130);
    c.lineTo(-44, 130);
    c.bezierCurveTo(10, 60, 50, -40, 62, -bh / 2);
    c.fill();
    c.stroke();
    c.fillRect(-140, 100, 290, 34);
    c.strokeRect(-140, 100, 290, 34);
    c.strokeStyle = '#c9c3b4';
    c.setLineDash([9, 7]);
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(80, -bh / 2);
    c.bezierCurveTo(64, -30, 25, 60, -20, 124);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#b9b3ae';
    c.strokeStyle = '#f1ede4';
    c.lineWidth = 5;
    c.beginPath();
    c.roundRect(-34, 98, 44, 36, 5);
    c.fill();
    c.stroke();
    c.restore();
    body();
  }
  if (pose.belt) {
    c.strokeStyle = '#23262c';
    c.lineWidth = 22;
    c.beginPath();
    c.moveTo(-bw * 0.4, -bh * 0.46);
    c.lineTo(bw * 0.4, bh * 0.34);
    c.stroke();
  }
  if (pose.frontLeg) leg('legL', -48);
  if (pose.backArm === 'R') arm('armL', -bw / 2 + 16);
  else if (pose.backArm !== 'both') arm('armR', bw / 2 - 16);
  if (pose.prop) pose.prop(c);
  // Kopf
  const R = 178;
  c.save();
  c.translate(pose.headX || 0, -bh / 2 - R * 0.8 + (pose.headY || 0));
  c.rotate(pose.headTilt || 0);
  const ball = () => {
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2,
        r = R * (1 + 0.012 * wob(i % 40)) * (1 + 0.02 * Math.cos(2 * a));
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.95);
    }
    c.closePath();
  };
  ball();
  c.fillStyle = '#fbf9f6';
  c.fill();
  c.save();
  ball();
  c.clip();
  const hg = c.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.4, -R * 0.12, -R * 0.12, R * 1.25);
  hg.addColorStop(0, 'rgba(120,110,150,0)');
  hg.addColorStop(0.62, 'rgba(120,110,150,.03)');
  hg.addColorStop(1, 'rgba(150,140,185,.62)');
  c.fillStyle = hg;
  c.fillRect(-2 * R, -2 * R, 4 * R, 4 * R);
  c.restore();
  c.lineWidth = 25;
  c.strokeStyle = INK;
  ball();
  c.stroke();
  face(c, R, { ...pose.face, glasses: look.glasses, stache: look.stache, hairColor: look.hairColor });
  // Haare
  c.save();
  ball();
  c.clip();
  c.save();
  c.scale(R, R);
  c.beginPath();
  HAIR[pose.hair || look.hair || 'side'](c);
  c.closePath();
  c.restore();
  c.save();
  c.fillStyle = look.hairColor;
  c.fill();
  c.clip();
  const h2 = c.createLinearGradient(-R, -R, R, 0);
  h2.addColorStop(0, 'rgba(255,255,255,.25)');
  h2.addColorStop(0.45, 'rgba(255,255,255,0)');
  h2.addColorStop(1, 'rgba(0,0,0,.4)');
  c.fillStyle = h2;
  c.fillRect(-2 * R, -2 * R, 4 * R, 4 * R);
  c.strokeStyle = 'rgba(30,8,4,.42)';
  c.lineWidth = 3;
  for (let i = -13; i < 14; i++) {
    const u = i / 13;
    c.beginPath();
    c.moveTo(u * R * 0.35 + wob(i + 40) * 20, -R * (1.02 - Math.abs(u) * 0.1));
    c.quadraticCurveTo(u * R * 0.8, -R * (0.8 - Math.abs(u) * 0.2), u * R * 1.02 + wob(i + 9) * 16, -R * (0.36 - Math.abs(u) * 0.2));
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,255,255,.75)';
  c.lineWidth = 6;
  c.lineCap = 'round';
  c.beginPath();
  c.ellipse(0, 0, R * 0.9, R * 0.87, 0, -3.0, -1.95);
  c.stroke();
  if (look.hair === 'dale') {
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(R * 0.36, -R * 0.72);
    c.quadraticCurveTo(R * 0.5, -R * 0.6, R * 0.5, -R * 0.36);
    c.stroke();
  }
  c.restore();
  c.save();
  c.scale(R, R);
  c.beginPath();
  HAIR[pose.hair || look.hair || 'side'](c);
  c.closePath();
  c.restore();
  c.lineWidth = 11;
  c.strokeStyle = INK;
  c.lineJoin = 'round';
  c.stroke();
  c.restore();
  ball();
  c.lineWidth = 25;
  c.stroke();
  if (look.hat) look.hat(c, R);
  const drop = (x, y, s) => {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.beginPath();
    c.moveTo(0, -30);
    c.bezierCurveTo(6, -10, 20, 0, 20, 14);
    c.arc(0, 14, 20, 0, Math.PI);
    c.bezierCurveTo(-20, 0, -6, -10, 0, -30);
    c.fillStyle = '#8fd0f5';
    c.fill();
    c.lineWidth = 6;
    c.strokeStyle = '#214a72';
    c.stroke();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(-6, 12, 5, 0, 7);
    c.fill();
    c.restore();
  };
  if (pose.sweat) drop(R * (pose.sweat > 0 ? 0.62 : -0.6), -R * 0.34, 1.0);
  if (pose.wet) {
    const t = pose.t || 0;
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.9 + i * 0.37) % 1;
      const a = -2.5 + i * 0.5;
      drop(Math.cos(a) * R * 0.9 + i * 5, Math.sin(a) * R * 0.5 + k * R * 0.95, 0.5 * (1 - 0.5 * k));
    }
  }
  c.restore();
  c.restore();
}

// Rechnet Bildpunkte (720x1280) in Figurkoordinaten um. b = Rumpfunterkante im Bild, s = Pixel je Canvas-Einheit
export const local = (b, s, lean) => (x, y) => {
  const dx = (x - b[0]) / s,
    dy = (y - b[1]) / s,
    c = Math.cos(-lean),
    n = Math.sin(-lean);
  return [dx * c - dy * n, dx * n + dy * c + 167.5];
};
export class Figure {
  constructor(look, { tint = 0xffffff, scale = 1, shadow = true } = {}) {
    this.look = look;
    this.cv = document.createElement('canvas');
    this.cv.width = W;
    this.cv.height = H;
    this.ctx = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(W * PX, H * PX);
    geo.translate(0, (H * PX) / 2 - (H - 1448 - 118 * 0) * PX * 0 - 52 * PX * 0, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, color: tint, fog: true });
    this.plane = new THREE.Mesh(geo, this.mat);
    this.plane.renderOrder = 2;
    this.plane.userData.kind = 'figure';
    // Schuhsohle liegt bei y = 860+165+... -> 1412 px
    this.plane.position.y = -(H - (860 + 335 / 2 + 455 - 335 / 2 + 14)) * PX;
    this.plane.castShadow = shadow;
    this.plane.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.tex,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    this.g = new THREE.Group();
    this.g.add(this.plane);
    this.g.scale.setScalar(scale);
  }
  pose(p) {
    drawFigure(this.ctx, this.look, p);
    this.tex.needsUpdate = true;
  }
  // stellt die Figur so auf den Boden, dass Canvas-Punkt (cx,row) auf Bildpunkt (px,py) liegt
  put(cam, px, py, s, row, cx = 500) {
    cam.updateMatrixWorld();
    const d = new THREE.Vector3(px / 360 - 1, 1 - py / 640, 0.5).unproject(cam).sub(cam.position).normalize();
    const t = (-cam.position.y / d.y) * (this.pull || 1);
    const f = new THREE.Vector3();
    cam.getWorldDirection(f);
    const dep = t * d.dot(f),
      h = 640 / Math.tan((cam.fov * Math.PI) / 360);
    this.g.position.copy(cam.position).addScaledVector(d, t);
    this.g.scale.setScalar((s * dep) / (h * PX));
    this.plane.position.set(-(cx - 500) * PX, -(H - row) * PX, 0);
  }
  faceCam(cam, max = 9) {
    const p = new THREE.Vector3();
    this.g.getWorldPosition(p);
    const a = Math.atan2(cam.position.x - p.x, cam.position.z - p.z);
    let par = 0;
    let o = this.g.parent;
    while (o) {
      par += o.rotation.y;
      o = o.parent;
    }
    this.g.rotation.y = a - par + (this.turn || 0);
  }
}
