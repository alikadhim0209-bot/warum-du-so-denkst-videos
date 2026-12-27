// bau2d.js – Baukasten für flache 2D-Figuren mit Skelett (THREE.Bone, Drehung um z).
// Teile werden in Ruhe-Koordinaten (Pixel relativ zum Fußpunkt, y nach oben) angegeben und an einen Knochen gehängt.
// Reihenfolge: Ebene L (klein = hinten). Jede Fläche bekommt eine Schablonen-Nummer (Stencil), damit Schatten,
// Muster und Augen-Teile exakt in ihrer Fläche bleiben. Der Stil (stile.js) entscheidet Kontur, Schattenstufen usw.
import * as THREE from 'three';
import { chaikin, versatz, verschiebe, rausch, gegenUhr, strich } from './form2d.js';
import { material, schattenFarbe } from './stile.js';

export class Bau2D {
  constructor(stil) {
    this.stil = stil;
    this.n = 0;
    this.schlagListe = [];
    this.wurzel = new THREE.Group();
    this.wurzel.userData.rest = [0, 0];
    this.K = {};
  }

  knochen(name, eltern, rest) {
    const b = new THREE.Bone();
    b.name = name;
    b.userData.rest = rest;
    const p = (eltern ?? this.wurzel).userData.rest;
    b.position.set(rest[0] - p[0], rest[1] - p[1], 0);
    (eltern ?? this.wurzel).add(b);
    this.K[name] = b;
    return b;
  }

  _mesh(knochen, pts, mat, order) {
    const r = knochen.userData.rest;
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x - r[0], y - r[1])));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), mat);
    m.renderOrder = order;
    m.frustumCulled = false;
    knochen.add(m);
    return m;
  }

  /**
   * Fläche mit Kontur und Schatten.
   * opt: farbe, L, glatt (Chaikin-Schritte), kontur (Faktor, 1 = Stilbreite), schatten: [pts] (Bereich der 1. Stufe),
   *      rueck: [dx,dy] (Verschiebung für 2. Stufe), glanz: [pts] (nur Stile mit glanz), ohneSchatten, konturFarbe,
   *      konturL: eigene Ebene der Kontur (tiefer als L → Kontur liegt hinter den Flächen darunter; nahtlose Gelenke)
   */
  teil(knochen, pts0, opt = {}) {
    const st = this.stil;
    const pts = opt.glatt ? chaikin(pts0, opt.glatt) : pts0;
    const idx = this.n++;
    const base = (opt.L ?? 10) * 10000 + idx * 10;
    const sid = (idx % 250) + 1;
    const ref = { knochen, base, sid, pts, sub: 0 };

    // Schlagschatten (Papier)
    if (st.schlag && !opt.ohneSchlag) {
      for (const [dx, dy, a, w] of [[9, -11, 0.10, 4], [6, -7, 0.16, 1.5]]) {
        const m = this._mesh(knochen, versatz(pts, w), material(0x2a2018, st, { alpha: a, muster: 0 }), base + 0.2);
        m.userData.schlag = [dx, dy];
        this.schlagListe.push(m);
      }
    }
    // Kontur
    const kw = (st.kontur ?? 0) * (opt.kontur ?? 1);
    const kb = opt.konturL != null ? opt.konturL * 10000 + idx * 10 : base;
    if (kw > 0.3) {
      const kf = opt.konturFarbe ?? st.konturFarbe;
      if (st.zittern) {
        const z1 = (i, n) => (rausch(i * 0.35, idx + 1) - 0.5) * 2 * st.zittern;
        const z2 = (i, n) => (rausch(i * 0.5 + 9, idx + 7) - 0.5) * 2 * st.zittern;
        this._mesh(knochen, versatz(pts, kw, z1), material(kf, st, { alpha: 0.9, muster: 3, staerke: 0.6 }), kb + 1);
        if (st.doppelt) this._mesh(knochen, versatz(verschiebe(pts, 1.5, -1), kw * 0.7, z2), material(kf, st, { alpha: 0.55, muster: 3, staerke: 0.8 }), kb + 1.5);
      } else {
        this._mesh(knochen, versatz(pts, kw), material(kf, st, { muster: 0 }), kb + 1);
      }
    }
    // Fläche (schreibt Schablone)
    const fill = this._mesh(knochen, st.zittern ? versatz(pts, 0, (i) => (rausch(i * 0.3, idx + 3) - 0.5) * st.zittern) : pts,
      material(opt.farbe, st, { muster: opt.muster }), base + 3);
    Object.assign(fill.material, {
      stencilWrite: true, stencilRef: sid, stencilFunc: THREE.AlwaysStencilFunc,
      stencilZPass: THREE.ReplaceStencilOp, stencilFail: THREE.ReplaceStencilOp, stencilZFail: THREE.ReplaceStencilOp,
    });
    ref.fill = fill;

    // Schatten
    if (st.schwarz && opt.schatten && !opt.ohneSchatten) {
      // Comic: schmale schwarze Schattenkante + Schraffur-Band auf der lichtabgewandten Seite (Licht links oben).
      // Kante = Fläche minus zum Licht verschobene Fläche; Verschiebung in Weltrichtung (aktualisiere()).
      if (opt.wurf) {                                                    // eigener Wurfschatten (z. B. Kinn auf Hals)
        if (opt.wurf.schraffur) this.clip(ref, opt.wurf.schraffur, st.konturFarbe, { muster: 2, order: 4 });
        this.clip(ref, opt.wurf.schwarz, schattenFarbe(opt.farbe, 0, st), { order: 5 });
      } else {
        const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
        const dim = Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
        const d = opt.kante ?? Math.max(2, Math.min(6, dim * 0.075));
        const lichtVek = (f) => [-f, f * (opt.lichtSenk ?? 0.45)];
        this.clip(ref, pts, schattenFarbe(opt.farbe, 0, st), { order: 5 });
        this._licht(this.clip(ref, pts, opt.farbe, { order: 5.2 }), lichtVek(d));
        this.clip(ref, pts, st.konturFarbe, { muster: 2, order: 5.4 });
        this._licht(this.clip(ref, pts, opt.farbe, { order: 5.6 }), lichtVek(d * 3.6));
      }
    }
    if (st.schwarz && !opt.ohneSchatten && (opt.schatten || opt.rand)) {
      // dunkle Flächen: heller Lichtrand auf der Lichtseite, damit Schwarz nicht zum Klotz wird
      const c = new THREE.Color(opt.farbe);
      if (c.r + c.g + c.b < 0.25) {
        // Kantenstücke, deren Außennormale zum Licht (links oben) zeigt, als heller Strich (halb innen sichtbar)
        const q = gegenUhr(pts), Lx = -0.876, Ly = 0.482, runs = [];
        let run = [];
        for (let i = 0; i < q.length; i++) {
          const a = q[i], c2 = q[(i + 1) % q.length], ex = c2[0] - a[0], ey = c2[1] - a[1], l = Math.hypot(ex, ey) || 1;
          if ((ey / l) * Lx + (-ex / l) * Ly > 0.35) { if (!run.length) run.push(a); run.push(c2); } else if (run.length) { runs.push(run); run = []; }
        }
        if (run.length) runs.push(run);
        const hf = c.clone().multiplyScalar(2.2).lerp(new THREE.Color(0x9aa0b4), c.g > c.r * 1.8 ? 0.08 : 0.3);
        for (const r of runs) if (r.length >= 3) this.clip(ref, strich(r, (opt.randBreite ?? 3.4) * 2), hf, { order: 6.5 });
      }
    }
    if (opt.schatten && !opt.ohneSchatten && !st.schwarz) {
      const rueck = opt.rueck ?? [12, -4];
      if (st.schraffur) this.clip(ref, verschiebe(opt.schatten, -rueck[0] * 1.3, -rueck[1] * 1.3), st.konturFarbe, { muster: 2, order: 4 });
      this.clip(ref, opt.schatten, schattenFarbe(opt.farbe, st.s1, st), { order: 5 });
      if (st.stufen >= 2) this.clip(ref, verschiebe(opt.schatten, rueck[0], rueck[1]), schattenFarbe(opt.farbe, st.s2, st), { order: 6 });
    }
    if (opt.glanz && st.glanz) for (const g of opt.glanz) this.clip(ref, g, new THREE.Color(opt.glanzFarbe ?? 0xffffff), { order: 7, alpha: 0.55 });
    return ref;
  }

  /** Fläche nur innerhalb von ref (Schablone). knochen optional (Standard: Knochen von ref). */
  clip(ref, pts, farbe, opt = {}) {
    const k = opt.knochen ?? ref.knochen;
    const m = this._mesh(k, pts, material(farbe, this.stil, { alpha: opt.alpha ?? 1, muster: opt.muster ?? 0 }),
      ref.base + (opt.order ?? 8) + (ref.sub++) * 0.01);
    Object.assign(m.material, {
      stencilWrite: true, stencilRef: ref.sid, stencilFunc: THREE.EqualStencilFunc,
      stencilZPass: THREE.KeepStencilOp, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp,
    });
    return m;
  }

  /** Mesh um einen Welt-Versatz v verschieben (bleibt nach dem Posieren in Weltrichtung, siehe aktualisiere). */
  _licht(m, v) {
    m.userData.licht = v;
    m.position.set(v[0], v[1], 0);
    this.lichtListe = this.lichtListe ?? [];
    this.lichtListe.push(m);
    return m;
  }

  /** Fläche ohne Kontur/Schatten (Linien, Mund, Nase). */
  flach(knochen, pts, farbe, L, opt = {}) {
    const idx = this.n++;
    return this._mesh(knochen, pts, material(farbe, this.stil, { alpha: opt.alpha ?? 1, muster: opt.muster ?? 0 }), L * 10000 + idx * 10 + 3);
  }

  /** Summe der Drehungen bis zur Wurzel (Weltwinkel in der Figurebene). */
  weltWinkel(o) {
    let a = 0;
    for (let k = o; k && k !== this.wurzel; k = k.parent) a += k.rotation.z;
    return a;
  }

  /** Schlagschatten-Versatz nach dem Posieren in Weltrichtung halten. */
  aktualisiere() {
    for (const m of this.schlagListe) {
      const a = -this.weltWinkel(m.parent), [dx, dy] = m.userData.schlag;
      m.position.set(dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a), 0);
    }
    for (const m of this.lichtListe ?? []) {
      const a = -this.weltWinkel(m.parent), [dx, dy] = m.userData.licht;
      m.position.set(dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a), 0);
    }
    this.wurzel.updateMatrixWorld(true);
  }
}
