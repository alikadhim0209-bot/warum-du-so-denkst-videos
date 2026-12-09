// Flache 2D-Figuren (Zeichnung aus dem 2D-Rig) als Aufsteller in der 3D-Welt.
// Gleiche Bedienung wie char.js: at(x, y, z, ry).set(pose); die Pose (Gelenkwinkel) wird in die Bildebene projiziert.
import { THREE, clamp, grp } from './lib.js';
import { figure as draw2d, crawl as crawl2d, LOOK as LOOK2 } from '/src2d/schwester/rig.js';

const PX = 210, X0 = 1.7, Y0 = 0.3, WM = 3.4, HM = 3.7, TH = 0.45, SH = 0.45, FT = 0.07, UA = 0.29, FA = 0.26;
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

export class Fig {
  constructor(look, parent) {
    this.L = LOOK2[look]; this.root = grp(parent); this.o = {}; this.ry = 0;
    this.cv = document.createElement('canvas'); this.cv.width = Math.round(WM * PX); this.cv.height = Math.round(HM * PX); this.ctx = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const m = new THREE.MeshLambertMaterial({ map: this.tex, emissiveMap: this.tex, emissive: 0xffffff, emissiveIntensity: 0.22, alphaTest: 0.5, side: THREE.DoubleSide });
    const g = new THREE.PlaneGeometry(WM, HM); g.translate(0, HM / 2 - Y0, 0);
    this.mesh = new THREE.Mesh(g, m); this.mesh.castShadow = true; this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.root.add(this.mesh); this.root.visible = false;
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.ry = ry; this.root.visible = true; return this; }
  set(o) { this.o = o; return this; }
  // vor dem Rendern: Ansicht waehlen (vorn / Seite / hinten), Pose projizieren, zeichnen
  update(cam, t) {
    const o = this.o, P0 = this.root.position, dx = cam.position.x - P0.x, dz = cam.position.z - P0.z, dl = Math.hypot(dx, dz) || 1;
    const lie = o.pitch != null && o.pitch < -1, crawl = o.pitch != null && o.pitch > 1;
    const rgt = [dz / dl, -dx / dl], a = wrap(this.ry - Math.atan2(dx, dz));
    let face = Math.abs(a) < 0.75 ? 'f' : Math.abs(a) > 2.4 ? 'b' : 's'; if (lie || crawl) face = 'f';
    const cs = Math.cos(this.ry), sn = Math.sin(this.ry), fwU = sn * rgt[0] + cs * rgt[1], flip = face === 's' && fwU < 0;
    // Figur-lokal (xf seitlich, zf nach vorn) -> Bild-x
    const U = (xf, zf) => (face === 's' ? zf : (xf * cs + zf * sn) * rgt[0] + (-xf * sn + zf * cs) * rgt[1]);
    const n = o.n || 0, legs = o.legs || [[0, 0], [0, 0]], arms = o.arms || [[0, 0.06, 0.12], [0, 0.06, 0.12]], shn = SH * (1 + n * 0.1);
    let need = 0; for (const [la, lk, ab = 0] of legs) need = Math.max(need, 0.04 + (TH * Math.cos(la) + shn * Math.cos(la - lk)) * Math.cos(ab) + FT);
    const hipY = o.hipY != null ? o.hipY : need;
    const feet = [null, null], hands = [null, null]; let minSole = 9;
    legs.forEach(([la, lk, ab = 0], i) => { const s = i ? -1 : 1, sole = Math.max(0, hipY - 0.04 - (TH * Math.cos(la) + shn * Math.cos(la - lk)) * Math.cos(ab) - FT), zf = TH * Math.sin(la) + shn * Math.sin(la - lk), xf = s * (0.1 + Math.sin(ab) * 0.9); const idx = face === 's' ? i : (U(s, 0) < 0 ? 0 : 1); feet[idx] = [U(xf, zf), sole]; minSole = Math.min(minSole, sole); });
    const fl = 1 + n * 1.1;
    arms.forEach(([sw, ab = 0.06, e = 0.12], i) => { const s = i ? -1 : 1, ca = Math.cos(ab), sa = Math.sin(ab); const hx = s * (0.2 + sa * (UA + FA * fl)), hy = hipY + 0.47 - ca * (UA * Math.cos(sw) + FA * fl * Math.cos(sw + e)), hz = ca * (UA * Math.sin(sw) + FA * fl * Math.sin(sw + e)); const idx = face === 's' ? i : (U(s, 0) < 0 ? 0 : 1); hands[idx] = [U(hx, hz), hy]; });
    const P = { face, hip: [0, hipY], lean: face === 's' ? (o.lean || 0) : (o.sway || 0), feet, hands, rawHands: true, t, neck: n, mouth: o.mouth || 0, tilt: ((o.head && o.head[2]) || 0) + (o.neckBend || 0) * 0.5,
      head: { brow: o.brow || 0, open: n < 0.08 ? (o.mouth || 0) : 0, blink: o.blink, tears: o.tears, smile: o.smile, look: o.look }, gun: o.gun, flash: o.flash, baton: o.baton, batonAng: o.batonAng, blood: o.blood, burn: o.burn };
    if (face !== 's') { const ext = (hipY - 0.09 - minSole) / 0.92; if (ext < 0.9) P.legK = Math.max(0.3, ext); }
    const c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height);
    c.translate(X0 * PX, this.cv.height - Y0 * PX); c.scale(PX * (flip ? -1 : 1), -PX);
    if (crawl) crawl2d(c, t, { speed: o.speed || 0.001, mouth: o.mouth, blood: o.blood, burn: o.burn }); else draw2d(c, P, this.L);
    this.tex.needsUpdate = true;
    if (lie) { this.mesh.rotation.set(-Math.PI / 2, 0, this.ry + Math.PI); this.mesh.position.set(0, 0.04 - Y0 * 0, 0); this.mesh.geometry !== Fig.flat && 0; }
    else { this.mesh.rotation.set(0, Math.atan2(dx, dz), 0); this.mesh.position.set(0, 0, 0); }
  }
}
