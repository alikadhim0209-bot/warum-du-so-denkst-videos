// Figuren mit Gelenk-Skelett: Mensch (Polizei, Lena, Kind) und Wesen (langer Hals, lange Unterarme, Klauen).
// Figur steht mit den Fuessen auf y = 0 und schaut nach +z.
import { THREE, clamp, lerp, grp, canvasTex } from './lib.js';

export const LOOK = {
  cop: { kind: 'cop', skin: 0xc79a7a, torso: 0x1d2536, arm: 0x1d2536, leg: 0x171c29, shoe: 0x0a0b0e, hair: 0x2a1c14 },
  cop2: { kind: 'cop', skin: 0x9c7254, torso: 0x1d2536, arm: 0x1d2536, leg: 0x171c29, shoe: 0x0a0b0e, hair: 0x111013 },
  lena: { kind: 'lena', skin: 0xc9a58b, torso: 0xb3271f, arm: 0x3a3f4b, leg: 0x26344d, shoe: 0xd9d6cf, hair: 0x0f0f12 },
  kid: { kind: 'kid', skin: 0xcfa884, torso: 0x2f5d49, arm: 0x2f5d49, leg: 0x20242c, shoe: 0xd8d8d8, hair: 0x2a1c14, scale: 0.84 },
};
const TH = 0.45, SH = 0.45, FT = 0.07, UA = 0.29, FA = 0.26, PALE = new THREE.Color(0xd9d6c8), BONE = new THREE.Color(0xa59c8c), CHAR = new THREE.Color(0x0d0a09);
let CHECK = null;
function checker() { return CHECK || (CHECK = canvasTex(144, 32, (g) => { for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#e9e9e4' : '#0b0d12'; g.fillRect(i * 8, j * 16, 8, 16); } })); }

export class Figure {
  constructor(look, parent) {
    const L = this.L = look; this.mats = [];
    const m = (c, o = {}) => { const x = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, flatShading: true, ...o }); x.userData.base = new THREE.Color(c); this.mats.push(x); return x; };
    const M = this.M = { skin: m(L.skin), fore: m(L.kind === 'lena' ? L.skin : L.arm), torso: m(L.torso), arm: m(L.arm), leg: m(L.leg), shoe: m(L.shoe), hair: m(L.hair), dark: m(0x08080a), white: m(0xf1ede4), blood: m(0x7c0d12, { roughness: 0.4 }), bone: m(0xb8b09c), face: m(L.skin) };
    const mesh = (geo, mt, par, x = 0, y = 0, z = 0) => { const me = new THREE.Mesh(geo, mt); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; par.add(me); return me; };
    const limb = (len, r1, r2, mt, par) => { const g = new THREE.CylinderGeometry(r1, r2, len, 7); g.translate(0, -len / 2, 0); return mesh(g, mt, par); };
    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), S = (r, d = 1) => new THREE.IcosahedronGeometry(r, d);
    this.root = grp(parent); this.root.scale.setScalar(L.scale || 1);
    this.body = grp(this.root, 0, 0.97, 0);
    mesh(B(0.33, 0.17, 0.21), M.leg, this.body, 0, 0.0, 0);
    this.legs = [1, -1].map((s) => {
      const hip = grp(this.body, s * 0.09, -0.04, 0); limb(TH, 0.082, 0.062, M.leg, hip);
      const knee = grp(hip, 0, -TH, 0); const shin = limb(SH, 0.06, 0.045, M.leg, knee); mesh(S(0.062), M.leg, knee);
      const ankle = grp(knee, 0, -SH, 0); mesh(B(0.1, FT, 0.25), M.shoe, ankle, 0, -FT / 2, 0.06);
      return { hip, knee, ankle, shin };
    });
    this.spine = grp(this.body, 0, 0.07, 0);
    const chestG = new THREE.CylinderGeometry(0.2, 0.165, 0.5, 8); chestG.scale(1, 1, 0.6); this.chest = mesh(chestG, M.torso, this.spine, 0, 0.25, 0);
    if (L.kind === 'cop') { mesh(B(0.35, 0.05, 0.225), M.dark, this.spine, 0, 0.0, 0); mesh(B(0.05, 0.05, 0.02), m(0xc9a94a, { metalness: 0.6, roughness: 0.4 }), this.spine, -0.09, 0.36, 0.115); mesh(B(0.1, 0.03, 0.02), M.white, this.spine, 0.09, 0.36, 0.113); mesh(B(0.07, 0.12, 0.06), M.dark, this.spine, -0.2, -0.06, 0.02); }
    if (L.kind === 'lena') { mesh(B(0.13, 0.5, 0.235), M.arm, this.spine, 0, 0.26, 0.0); mesh(B(0.085, 0.045, 0.02), M.white, this.spine, -0.1, 0.33, 0.118); mesh(B(0.06, 0.008, 0.022), M.dark, this.spine, -0.1, 0.33, 0.118); }
    if (L.kind === 'kid') mesh(B(0.2, 0.1, 0.03), m(0x274d3d), this.spine, 0, 0.1, 0.115);
    this.ribs = [0, 1, 2, 3].map((i) => { const r = mesh(B(0.3, 0.014, 0.25), M.dark, this.spine, 0, 0.12 + i * 0.07, 0); r.visible = false; return r; });
    this.bloodT = [[0.06, 0.3, 0.12], [-0.08, 0.2, 0.125], [0.02, 0.12, 0.12], [-0.03, 0.38, 0.115], [0.1, 0.16, 0.11]].map(([x, y, z], i) => { const b = mesh(S(0.035 + (i % 2) * 0.015, 0), M.blood, this.spine, x, y, z); b.scale.set(1, 1.6, 0.3); b.visible = false; return b; });
    this.arms = [1, -1].map((s) => {
      const sh = grp(this.spine, s * 0.235, 0.45, 0); mesh(S(0.062), M.arm, sh); limb(UA, 0.055, 0.045, M.arm, sh);
      const el = grp(sh, 0, -UA, 0); const fore = limb(FA, 0.043, 0.034, M.fore, el); mesh(S(0.045), M.arm, el);
      const hand = grp(el, 0, -FA, 0); mesh(B(0.075, 0.1, 0.035), M.skin, hand, 0, -0.045, 0);
      const claws = [-1.5, -0.5, 0.5, 1.5].map((f) => { const g = new THREE.ConeGeometry(0.011, 0.2, 5); g.translate(0, -0.1, 0); const c = mesh(g, M.bone, hand, f * 0.02, -0.09, 0); c.rotation.z = f * 0.12; c.visible = false; return c; });
      return { sh, el, fore, hand, claws, s };
    });
    // Waffe / Schlagstock in der rechten Hand (arms[1])
    const rh = this.arms[1].hand; this.gun = grp(rh, 0, -0.07, 0.02); mesh(B(0.03, 0.045, 0.1), M.dark, this.gun, 0, -0.01, -0.035); mesh(B(0.032, 0.2, 0.045), M.dark, this.gun, 0, -0.08, 0.02);
    this.flash = mesh(new THREE.ConeGeometry(0.07, 0.3, 6), new THREE.MeshBasicMaterial({ color: 0xffe9a0 }), this.gun, 0, -0.33, 0.02); this.flash.rotation.x = Math.PI; this.gun.visible = false;
    const bg = new THREE.CylinderGeometry(0.017, 0.017, 0.55, 6); bg.translate(0, 0.2, 0); this.baton = mesh(bg, M.dark, rh, 0, -0.06, 0); this.baton.rotation.x = Math.PI / 2; this.baton.visible = false;
    // Hals + Kopf
    this.neckJ = grp(this.spine, 0, 0.5, 0);
    const ng = new THREE.CylinderGeometry(0.04, 0.05, 1, 7); ng.translate(0, 0.5, 0); this.neck = mesh(ng, M.skin, this.neckJ);
    this.neck2J = grp(this.neckJ, 0, 0.08, 0); this.neck2 = mesh(ng, M.skin, this.neck2J); this.neck2.visible = false;
    this.headJ = grp(this.neck2J, 0, 0, 0); const H = this.head = grp(this.headJ, 0, 0.1, 0.01);
    const skG = S(0.115, 2); skG.scale(0.88, 1.08, 0.95); this.skull = mesh(skG, M.face, H);
    this.jaw = mesh(S(0.062, 2), M.face, H, 0, -0.07, 0.028); this.jaw.scale.set(1, 0.75, 1);
    mesh(S(0.022, 0), M.skin, H, 0.1, 0, 0); mesh(S(0.022, 0), M.skin, H, -0.1, 0, 0);
    const nose = mesh(new THREE.ConeGeometry(0.018, 0.05, 4), M.face, H, 0, -0.005, 0.112); nose.rotation.x = 1.2;
    this.eyes = [1, -1].map((s) => { const g = grp(H, s * 0.04, 0.02, 0.092); const w = mesh(S(0.02, 1), M.white, g); w.scale.set(1, 0.62, 0.5); const ir = mesh(S(0.0095, 1), M.dark, g, 0, 0, 0.008); ir.scale.z = 0.5; const so = mesh(S(0.03, 1), M.dark, g, 0, 0, -0.002); so.scale.set(1, 1.3, 0.5); so.visible = false; const pin = mesh(S(0.005, 0), new THREE.MeshBasicMaterial({ color: 0xffe9e0 }), g, 0, 0, 0.016); pin.visible = false; const tear = mesh(B(0.007, 0.09, 0.004), M.dark, g, 0, -0.06, 0.004); tear.visible = false; return { g, w, ir, so, pin, tear, s }; });
    this.brows = [1, -1].map((s) => mesh(B(0.05, 0.011, 0.012), M.hair, H, s * 0.04, 0.052, 0.1));
    this.mouth = mesh(S(0.03, 1), new THREE.MeshBasicMaterial({ color: 0x1a0608 }), H, 0, -0.062, 0.088); this.lip = mesh(B(0.055, 0.008, 0.01), m(L.kind === 'lena' ? 0x8e3a36 : 0x7a4f40), H, 0, -0.062, 0.104);
    this.teeth = [0, 1].map((j) => { const g = grp(H, 0, 0, 0.1); for (let i = -2; i <= 2; i++) { const c = mesh(new THREE.ConeGeometry(0.006, 0.026, 4), M.white, g, i * 0.013, 0, 0); if (!j) c.rotation.x = Math.PI; } g.visible = false; return g; });
    this.tears = [1, -1].map((s) => { const x = mesh(B(0.008, 0.07, 0.004), new THREE.MeshBasicMaterial({ color: 0xbfd7f0 }), H, s * 0.045, -0.03, 0.1); x.visible = false; return x; });
    // Haare / Muetze
    const capG = new THREE.SphereGeometry(0.119, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.44); capG.scale(0.92, 1.08, 1); const hc = mesh(capG, M.hair, H, 0, 0.012, -0.008); hc.rotation.x = -0.42;
    if (L.kind === 'lena') {
      this.hairBack = mesh(B(0.2, 0.42, 0.05), M.hair, H, 0, -0.17, -0.085);
      this.strands = [1, -1].map((s) => mesh(B(0.035, 0.36, 0.09), M.hair, H, s * 0.105, -0.13, -0.01));
      this.fringe = [[-0.03, 0.2], [0.05, 0.26], [0.075, 0.16]].map(([x, l]) => { const g = B(0.012, 1, 0.006); g.translate(0, -0.5, 0); const f = mesh(g, M.hair, H, x, 0.1, 0.1); f.userData.l = l; f.visible = false; return f; });
    }
    if (L.kind === 'cop') { const c = grp(H, 0, 0.085, 0); mesh(new THREE.CylinderGeometry(0.13, 0.118, 0.05, 12), M.dark, c, 0, 0.045, 0); mesh(new THREE.CylinderGeometry(0.119, 0.119, 0.034, 14, 1, true), new THREE.MeshStandardMaterial({ map: checker(), roughness: 0.8 }), c, 0, 0.004, 0); mesh(B(0.16, 0.012, 0.09), M.dark, c, 0, -0.008, 0.12); mesh(B(0.03, 0.03, 0.01), m(0xc9a94a, { metalness: 0.6, roughness: 0.4 }), c, 0, 0.045, 0.128); }
    this.set({});
  }
  at(x, y, z, ry = 0) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, 0); this.root.visible = true; return this; }
  face(x, z) { this.root.rotation.y = Math.atan2(x - this.root.position.x, z - this.root.position.z); return this; }
  // o: {legs:[[a,k],[a,k]], arms:[[swing,abd,elbow,twist],..], lean, pitch, roll, hipY, twist, head:[yaw,pitch,roll],
  //     n: Verwandlung 0..1, mouth 0..1, brow -1..1, blink, tears, smile, blood, burn, gun, flash, baton, ribs}
  set(o) {
    const n = this.n = o.n || 0, legs = o.legs || [[0, 0], [0, 0]], arms = o.arms || [[0, 0.06, 0.12], [0, 0.06, 0.12]];
    const shn = SH * (1 + n * 0.1); let need = 0;
    this.legs.forEach((l, i) => { const [a, k, ab = 0] = legs[i]; l.hip.rotation.set(-a, 0, (i ? -1 : 1) * ab); l.knee.rotation.x = k; l.shin.scale.y = 1 + n * 0.1; l.ankle.position.y = -shn; l.ankle.rotation.x = o.flat === false ? 0 : -(k - a) * 0.0 + (a - k) * 1; need = Math.max(need, 0.04 + TH * Math.cos(a) * Math.cos(ab) + shn * Math.cos(a - k) * Math.cos(ab) + FT); });
    this.body.position.y = o.hipY != null ? o.hipY : need; this.body.rotation.set(o.pitch || 0, o.twist || 0, o.roll || 0);
    this.spine.rotation.set(o.lean || 0, o.turn || 0, o.sway || 0);
    this.arms.forEach((a, i) => { const [sw, ab = 0.06, e = 0.12, tw = 0] = arms[i]; a.sh.rotation.set(-sw, tw * a.s, a.s * ab); a.el.rotation.x = -e; a.fore.scale.y = 1 + n * 1.1; a.hand.position.y = -FA * (1 + n * 1.1); a.claws.forEach((c) => { c.visible = n > 0.3; c.scale.setScalar(0.5 + n * 0.7); }); });
    // Hals
    const nl = 0.08 + n * 0.55, bend = (o.neckBend || 0) + n * 0.22;
    this.neck.scale.set(1 - n * 0.3, n > 0.02 ? nl * 0.5 : nl, 1 - n * 0.3); this.neckJ.rotation.set(n * -0.1, 0, -bend * 0.5);
    this.neck2.visible = n > 0.02; this.neck2J.position.y = n > 0.02 ? nl * 0.5 : nl; this.neck2J.rotation.z = bend; this.neck2.scale.set(1 - n * 0.3, nl * 0.5, 1 - n * 0.3); this.headJ.position.y = n > 0.02 ? nl * 0.5 : 0;
    const hd = o.head || [0, 0, 0]; this.headJ.rotation.set(-(hd[1] || 0) + n * 0.1, hd[0] || 0, (hd[2] || 0) - bend * 0.5, 'YXZ');
    // Gesicht
    const mo = o.mouth || 0, br = o.brow || 0, st = 1 + n * 0.22;
    this.skull.scale.set(1, st, 1); this.jaw.position.y = -0.07 - n * 0.02 - mo * (0.03 + n * 0.13); this.jaw.scale.set(1 - n * 0.15, 0.75 + mo * n * 0.5, 1);
    const mh = 0.1 + mo * (0.9 + n * 3.2); this.mouth.scale.set(1 + mo * 0.25, mh, 0.6); this.mouth.position.y = -0.062 - mo * (0.012 + n * 0.07); this.mouth.visible = mo > 0.04; this.lip.visible = mo <= 0.04 && n < 0.3; this.lip.rotation.z = 0; this.lip.scale.x = 1 + (o.smile || 0) * 0.3;
    this.teeth.forEach((g, j) => { g.visible = n > 0.3 && mo > 0.15; g.position.y = this.mouth.position.y + (j ? -1 : 1) * 0.03 * mh * 0.82; });
    this.eyes.forEach((e) => { const hum = n < 0.25; e.w.visible = e.ir.visible = hum; e.so.visible = e.pin.visible = !hum; e.tear.visible = n > 0.5; e.g.position.x = e.s * (0.04 + n * 0.022); e.w.scale.y = o.blink ? 0.08 : 0.62 * (1 + Math.max(0, -br) * 0.35); e.ir.scale.y = o.blink ? 0.1 : 1; e.ir.position.x = (o.look || 0) * 0.006; e.so.scale.set(1 + n * 0.25, 1.2 + n * 0.5, 0.5); });
    this.brows.forEach((b, i) => { const s = i ? -1 : 1; b.visible = n < 0.6; b.rotation.z = s * (br * 0.32 - n * 0.5); b.position.y = 0.052 + Math.max(0, -br) * 0.008; });
    this.tears.forEach((x) => { x.visible = !!o.tears; });
    if (this.L.kind === 'lena') { const c = this.M.face.color; c.copy(this.M.face.userData.base).lerp(PALE, clamp(n * 1.5)); this.M.fore.color.copy(this.M.fore.userData.base).lerp(BONE, n); this.M.skin.color.copy(this.M.skin.userData.base).lerp(BONE, n); this.hairBack.scale.y = 1 + n * 0.5; this.hairBack.position.y = -0.17 - n * 0.1; this.strands.forEach((s) => { s.scale.y = 1 + n * 0.7; s.position.y = -0.13 - n * 0.12; }); this.fringe.forEach((f) => { f.visible = n > 0.4; f.scale.y = f.userData.l * (0.5 + n); }); }
    this.ribs.forEach((r) => { r.visible = n > 0.55; });
    this.bloodT.forEach((b) => { b.visible = !!o.blood; });
    this.gun.visible = !!o.gun; this.flash.visible = !!o.flash; this.baton.visible = !!o.baton;
    const burn = o.burn || 0; if (burn !== this._burn) { this._burn = burn; for (const x of this.mats) if (x !== this.M.blood) { if (burn) x.color.copy(x.userData.base).lerp(CHAR, burn); else if (x !== this.M.face && x !== this.M.fore && x !== this.M.skin) x.color.copy(x.userData.base); } }
    return this;
  }
}
const PI = Math.PI;
export const POSE = {
  stand: (t = 0) => ({ legs: [[0, 0, 0.03], [0, 0, 0.03]], arms: [[0.02 + Math.sin(t * 1.3) * 0.01, 0.07, 0.14], [-0.02, 0.07, 0.14]], lean: 0.01 + Math.sin(t * 1.7) * 0.006 }),
  // ph: Schrittphase (ca. 4 rad pro Meter bei amp 1), amp 1 gehen, 1.6 rennen
  walk: (ph, amp = 1) => {
    const leg = (p) => [0.42 * amp * Math.sin(p), Math.min(1.5, amp * 1.0 * Math.max(0, Math.cos(p + 0.7)) ** 1.3 + 0.06)];
    const run = Math.max(0, amp - 1), arm = (p) => [-0.5 * amp * Math.sin(p), 0.08, 0.25 + run * 1.3 + 0.2 * amp * Math.max(0, -Math.sin(p))];
    return { legs: [leg(ph), leg(ph + PI)], arms: [arm(ph), arm(ph + PI)], lean: 0.03 + run * 0.22, sway: Math.sin(ph) * 0.02, turn: Math.sin(ph) * 0.08 * amp };
  },
  // Pistole beidhaendig im Anschlag, ph: kleine Schritte beim Vorruecken (0 = stehen)
  aim: (kick = 0, ph = null, up = 0) => {
    const legs = ph == null ? [[0.12, 0.05, 0.04], [-0.14, 0.02, 0.04]] : [[0.16 * Math.sin(ph), 0.35 * Math.max(0, Math.cos(ph + 0.7)) + 0.04], [0.16 * Math.sin(ph + PI), 0.35 * Math.max(0, Math.cos(ph + PI + 0.7)) + 0.04]];
    return { legs, arms: [[1.45 + up + kick * 0.12, -0.32, 0.12, 0], [1.5 + up + kick * 0.12, -0.26, 0.05, 0]], lean: 0.06 - kick * 0.03, gun: 1, flash: kick > 0.55, brow: 0.6 };
  },
  kneel: () => ({ legs: [[1.5, 1.6], [0.1, 1.65]], hipY: 0.62, arms: [[0.3, 0.1, 0.5], [0.3, 0.1, 0.5]], lean: 0.1 }),
  sit: () => ({ legs: [[1.5, 0.1], [1.5, 0.1]], hipY: 0.14, arms: [[0.6, 0.2, 0.4], [0.6, 0.2, 0.4]], lean: -0.15 }),
  // auf allen Vieren (Wesen): Rumpf waagrecht, Knie hoch
  crawl: (ph = 0) => ({ pitch: 1.35, hipY: 0.62, legs: [[1.9 + Math.sin(ph) * 0.3, 2.0, 0.5], [1.9 - Math.sin(ph) * 0.3, 2.0, 0.5]], arms: [[1.15 + Math.sin(ph + PI) * 0.35, 0.5, 0.5], [1.15 + Math.sin(ph) * 0.35, 0.5, 0.5]], lean: -0.1, head: [0, 0.9, 0] }),
  lie: () => ({ pitch: -1.5, hipY: 0.13, legs: [[0.1, 0.15, 0.12], [-0.05, 0.4, 0.2]], arms: [[0.4, 0.9, 0.3], [-0.2, 0.6, 0.8]], head: [0.5, 0, 0] }),
};
