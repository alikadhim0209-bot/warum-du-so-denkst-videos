// o4_bau.js – gemeinsame Helfer für die Orte von Agent o4 (rusukaina, fischmenscheninsel, dressrosa, kuchen_insel, wano, onigashima, sunny_deck).
// Baut auf bau_ort.js (Ort/Maler) auf. Neu: weiches Ein-/Ausblenden einzelner Schichten (nur aus t), Schneeflocken, Fische, Blasen,
// kleine Hintergrundfiguren mit Gehzyklus, Lichtstrahlen, Vulkanfunken. Alles rechnet nur aus t.
import * as THREE from 'three';
import { zufall, dunkler, heller, mische, klumpen, blattForm, drehe, schiebe, R } from './bau_ort.js';
import { ellipse } from '../flach2d/form2d.js';

export const mod = (a, n) => ((a % n) + n) % n;
export const k01 = (v) => Math.max(0, Math.min(1, v));
export const sm = (a, b, v) => { const u = k01((v - a) / (b - a)); return u * u * (3 - 2 * u); };

/**
 * Material wie das des Orts, aber mit Gesamt-Deckkraft aus fn(t) (0…1). Alles, was dieses Material bekommt, blendet weich
 * ein/aus (Schnee, Regen, Nebel …). meshes: Liste der Meshes (werden bei 0 unsichtbar geschaltet).
 */
export function blendMat(ort, fn) {
  const m0 = ort.mat, g = { value: 1 }, meshes = [];
  const mat = new THREE.ShaderMaterial({
    vertexShader: m0.vertexShader,
    fragmentShader: 'uniform float gesamt;\n' + m0.fragmentShader.replace('gl_FragColor = vF;', 'gl_FragColor = vec4(vF.rgb, vF.a * gesamt);'),
    uniforms: { zeit: ort.zeit, gesamt: g },
    depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: false,
    blending: THREE.CustomBlending, blendEquation: m0.blendEquation, blendSrc: m0.blendSrc, blendDst: m0.blendDst, blendSrcAlpha: m0.blendSrcAlpha, blendDstAlpha: m0.blendDstAlpha,
  });
  ort.jeBild((t) => { const k = k01(fn(t)); g.value = k; for (const me of meshes) me.visible = k > 0.003; });
  const bm = { mat, meshes, g };
  bm.maler = (m) => { m.mesh.material = mat; meshes.push(m.mesh); return m; };
  /** alle Meshes einer Schicht (z. B. nach treiben/regen/rauch) übernehmen */
  bm.schicht = (s) => { s.gruppe.traverse((o) => { if (o.isMesh) { o.material = mat; meshes.push(o); } }); return bm; };
  return bm;
}

/** Fläche mit weicher Deckkraft fn(t): pts in Weltpixeln. s = Schicht. */
export function schleier(ort, s, pts, farbe, fn, o = {}) {
  const bm = blendMat(ort, fn), m = s.maler({ kontur: 0, ohneTon: o.ohneTon ?? true });
  m.flach(pts, farbe, { alpha: o.alpha ?? 1, art: o.art ?? 0 });
  bm.maler(m);
  return m;
}
/** Ganzbild-Schleier fest am Bild (Parallaxe 0): Tageszeit-/Wetterton über allem. */
export function bildSchleier(ort, farbe, fn, o = {}) {
  const s = ort.schicht(o.ebene ?? 88, 0);
  return schleier(ort, s, R(-3200, -3600, 4300, 5600), farbe, fn, { alpha: o.alpha ?? 0.4 });
}

/** Schneeflocken / Aschefunken / Blüten (runde Teilchen) mit Deckkraft kfn(t). Richtung: fall > 0 fällt, < 0 steigt. */
export function flocken(ort, s, o = {}) {
  const r = zufall(o.seed ?? 71), n = o.n ?? 40, [ax, ay, bx, by] = o.bereich ?? [ort.x0, 0, ort.x1, 1900];
  const bm = blendMat(ort, o.k ?? (() => 1)), f = o.farbe ?? 0xffffff;
  for (let i = 0; i < n; i++) {
    const g = (o.groesse ?? 8) * (0.6 + 0.8 * r()), m = s.maler({ kontur: o.kontur ?? 0, ohneTon: true });
    if (o.form === 'funke') { m.flach(ellipse(0, 0, g, g, 0, 8), f); m.flach(ellipse(0, 0, g * 0.5, g * 0.5, 0, 6), heller(f, 0.6)); }
    else { m.flach(ellipse(0, 0, g, g, 0, 10), f); if (g > 7) m.flach(ellipse(-g * 0.25, g * 0.25, g * 0.35, g * 0.35, 0, 6), 0xffffff); }
    bm.maler(m);
    const x0 = r() * (bx - ax), y0 = r() * (by - ay), v = (o.v ?? 30) * (0.5 + r()), fall = (o.fall ?? 120) * (0.6 + 0.8 * r()), ph = r() * 6.28, sw = o.schwank ?? 30;
    ort.jeBild((t) => { m.mesh.position.set(ax + mod(x0 + v * t + Math.sin(t * 0.9 + ph) * sw, bx - ax), ay + mod(y0 - fall * t, by - ay), 0); m.mesh.scale.setScalar(0.8 + 0.2 * Math.sin(t * 3 + ph)); });
  }
  return bm;
}

/** Fischschwarm: n Fische schwimmen auf einer Bahn (y ± streu) hin und her; Schwanz schlägt. o: x0, x1, y, streu, groesse, farben, v, seed, dunst */
export function fische(ort, s, o = {}) {
  const r = zufall(o.seed ?? 5), n = o.n ?? 12, farben = o.farben ?? [0xf0a050, 0x58b0d8, 0xe8d060], kw = o.kontur ?? 2.2;
  const cx = o.x ?? 540, cy = o.y ?? 800, br = o.breite ?? 900, hoehe = o.streu ?? 120, rich = o.richtung ?? 1;
  for (let i = 0; i < n; i++) {
    const g = (o.groesse ?? 34) * (0.8 + 0.5 * r()), kn = s.knoten(), f = farben[i % farben.length];
    const mk = s.maler({ kontur: kw, eltern: kn, dunst: o.dunst });
    mk.teil([[g, 0], [g * 0.55, g * 0.3], [-g * 0.3, g * 0.22], [-g * 0.7, 0], [-g * 0.3, -g * 0.22], [g * 0.55, -g * 0.3]], f, { glatt: 1, schatten: g * 0.06, schraffur: false });
    mk.flach([[g * 0.5, g * 0.02], [-g * 0.2, g * 0.0], [-g * 0.3, -g * 0.2], [g * 0.5, -g * 0.28]], heller(f, 0.5), { alpha: 0.7 });
    mk.flach(ellipse(g * 0.62, g * 0.07, g * 0.07, g * 0.07, 0, 8), 0x14141c);
    const sw = s.knoten(kn); sw.position.set(-g * 0.62, 0, 0);
    const mt = s.maler({ kontur: kw, eltern: sw, dunst: o.dunst });
    mt.teil([[0, 0], [-g * 0.5, g * 0.36], [-g * 0.38, 0], [-g * 0.5, -g * 0.36]], dunkler(f, 0.15), { glatt: 1 });
    const x0 = r() * br, y0 = (r() - 0.5) * hoehe, v = (o.v ?? 45) * (0.7 + 0.6 * r()) * rich, ph = r() * 6.28, fq = 5 + r() * 3;
    ort.jeBild((t) => {
      const u = mod(x0 + v * t, br), x = cx - br / 2 + u;
      kn.position.set(x, cy + y0 + Math.sin(t * 0.8 + ph) * hoehe * 0.25, 0);
      kn.scale.set(v < 0 ? -1 : 1, 1, 1); kn.rotation.z = Math.sin(t * 0.8 + ph) * 0.08;
      sw.rotation.z = Math.sin(t * fq + ph) * 0.45;
    });
  }
}

/** Aufsteigende Luftblasen. o: bereich, n, groesse, v, seed */
export function blasen(ort, s, o = {}) {
  const r = zufall(o.seed ?? 9), n = o.n ?? 30, [ax, ay, bx, by] = o.bereich ?? [ort.x0, 0, ort.x1, 1800];
  for (let i = 0; i < n; i++) {
    const g = (o.groesse ?? 12) * (0.5 + r() * r() * 2), m = s.maler({ kontur: 0, ohneTon: true, dunst: o.dunst });
    m.linie([...ellipse(0, 0, g, g, 0, 18), ...ellipse(0, 0, g, g, 0, 18).slice(0, 2)], Math.max(1.6, g * 0.16), 0xe4f6ff, { alpha: 0.85 });
    m.flach(ellipse(0, 0, g, g, 0, 18), 0xbfe8ff, { alpha: 0.18 }); m.flach(ellipse(-g * 0.35, g * 0.35, g * 0.2, g * 0.14, 0.7, 8), 0xffffff, { alpha: 0.9 });
    const x0 = r() * (bx - ax), y0 = r() * (by - ay), v = (o.v ?? 90) * (0.6 + 0.8 * r()) * (g / 12) ** 0.3, ph = r() * 6.28;
    ort.jeBild((t) => m.mesh.position.set(ax + mod(x0 + Math.sin(t * 1.1 + ph) * 22, bx - ax), ay + mod(y0 + v * t, by - ay), 0));
  }
}

/** Schräge Lichtstrahlen von oben (Unterwasser, Gewitter): Bänder, die langsam schwenken. */
export function lichtStrahlen(ort, s, o = {}) {
  const r = zufall(o.seed ?? 3), n = o.n ?? 7, x0 = o.x0 ?? ort.x0, x1 = o.x1 ?? ort.x1, yO = o.yOben ?? 2600, yU = o.yUnten ?? 0, f = o.farbe ?? 0xdff6ff;
  for (let i = 0; i < n; i++) {
    const kn = s.knoten(), m = s.maler({ kontur: 0, ohneTon: true, eltern: kn });
    const w0 = (o.breite ?? 90) * (0.6 + r()), w1 = w0 * 2.6, lang = yO - yU, nx = (o.neig ?? 0.35) * lang;
    m.flach([[-w0, 0], [w0, 0], [w1 + nx, -lang], [-w1 + nx, -lang]], f, { alpha: (o.alpha ?? 0.1) * (0.6 + 0.8 * r()) });
    m.flach([[-w0 * 0.4, 0], [w0 * 0.4, 0], [w1 * 0.4 + nx, -lang], [-w1 * 0.4 + nx, -lang]], 0xffffff, { alpha: (o.alpha ?? 0.1) * 0.6 });
    const bx = x0 + (x1 - x0) * ((i + r() * 0.8) / n), ph = r() * 6.28, fq = 0.15 + r() * 0.2;
    ort.jeBild((t) => { kn.position.set(bx + Math.sin(t * fq + ph) * 70, yO, 0); kn.rotation.z = Math.sin(t * fq * 0.8 + ph) * 0.05; });
  }
}

/**
 * Kleine Hintergrundfigur mit Gehzyklus und Rolle. (x0 → x1 hin und her bei y), h = Körperhöhe.
 * o: hemd, hose, haut, haar, hut, tragen ('kiste'|'speer'|'keule'|'korb'|null), tempo, phase, kopf: 'mensch'|'fisch'|'blech'|'spielzeug'
 */
export function leute(ort, s, x0, x1, y, h, o = {}) {
  const kw = o.kontur ?? 2, haut = o.haut ?? 0xe8b48a, hemd = o.hemd ?? 0xd8d0c0, hose = o.hose ?? 0x3d4660, ph = o.phase ?? 0, steht = o.steht ?? false;
  const k = s.knoten(), rumpf = s.knoten(k), mo = { kontur: kw, dunst: o.dunst };
  const glied = (eltern, px, py, len, w, hex, zus) => { const g = s.knoten(eltern); g.position.set(px, py, 0); const m = s.maler({ ...mo, eltern: g }); m.teil([[-w / 2, 0], [w / 2, 0], [w * 0.4, -len], [-w * 0.4, -len]], hex, { glatt: 1 }); if (zus) zus(m, len); return g; };
  const bl = h * 0.46, al = h * 0.36;
  const schuh = (m, l) => m.rechteck(-h * 0.06, -l - h * 0.02, h * 0.15, h * 0.05, 0x2a2420, { kontur: kw * 0.7 });
  const beinL = glied(k, -h * 0.06, bl, bl, h * 0.11, hose, schuh), beinR = glied(k, h * 0.06, bl, bl, h * 0.11, hose, schuh);
  rumpf.position.set(0, bl, 0);
  const armH = glied(rumpf, h * 0.1, h * 0.33, al, h * 0.085, dunkler(hemd, 0.12), (m, l) => m.kreis(0, -l, h * 0.045, haut, { kontur: kw * 0.7, n: 8 }));
  const mr = s.maler({ ...mo, eltern: rumpf });
  mr.teil([[-h * 0.13, -h * 0.02], [h * 0.13, -h * 0.02], [h * 0.15, h * 0.36], [-h * 0.15, h * 0.36]], hemd, { glatt: 1, schatten: h * 0.02, schraffur: false });
  const kopf = o.kopf ?? 'mensch';
  if (kopf === 'fisch') {
    const fk = o.fischfarbe ?? 0x58b8c0;
    mr.teil([[-h * 0.11, h * 0.36], [h * 0.11, h * 0.36], [h * 0.14, h * 0.5], [h * 0.05, h * 0.6], [-h * 0.1, h * 0.58], [-h * 0.15, h * 0.48]], fk, { glatt: 1, schatten: h * 0.02, schraffur: false });
    mr.teil([[-h * 0.03, h * 0.6], [h * 0.02, h * 0.74], [h * 0.07, h * 0.58]], dunkler(fk, 0.2), { kontur: kw * 0.8 });                    // Flosse
    mr.flach(ellipse(h * 0.07, h * 0.5, h * 0.025, h * 0.025, 0, 8), 0xffffff); mr.flach(ellipse(h * 0.075, h * 0.5, h * 0.011, h * 0.011, 0, 6), 0x14141c);
    mr.linie([[h * 0.02, h * 0.42], [h * 0.12, h * 0.43]], kw * 0.7, 0x14141c);
  } else if (kopf === 'blech') {
    mr.rechteck(-h * 0.08, h * 0.38, h * 0.16, h * 0.15, 0xa8b0b8, { kontur: kw });
    mr.teil([[-h * 0.1, h * 0.53], [h * 0.1, h * 0.53], [h * 0.07, h * 0.64], [-h * 0.07, h * 0.64]], 0xc03a3a, { kontur: kw });
    mr.flach(ellipse(-h * 0.03, h * 0.46, h * 0.02, h * 0.02, 0, 6), 0x14141c); mr.flach(ellipse(h * 0.03, h * 0.46, h * 0.02, h * 0.02, 0, 6), 0x14141c);
  } else {
    mr.kreis(0, h * 0.47, h * 0.095, haut, { n: 14 });
    if (o.hut) mr.teil([[-h * 0.2, h * 0.5], [-h * 0.06, h * 0.6], [0, h * 0.66], [h * 0.06, h * 0.6], [h * 0.2, h * 0.5]], o.hut, {});
    else mr.teil(ellipse(0, h * 0.52, h * 0.105, h * 0.07, 0, 12), o.haar ?? 0x2a2420, { kontur: kw * 0.7 });
  }
  let trag = null;
  const armV = glied(rumpf, -h * 0.1, h * 0.33, al, h * 0.085, hemd, (m, l) => {
    m.kreis(0, -l, h * 0.045, haut, { kontur: kw * 0.7, n: 8 });
    if (o.tragen === 'speer') m.linie([[0, -l - h * 0.55], [0, -l + h * 0.35]], h * 0.03, 0x6a4a2a);
    if (o.tragen === 'speer') m.teil([[-h * 0.04, -l - h * 0.55], [h * 0.04, -l - h * 0.55], [0, -l - h * 0.72]], 0xc8ccd4, { kontur: kw * 0.7 });
  });
  if (o.tragen === 'kiste') mr.rechteck(-h * 0.17, h * 0.12, h * 0.34, h * 0.26, 0xb48a5a, { kontur: kw });
  if (o.tragen === 'korb') { mr.teil([[-h * 0.14, h * 0.16], [h * 0.14, h * 0.16], [h * 0.18, h * 0.3], [-h * 0.18, h * 0.3]], 0xc8a060, { kontur: kw }); mr.kreis(-h * 0.05, h * 0.34, h * 0.05, 0xd84a3a, { kontur: kw * 0.6, n: 8 }); }
  void trag;
  ort.jeBild((t) => {
    const a = t * (o.tempo ?? 1) + ph, weg = x1 - x0;
    if (steht || weg === 0) {
      rumpf.rotation.z = Math.sin(a * 0.8) * 0.03; armV.rotation.z = Math.sin(a * 0.8) * 0.1; armH.rotation.z = -Math.sin(a * 0.8) * 0.1;
      k.position.set(x0, y, 0); return;
    }
    const L = Math.abs(weg), per = (L * 2) / (h * 0.8), q = mod(a / per, 1), hin = q < 0.5, u = hin ? q * 2 : 2 - q * 2;
    const px = x0 + weg * u, dir = (hin ? 1 : -1) * Math.sign(weg);
    k.scale.x = dir; k.position.set(px, y + Math.abs(Math.cos(u * L / (h * 0.26) * Math.PI)) * h * 0.02, 0);
    const sw = Math.sin(u * L / (h * 0.26) * Math.PI);
    beinL.rotation.z = sw * 0.5; beinR.rotation.z = -sw * 0.5; armV.rotation.z = -sw * 0.45; armH.rotation.z = sw * 0.45; rumpf.rotation.z = -0.04;
  });
  return k;
}

export { zufall, dunkler, heller, mische, klumpen, blattForm, drehe, schiebe, R, ellipse };
