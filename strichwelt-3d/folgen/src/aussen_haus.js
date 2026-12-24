// Aussenorte, Teil Haus: Holzhaus mit weisser Verschalung, Giebelgarage mit rundem Lueftungsgitter, Veranda, Haustuer, Rolltor.
// Lokales System: Strasse liegt vorn bei +z, Garagenfront bei z=0, Boden y=0. Garage rechts (x 0.2..6.6), Wohnhaus links (x -9.2..0.6).
import * as THREE from 'three';
import { newId, rng, clamp, lerp } from './engine.js';
import { Bau, tafel } from './aussen_bau.js';

export const TOR = { x: 3.4, b: 4.9, h: 2.36 }, TUER = { x: -1.55, b: 1.02, h: 2.12, y: 0.34, z: -3.6 };

// Satteldach, First laengs x von x0 bis x1, Mitte zm, halbe Tiefe halb, Traufhoehe y
export function dach(B, { x0, x1, zm, halb, y, steig = 0.62, ueber = 0.42, seiten = 0.38, c = 0x8f8688, dicke = 0.13, rand = 0xffffff, unten = 0xdfe6e2 }) {
  const w = Math.atan(steig), a = halb + ueber, L = a / Math.cos(w), xm = (x0 + x1) / 2, lx = x1 - x0 + 2 * seiten, id = newId();
  for (const s of [-1, 1]) {
    B.in({ p: [xm, y + halb * steig, zm], r: [s * w, 0, 0] }, () => {
      B.kasten('schindel', [lx, dicke, L], [0, dicke / 2 + 0.05, (s * L) / 2], { c, id });
      B.kasten('farbe', [lx - 0.02, 0.05, L - 0.02], [0, 0.03, (s * L) / 2], { c: unten });
      for (const e of [-1, 1]) B.kasten('farbe', [0.07, 0.27, L + 0.03], [e * (lx / 2 + 0.02), -0.02, (s * L) / 2], { c: rand }); // Ortgangbretter
    });
    const zt = zm + s * a, yt = y - ueber * steig;
    B.kasten('farbe', [lx + 0.06, 0.2, 0.05], [xm, yt - 0.04, zt], { c: rand }); // Traufbrett
    B.kasten('farbe', [lx + 0.02, 0.11, 0.12], [xm, yt + 0.06, zt + s * 0.07], { c: rand }); // Rinne
    B.kasten('farbe', [lx - 0.1, 0.03, a - halb], [xm, yt - 0.12, zm + s * (halb + ueber / 2)], { c: unten }); // Untersicht
  }
  B.kasten('schindel', [lx + 0.02, 0.09, 0.3], [xm, y + halb * steig + 0.19, zm], { c: new THREE.Color(c).multiplyScalar(0.8) }); // First
}

export function fenster(B, x, y, z, b, h, { laden, licht = 0, quer = 1, laengs = 1, rahmen = 0xffffff, sims = true, seed = 1, glas = 0x46566e } = {}) {
  B.kasten('farbe', [b + 0.22, h + 0.22, 0.07], [x, y, z + 0.035], { c: rahmen });
  if (licht) {
    B.kasten('leucht', [b, h, 0.02], [x, y, z + 0.075], { c: licht === 2 ? 0xffb35c : 0xffcf83, l: 1.35, farbe: undefined });
    const R = rng(seed * 77); // Vorhang als dunklere Bahnen
    for (const s of [-1, 1]) B.kasten('leucht', [b * (0.16 + R() * 0.12), h, 0.012], [x + s * b * 0.4, y, z + 0.09], { c: 0xe08a3e, l: 0.9, tag: 0x7288a8 });
  } else {
    B.kasten('glas', [b, h, 0.02], [x, y, z + 0.075], { c: glas });
    B.profil('glas', [[x - b * 0.42, y - h * 0.5], [x - b * 0.12, y - h * 0.5], [x + b * 0.42, y + h * 0.5], [x + b * 0.12, y + h * 0.5]], 0.004, { p: [0, 0, z + 0.086], c: 0x8fa6c4, id: 0 });
  }
  for (let i = 1; i <= laengs; i++) B.kasten('farbe', [0.045, h, 0.03], [x - b / 2 + (b * i) / (laengs + 1), y, z + 0.1], { c: rahmen });
  for (let i = 1; i <= quer; i++) B.kasten('farbe', [b, 0.05, 0.03], [x, y - h / 2 + (h * i) / (quer + 1), z + 0.1], { c: rahmen });
  if (sims) B.kasten('farbe', [b + 0.34, 0.07, 0.16], [x, y - h / 2 - 0.12, z + 0.08], { c: rahmen });
  if (laden !== undefined) for (const s of [-1, 1]) { const lx = x + s * (b / 2 + 0.11 + 0.21); B.kasten('farbe', [0.4, h + 0.2, 0.06], [lx, y, z + 0.03], { c: laden }); const n = Math.round(h / 0.13); for (let i = 0; i < n; i++) B.kasten('farbe', [0.3, 0.045, 0.03], [lx, y - h / 2 + ((i + 0.5) * h) / n, z + 0.065], { c: new THREE.Color(laden).multiplyScalar(1.35), id: 0, r: undefined }); }
}

export function haus(B, o = {}) {
  const { p = [0, 0, 0], r = 0, spiegel = false, wand = 0xf7f6f4, dachc = 0x9a9092, laden = 0x33463f, tuerc = 0x1f7f93, stock = 2, licht = 0, seed = 1, nummer = null, vorgarten = 8, kamin = true, gaube = false, nacht = false, einfach = false, F: FF = B } = o;
  const G = new THREE.Group(); G.position.set(...p); G.rotation.y = r; if (spiegel) G.scale.x = -1;
  const R = rng(seed * 131 + 7), H = { g: G, seed, pflanzen: [], lampen: [] };
  const weiss = 0xfdfdfb, ht = stock === 2 ? 5.35 : 2.95, xl = -9.2, xr = 0.6, zv = -3.6, zh = -11.8, boden = 0.34;
  B.in({ p, r: [0, r, 0], s: spiegel ? [-1, 1, 1] : 1 }, () => {
    // ---- Wohnhaus ----
    const sch = { c: wand }, id = newId();
    B.wand('schalung', xl, xr, ht, [[TUER.x - TUER.b / 2, TUER.x + TUER.b / 2, boden, boden + TUER.h]], zv - 0.09, 0.18, { ...sch, id });
    for (const x of [xl + 0.082, xr - 0.082]) B.kasten('schalung', [0.18, ht, zv - zh - 0.004], [x, ht / 2, (zv + zh - 0.004) / 2], sch); // 8 mm vor der Stirnwand, sonst flimmert die Ecke
    B.kasten('schalung', [xr - xl, ht, 0.18], [(xl + xr) / 2, ht / 2, zh + 0.09], sch);
    B.kasten('farbe', [xr - xl + 0.08, 0.32, zv - zh + 0.06], [(xl + xr) / 2, 0.12, (zv + zh) / 2 - 0.02], { c: 0xb9b0ac });
    const zm = (zv + zh) / 2, halb = (zv - zh) / 2, st = 0.6;
    for (const x of [xl, xr - 0.02]) B.profil('schalung', [[-halb, 0], [halb, 0], [0, halb * st]], 0.02, { p: [0, 0, 0], ...sch, uv: 'meter' , r: undefined, farbe: undefined, s: undefined, ...(x === xl ? {} : {}), ...({}) }) && giebelDreh(B, x, ht, zm);
    dach(B, { x0: xl, x1: xr, zm, halb, y: ht, steig: st, c: dachc });
    for (const [x, z] of [[xl, zv], [xr, zv], [xl, zh], [xr, zh]]) B.kasten('farbe', [0.17, ht, 0.17], [x, ht / 2, z + (z === zv ? -0.06 : 0.06)], { c: weiss });
    B.kasten('farbe', [xr - xl, 0.22, 0.04], [(xl + xr) / 2, ht - 0.12, zv + 0.02], { c: weiss });
    if (kamin) { B.kasten('ziegel', [0.95, 2.3, 0.8], [xl + 2.2, ht + halb * st + 0.35, zm - 0.7], { c: 0xb06048 }); B.kasten('farbe', [1.1, 0.14, 0.95], [xl + 2.2, ht + halb * st + 1.5, zm - 0.7], { c: 0xcfc4bc }); }
    const li = (k) => (licht && R() < 0.62 ? (R() < 0.4 ? 2 : 1) : 0);
    if (stock === 2) for (const x of [-7.7, -4.9, -2.1]) fenster(B, x, 4.15, zv, 1.0, 1.42, { laden, licht: li(), seed: seed + x });
    for (const x of [-7.4, -4.5]) fenster(B, x, 1.75, zv, 1.25, 1.5, { laden: x < -7 ? laden : laden, licht: li(), laengs: 1, quer: 1, seed: seed + x * 3 });
    for (const z of [-6, -9.4]) for (const y of stock === 2 ? [1.7, 4.15] : [1.7]) B.in({ p: [xl, 0, z], r: [0, -Math.PI / 2, 0] }, () => fenster(B, 0, y, 0, 0.95, 1.35, { licht: li(), seed: seed + z + y }));
    if (gaube) for (const x of [-6.6, -3]) gaubeBau(B, x, ht + 0.35, zv + 0.1, { wand, dachc, licht: li() });
    // ---- Veranda ----
    const vx0 = xl, vx1 = 0.05, vz = -1.25, vy = 2.78;
    B.kasten('farbe', [vx1 - vx0, 0.09, vz - zv], [(vx0 + vx1) / 2, boden - 0.045, (vz + zv) / 2], { c: 0xb8aca4 });
    for (let i = 1; i < 12; i++) B.kasten('farbe', [vx1 - vx0, 0.004, 0.012], [(vx0 + vx1) / 2, boden + 0.001, zv + ((vz - zv) * i) / 12], { c: 0x7d726e });
    B.kasten('farbe', [vx1 - vx0, boden - 0.09, 0.05], [(vx0 + vx1) / 2, (boden - 0.09) / 2, vz - 0.04], { c: weiss });
    for (let i = 0; i < 2; i++) B.kasten('beton', [2.0, boden / 2 - i * 0 - 0.02, 0.36], [TUER.x, (boden / 2) * (0.5) + i * 0, vz + 0.18 + (1 - i) * 0.34], { c: 0xe9e4df, s: [1, i ? 1 : 0.55, 1] });
    const pf = [vx0 + 0.12, -6.6, -4.3, TUER.x - 1.02, vx1 - 0.1];
    for (const x of pf) { B.kasten('farbe', [0.15, vy - boden, 0.15], [x, (vy + boden) / 2, vz - 0.12], { c: weiss }); B.kasten('farbe', [0.23, 0.13, 0.23], [x, vy - 0.07, vz - 0.12], { c: weiss }); B.kasten('farbe', [0.21, 0.18, 0.21], [x, boden + 0.09, vz - 0.12], { c: weiss }); }
    for (let i = 0; i < 3; i++) { const a = pf[i] + 0.08, b = pf[i + 1] - 0.08, m = (a + b) / 2; B.kasten('farbe', [b - a, 0.07, 0.09], [m, boden + 0.88, vz - 0.12], { c: weiss }); B.kasten('farbe', [b - a, 0.05, 0.06], [m, boden + 0.14, vz - 0.12], { c: weiss }); if (!einfach) { const n = Math.round((b - a) / 0.15), gid = newId(); for (let k = 1; k < n; k++) B.kasten('farbe', [0.035, 0.7, 0.035], [a + ((b - a) * k) / n, boden + 0.51, vz - 0.12], { c: weiss, id: gid }); } }
    B.kasten('farbe', [vx1 - vx0 + 0.1, 0.24, 0.12], [(vx0 + vx1) / 2, vy + 0.1, vz - 0.1], { c: weiss });
    B.kasten('farbe', [vx1 - vx0, 0.03, vz - zv], [(vx0 + vx1) / 2, vy + 0.2, (vz + zv) / 2], { c: 0x9dbfa8 }); // gruenliche Untersicht
    const vw = Math.atan(0.2), vl = (vz - zv + 0.45) / Math.cos(vw);
    B.in({ p: [(vx0 + vx1) / 2, vy + 0.78, zv], r: [vw, 0, 0] }, () => { B.kasten('schindel', [vx1 - vx0 + 0.5, 0.1, vl], [0, 0, vl / 2], { c: dachc }); B.kasten('farbe', [vx1 - vx0 + 0.54, 0.16, 0.05], [0, -0.05, vl + 0.02], { c: weiss }); B.kasten('farbe', [vx1 - vx0 + 0.5, 0.08, 0.11], [0, 0.02, vl + 0.09], { c: weiss }); });
    for (const x of [vx0 - 0.02, vx1]) B.geo('farbe', new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0.2], [vz - zv + 0.2, 0.2], [0, 0.72]].map((q) => new THREE.Vector2(...q))), { depth: 0.03, bevelEnabled: false }).rotateY(-Math.PI / 2), { p: [x, vy, zv], c: weiss });
    // Haustuerrahmen, Fussmatte, Lampe, Klingel, Blumentoepfe
    for (const s of [-1, 1]) B.kasten('farbe', [0.13, TUER.h + 0.14, 0.09], [TUER.x + s * (TUER.b / 2 + 0.065), boden + (TUER.h + 0.14) / 2, zv + 0.045], { c: weiss });
    B.kasten('farbe', [TUER.b + 0.42, 0.18, 0.12], [TUER.x, boden + TUER.h + 0.15, zv + 0.06], { c: weiss });
    B.kasten('farbe', [0.95, 0.025, 0.5], [TUER.x, boden + 0.013, zv + 0.42], { c: 0x7a5236 }); B.kasten('farbe', [0.8, 0.028, 0.36], [TUER.x, boden + 0.014, zv + 0.42], { c: 0x9c6e48 });
    B.kasten('metall', [0.14, 0.3, 0.12], [TUER.x + 0.86, boden + 1.82, zv + 0.09], { c: 0x24242c }); B.kasten('leucht', [0.09, 0.2, 0.09], [TUER.x + 0.86, boden + 1.8, zv + 0.15], { c: nacht ? 0xffe0a0 : 0xf3ead2, l: nacht ? 2.4 : 0.9 });
    B.kasten('metall', [0.07, 0.12, 0.03], [TUER.x + 0.72, boden + 1.12, zv + 0.015], { c: 0xb9a15a }); B.rohr('leucht', 0.018, 0.018, 0.02, [TUER.x + 0.72, boden + 1.12, zv + 0.035], { r: [Math.PI / 2, 0, 0], c: 0xfff0c0, l: 1.1 });
    for (const x of [TUER.x - 0.95, TUER.x + 1.2]) { B.rohr('farbe', 0.12, 0.17, 0.26, [x, boden + 0.13, zv + 0.45], { c: 0xb8583a }); H.pflanzen.push({ typ: 'busch', x, y: boden + 0.18, z: zv + 0.45, s: 0.42 }); }
    // Flur hinter der Tuer (fuer den Blick von innen nach aussen und bei offener Tuer)
    { const fx0 = TUER.x - 1.0, fx1 = TUER.x + 1.0, fz = zv - 3.4, fh = 2.72; const wl = nacht ? 0xc89a66 : 0xe9ddc8, ww = nacht ? 'leucht' : 'farbe', wk = nacht ? 0.62 : 1;
      for (const [x, y, b, h] of [[TUER.x - 0.84, 1.36, 0.4, fh], [TUER.x + 0.84, 1.36, 0.4, fh], [TUER.x, 2.42, 2.0, 0.6]]) B.kasten(ww, [b, h, 0.03], [x, boden + y, zv - 0.2], { c: wl, l: wk }); // Innenseite der Hauswand
      B.kasten('farbe', [2.0, 0.04, 3.3], [TUER.x, boden - 0.02, zv - 1.83], { c: 0x9a6238 }); for (let i = 1; i < 9; i++) B.kasten('farbe', [0.012, 0.004, 3.3], [fx0 + (i * 2) / 9, boden + 0.002, zv - 1.83], { c: 0x6b4022 });
      for (const x of [fx0 - 0.03, fx1 + 0.03]) { B.kasten(ww, [0.06, fh, 3.3], [x, boden + fh / 2, zv - 1.83], { c: wl, l: wk * 0.86 }); B.kasten('farbe', [0.09, 0.14, 3.3], [x, boden + 0.07, zv - 1.83], { c: weiss }); }
      B.kasten(ww, [2.1, fh, 0.06], [TUER.x, boden + fh / 2, fz - 0.03], { c: wl, l: wk }); B.kasten('farbe', [2.1, 0.05, 3.3], [TUER.x, boden + fh, zv - 1.83], { c: 0xf4efe6 });
      B.kasten('farbe', [0.86, 1.98, 0.06], [TUER.x, boden + 0.99, fz + 0.03], { c: 0xcaa37a }); B.kasten('farbe', [0.62, 0.8, 0.04], [fx0 + 0.02, boden + 1.55, zv - 1.6], { c: 0x5a3a24, r: [0, Math.PI / 2, 0] }); B.kasten('farbe', [0.5, 0.68, 0.05], [fx0 + 0.03, boden + 1.55, zv - 1.6], { c: 0x7fa6b8, r: [0, Math.PI / 2, 0] });
      B.rohr('leucht', 0.17, 0.1, 0.18, [TUER.x, boden + 2.35, zv - 1.8], { c: 0xffd890, l: nacht ? 1.9 : 1.1 }); B.stange('farbe', 0.012, [TUER.x, boden + 2.4, zv - 1.8], [TUER.x, boden + fh, zv - 1.8], { c: 0x333333 }); }
    // ---- Garage ----
    const gx0 = 0.2, gx1 = 6.6, gh = 2.95, gt = -6.6, gm = 3.4, gs = 0.72, gw = 3.2;
    const gid = newId();
    B.wand('schalung', gx0, gx1, gh, [[TOR.x - TOR.b / 2, TOR.x + TOR.b / 2, 0, TOR.h]], -0.09, 0.18, { ...sch, id: gid });
    B.profil('schalung', [[gx0, gh], [gx1, gh], [gm, gh + gw * gs]], 0.16, { p: [0, 0, -0.17], ...sch, id: gid });
    for (const x of [gx1 - 0.082, gx0 + 0.082]) B.kasten('schalung', [0.18, gh, -gt - 0.004], [x, gh / 2, (gt - 0.004) / 2], sch); B.kasten('schalung', [gx1 - gx0, gh, 0.18], [gm, gh / 2, gt + 0.09], sch);
    B.kasten('farbe', [0.1, 0.3, -gt], [gx1 + 0.01, 0.12, gt / 2], { c: 0xb9b0ac });
    B.in({ p: [gm, 0, 0], r: [0, Math.PI / 2, 0] }, () => dach(B, { x0: 0, x1: 7.4, zm: 0, halb: gw, y: gh, steig: gs, c: dachc, ueber: 0.45, seiten: 0.42 }));
    for (const x of [gx0 + 0.02, gx1 - 0.02]) B.kasten('farbe', [0.17, gh, 0.12], [x, gh / 2, 0.01], { c: weiss });
    B.kasten('farbe', [gx1 - gx0, 0.16, 0.05], [gm, gh + 0.02, 0.02], { c: weiss });
    // rundes Lueftungsgitter
    { const y = gh + 1.12, rr = 0.46; B.geo('farbe', new THREE.CylinderGeometry(rr + 0.13, rr + 0.13, 0.08, 40).rotateX(Math.PI / 2), { p: [gm, y, 0.03], c: weiss }); B.geo('farbe', new THREE.TorusGeometry(rr + 0.05, 0.045, 8, 40), { p: [gm, y, 0.08], c: weiss }); B.geo('farbe', new THREE.CircleGeometry(rr, 36), { p: [gm, y, 0.075], c: 0x1b1c26 }); for (let i = 0; i < 8; i++) { const dy = -rr + ((i + 0.5) * 2 * rr) / 8, hb = Math.sqrt(rr * rr - dy * dy); B.kasten('farbe', [2 * hb - 0.03, 0.026, 0.05], [gm, y + dy, 0.095], { c: 0xc9ccd6, r: [0.5, 0, 0] }); } }
    // Zwillingsstrahler
    { const y = gh + 0.33; B.kasten('metall', [0.16, 0.1, 0.09], [gm, y, 0.07], { c: 0x23232b }); for (const s of [-1, 1]) { B.stange('metall', 0.016, [gm + s * 0.05, y, 0.1], [gm + s * 0.17, y - 0.03, 0.2], { c: 0x23232b }); B.rohr('metall', 0.085, 0.055, 0.17, [gm + s * 0.21, y - 0.07, 0.24], { c: 0x24242c, r: [-0.75, 0, s * 0.5] }); B.geo('leucht', new THREE.CircleGeometry(0.075, 16).rotateX(Math.PI / 2), { p: [gm + s * 0.17 + s * 0.09, y - 0.135, 0.3], r: [-0.75, 0, s * 0.35], c: nacht ? 0xfff0cc : 0xd9d6cc, l: nacht ? 5 : 0.8 }); H.lampen.push([gm + s * 0.24, y - 0.12, 0.3]); } }
    // Torrahmen
    for (const s of [-1, 1]) B.kasten('farbe', [0.16, TOR.h + 0.1, 0.08], [TOR.x + s * (TOR.b / 2 + 0.08), (TOR.h + 0.1) / 2, 0.03], { c: weiss }); B.kasten('farbe', [TOR.b + 0.34, 0.2, 0.09], [TOR.x, TOR.h + 0.1, 0.03], { c: weiss });
    // Garageninneres
    { const iw = 0xcfcac6, iz = gt + 0.2; for (const x of [gx0 + 0.2, gx1 - 0.2]) B.kasten('farbe', [0.03, gh, -iz - 0.2], [x, gh / 2, (iz - 0.2) / 2], { c: iw }); B.kasten('farbe', [6, gh, 0.03], [gm, gh / 2, iz], { c: iw }); B.kasten('farbe', [6.1, 0.04, -iz], [gm, gh - 0.02, iz / 2 - 0.1], { c: 0xe4e0dc }); B.boden('beton', 6, -iz, [gm, 0.02, iz / 2], { c: 0xb8b2b2 });
      for (const y of [0.5, 1.15, 1.8]) B.kasten('farbe', [4.6, 0.05, 0.42], [gm, y, iz + 0.26], { c: 0x9a6a40 }); for (const x of [-2.3, 0, 2.3]) B.kasten('farbe', [0.06, 1.95, 0.42], [gm + x, 0.97, iz + 0.26], { c: 0x7d5230 });
      for (let i = 0; i < 14; i++) { const h = 0.2 + R() * 0.28, y = [0.53, 1.18, 1.83][i % 3]; B.kasten('farbe', [0.2 + R() * 0.34, h, 0.3], [gm - 2.1 + (i * 4.3) / 14, y + h / 2, iz + 0.28], { c: [0xc4683a, 0x3f7fa8, 0xd9b04a, 0x6d9a5a, 0xb9a58c][(R() * 5) | 0] }); }
      B.kasten('farbe', [0.9, 2.0, 0.05], [gx1 - 0.23, 1.02, -4.6], { c: 0xe9e4dc, r: [0, Math.PI / 2, 0] });
      for (const x of [gm - 1.2, gm + 1.2]) { B.kasten('farbe', [0.16, 0.05, 2.4], [x, gh - 0.07, -3.0], { c: 0xf2f2f2 }); for (const s of [-1, 1]) B.kasten('leucht', [0.04, 0.035, 2.3], [x + s * 0.045, gh - 0.11, -3.0], { c: 0xf4f6ff, l: nacht ? 4.5 : 1.0 }); } }
    // Fallrohr am Eck
    for (const [x, z, h] of [[gx1 + 0.06, 0.12, gh - 0.3], [xl - 0.06, zv + 0.1, ht - 0.3]]) { B.stange('farbe', 0.045, [x, 0.12, z], [x, h, z], { c: weiss }); B.stange('farbe', 0.045, [x, 0.14, z], [x + 0.02, 0.05, z + 0.22], { c: weiss }); }
    // Einfahrt, Weg aus rotem Klinker
    const L = vorgarten; FF.lage.copy(B.lage); einfahrt(B, TOR.x - TOR.b / 2 - 0.25, TOR.x + TOR.b / 2 + 0.25, 0, L, { F: FF });
    B.boden('ziegel', 1.5, 1.25, [TUER.x, 0.035, vz + 1.15], { c: 0xc05a42 }); B.boden('ziegel', TOR.x - TOR.b / 2 - 0.25 - TUER.x + 0.75, 1.2, [(TOR.x - TOR.b / 2 - 0.25 + TUER.x - 0.75) / 2, 0.034, 0.95], { c: 0xc05a42 });
    // Beet vor der Veranda
    B.kasten('kies', [6.4, 0.08, 0.85], [-6.1, 0.03, vz + 0.5], { c: 0x6a4634 }); for (let i = 0; i < 8; i++) H.pflanzen.push({ typ: 'busch', x: -8.9 + i * 0.83, y: 0.04, z: vz + 0.45 + (R() - 0.5) * 0.2, s: 0.75 + R() * 0.45 });
    if (!einfach) blumen(B, -9.1, -3.1, vz + 0.92, 26, seed);
    if (!einfach) { B.kasten('farbe', [0.5, 0.05, 0.5], [-5.9, boden + 0.42, zv + 1.0], { c: 0x9a5a34 }); B.kasten('farbe', [0.5, 0.62, 0.05], [-5.9, boden + 0.75, zv + 0.74], { c: 0x9a5a34, r: [-0.18, 0, 0] }); for (const x of [-6.12, -5.68]) { B.kasten('farbe', [0.045, 0.62, 0.05], [x, boden + 0.32, zv + 1.2], { c: 0x7c4526 }); B.kasten('farbe', [0.045, 0.45, 0.05], [x, boden + 0.24, zv + 0.8], { c: 0x7c4526 }); B.kasten('farbe', [0.05, 0.04, 0.62], [x, boden + 0.63, zv + 1.0], { c: 0x9a5a34 }); B.geo('farbe', new THREE.TorusGeometry(0.75, 0.022, 5, 12, 0.9).rotateZ(-Math.PI / 2 - 0.45).rotateY(Math.PI / 2), { p: [x, boden + 0.77, zv + 1.0], c: 0x7c4526 }); } }
  });
  // ---- Rolltor (4 Felder) ----
  const FE = [], fh = TOR.h / 4;
  for (let i = 0; i < 4; i++) { const b = new Bau(B.W); b.kasten('farbe', [TOR.b, fh - 0.012, 0.05], [0, 0, 0], { c: 0xf4f4f2 }); for (let k = 0; k < 4; k++) { const x = -TOR.b / 2 + ((k + 0.5) * TOR.b) / 4; if (i === 3) { b.kasten('farbe', [1.02, 0.42, 0.02], [x, 0, 0.03], { c: 0xffffff }); if (licht) b.kasten('leucht', [0.92, 0.33, 0.02], [x, 0, 0.036], { c: 0xffe6b0, l: 1.2, tag: 0x7f9cc0 }); else { b.kasten('glas', [0.92, 0.33, 0.02], [x, 0, 0.036], { c: 0x93aece }); b.profil('glas', [[x - 0.34, -0.165], [x - 0.12, -0.165], [x + 0.3, 0.165], [x + 0.08, 0.165]], 0.003, { p: [0, 0, 0.047], c: 0xc2d6ee, id: 0 }); } b.kasten('farbe', [0.035, 0.33, 0.02], [x, 0, 0.048], { c: 0xffffff }); } else { b.kasten('farbe', [1.02, 0.42, 0.02], [x, 0, 0.024], { c: 0xe6e6ea }); b.kasten('farbe', [0.88, 0.29, 0.02], [x, 0, 0.034], { c: 0xffffff }); } } if (i === 0) b.kasten('metall', [0.26, 0.04, 0.04], [0, -0.1, 0.055], { c: 0x2a2a30 }); const g = b.fertig(); G.add(g); FE.push(g); }
  H.tor = (u) => { const hub = clamp(u) * (TOR.h - 0.02); FE.forEach((g, i) => { const s = (i + 0.5) * fh + hub, ueber = s - (TOR.h - 0.02), q = clamp((ueber + fh * 0.5) / fh); if (ueber < -fh * 0.5) { g.position.set(TOR.x, s, -0.05); g.rotation.x = 0; } else { const w = (q * Math.PI) / 2; g.position.set(TOR.x, TOR.h - 0.02 - fh * 0.5 + Math.sin(w) * fh * 0.72, -0.05 - Math.max(0, ueber) - (1 - Math.cos(w)) * fh * 0.25); g.rotation.x = w; } }); return H; };
  H.tor(0);
  // ---- Haustuer ----
  { const b = new Bau(B.W), w = TUER.b - 0.03, h = TUER.h - 0.02; b.kasten('farbe', [w, h, 0.055], [w / 2, h / 2, 0], { c: tuerc }); const heller = new THREE.Color(tuerc).multiplyScalar(1.25), dunkel = new THREE.Color(tuerc).multiplyScalar(0.72);
    for (const s of [1, -1]) { for (const x of [0.27, w - 0.27]) for (const [y, hh] of [[0.5, 0.62], [1.2, 0.5]]) { b.kasten('farbe', [0.34, hh, 0.012], [x, y, s * 0.03], { c: dunkel }); b.kasten('farbe', [0.26, hh - 0.09, 0.014], [x, y, s * 0.036], { c: heller }); } b.kasten('farbe', [w - 0.24, 0.42, 0.014], [w / 2, 1.78, s * 0.03], { c: heller }); for (let k = 0; k < 3; k++) b.kasten(licht ? 'leucht' : 'glas', [0.2, 0.32, 0.012], [0.12 + 0.1 + 0.03 + k * 0.25, 1.78, s * 0.038], { c: licht ? 0xffd07a : 0x7fa4c0, l: licht ? 1.3 : 1 }); b.rohr('metall', 0.036, 0.036, 0.07, [w - 0.08, 0.98, s * 0.06], { r: [Math.PI / 2, 0, 0], c: 0xd9b45a }); }
    const g = b.fertig(); g.position.set(TUER.x - w / 2, boden + 0.01, zv - 0.03); G.add(g); H.tuer = (u) => { g.rotation.y = clamp(u) * 1.85; return H; }; H.tuerblatt = g; }
  if (nummer !== null) { const t = tafel(0.46, 0.22, [[String(nummer), 1]], { grund: '#20303a', farbe: '#fff', radius: 0.08 }); t.position.set(TUER.x - 0.92, boden + 1.72, zv + 0.025); if (spiegel) t.scale.x = -1; if (spiegel) t.material.side = THREE.DoubleSide; G.add(t); }
  G.updateMatrixWorld(true);
  const punkt = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(G.matrixWorld);
  H.pflanzen = H.pflanzen.map((q) => { const v = punkt(q.x, q.y || 0, q.z); return { ...q, x: v.x, y: v.y, z: v.z }; });
  H.lampen = H.lampen.map((q) => punkt(...q));
  H.punkt = punkt;
  H.punkte = { torMitte: punkt(TOR.x, 1.1, 0), einfahrt: punkt(TOR.x, 0.03, 4), einfahrtEnde: punkt(TOR.x, 0.03, vorgarten), garageInnen: punkt(TOR.x, 0.02, -3), klingel: punkt(TUER.x + 0.72, boden + 1.12, zv + 0.05), tuerAussen: punkt(TUER.x, boden, zv + 0.75), tuerInnen: punkt(TUER.x, boden, zv - 1.1), treppe: punkt(TUER.x, 0, -0.3), rasen: punkt(-5, 0, 3.2), gitter: punkt(3.4, 4.07, 0.1) };
  return H;
}
// Giebeldreieck des Wohnhauses: zuletzt aufgenommenes Dreieck auf die Schmalseite drehen
function giebelDreh(B, x, y, z) { const L = B.L.get('schalung'), g = L[L.length - 1]; const inv = B.lage.clone().invert(); g.applyMatrix4(inv); g.rotateY(-Math.PI / 2); g.translate(x + 0.02, y, z); g.applyMatrix4(B.lage); return true; }
function gaubeBau(B, x, y, z, { wand, dachc, licht }) { B.kasten('schalung', [1.5, 1.5, 2.2], [x, y + 0.5, z - 1.3], { c: wand }); fenster(B, x, y + 0.55, z - 0.2, 0.8, 0.95, { licht }); B.profil('schalung', [[x - 0.75, y + 1.25], [x + 0.75, y + 1.25], [x, y + 1.85]], 0.1, { p: [0, 0, z - 0.3], c: wand }); B.in({ p: [x, 0, z - 0.2], r: [0, Math.PI / 2, 0] }, () => dach(B, { x0: 0, x1: 2.2, zm: 0, halb: 0.75, y: y + 1.25, steig: 0.8, ueber: 0.2, seiten: 0.15, c: dachc })); }
// Betoneinfahrt laengs z mit Dehnfugen
export function einfahrt(B, x0, x1, z0, z1, { c = 0xfdf2e4, y = 0.025, F = B } = {}) {
  B.boden('beton', x1 - x0, z1 - z0, [(x0 + x1) / 2, y, (z0 + z1) / 2], { c }); const n = Math.max(1, Math.round((z1 - z0) / 3.1)), f = 0x4d4658;
  for (let i = 1; i < n; i++) F.boden('farbe', x1 - x0, 0.026, [(x0 + x1) / 2, y + 0.006, lerp(z0, z1, i / n)], { c: f }); F.boden('farbe', 0.026, z1 - z0, [(x0 + x1) / 2, y + 0.006, (z0 + z1) / 2], { c: f }); for (const x of [x0, x1]) F.boden('farbe', 0.03, z1 - z0, [x, y + 0.006, (z0 + z1) / 2], { c: f });
}
export function blumen(B, x0, x1, z, n, seed, farben = [0xff5a6e, 0xffd23c, 0xffffff, 0xb46cff, 0xff8a3c]) {
  const R = rng(seed * 19), id = newId(); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, (i + R() * 0.6) / n), h = 0.16 + R() * 0.16, zz = z + (R() - 0.5) * 0.24, c = farben[(R() * farben.length) | 0]; B.kasten('farbe', [0.014, h, 0.014], [x, h / 2, zz], { c: 0x4a8a34, id }); for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; B.geo('farbe', new THREE.CircleGeometry(0.03, 6), { p: [x + Math.cos(a) * 0.034, h + 0.02 + Math.sin(a) * 0.034, zz + 0.012], c, id }); } B.geo('farbe', new THREE.CircleGeometry(0.02, 7), { p: [x, h + 0.02, zz + 0.018], c: c === 0xffd23c ? 0x9a5a20 : 0xffd23c, id }); }
}
