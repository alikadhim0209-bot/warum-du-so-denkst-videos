// Geruest fuer eine Folge: Szenen an gesprochenen Woertern aufhaengen, Uebergaenge, Kamerafahrten.
import * as THREE from 'three';
export const V3 = THREE.Vector3;
export const klemm = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const weich = (a, b, t) => { const u = klemm((t - a) / (b - a || 1e-6)); return u * u * (3 - 2 * u); };
export const misch = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * u) : a + (b - a) * u);
// Easing: linear, sanft (ein+aus), rein (beschleunigt), raus (bremst), feder (schwingt ueber)
export const KURVEN = {
  linear: (u) => u, sanft: (u) => u * u * (3 - 2 * u), rein: (u) => u * u * u, raus: (u) => 1 - (1 - u) ** 3,
  feder: (u) => 1 - Math.exp(-6 * u) * Math.cos(11 * u) * (1 - u * u * u),
};
// Schluesselbilder [[t, wert, kurve?], ...]; Wert Zahl oder Zahlenliste; die Kurve gilt fuer die Strecke, die an diesem Schluessel ENDET
export function spur(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++)
    if (t < K[i][0]) return misch(K[i - 1][1], K[i][1], KURVEN[K[i][2] || 'sanft']((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])));
  return K[K.length - 1][1];
}
// Ruckfreies Zufallswackeln, reproduzierbar
export const zitter = (t, k = 0, f = 1) => Math.sin(t * 2.1 * f + k * 1.7) * 0.5 + Math.sin(t * 3.7 * f + k * 4.1) * 0.3 + Math.sin(t * 6.3 * f + k * 2.3) * 0.2;
// Stoss (Aufprall) zur Zeit t0: abklingende Schwingung
export const stoss = (t, t0, dauer = 0.5, hz = 11) => (t < t0 ? 0 : Math.exp((-(t - t0) * 5) / dauer) * Math.sin((t - t0) * hz * 6.283));

// Woerter mit Zeiten aus <folge>.zeit.json: {dauer, woerter:[{t,e,w}], saetze:[{t,e,text}]}
export class Zeitplan {
  constructor(z) { this.w = z.woerter; this.s = z.saetze; this.dauer = z.dauer; }
  // Anfang des n-ten Vorkommens eines Wortes (oder einer Wortfolge) im Text
  an(folge, n = 1) { return this.w[this.#suche(folge, n)[0]].t; }
  ende(folge, n = 1) { const [i, l] = this.#suche(folge, n); return this.w[i + l - 1].e; }
  #suche(folge, n) {
    const rein = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, ''), F = folge.split(/\s+/).map(rein);
    let k = 0;
    for (let i = 0; i + F.length <= this.w.length; i++) if (F.every((f, j) => rein(this.w[i + j].w) === f) && ++k === n) return [i, F.length];
    throw new Error(`Wortfolge nicht gefunden: "${folge}" #${n}`);
  }
}

// Regel 31 (2.1.2027): Die Kamera steht nie, wackelt nie, zoomt nie. Liegt <folge>.kamera12.json neben dem Film (werkzeug/kamera12.py schreibt sie),
// bekommt jede Einstellung zusaetzlich zu ihrem Weg eine der 12 erlaubten Bewegungen; Wackeln, Stoesse und Reissschwenks fallen weg. Ohne Datei bleibt alles wie frueher.
export const K12 = await (async () => { try { const q = new URLSearchParams(location.search); if (q.get('roh') === '1') return { einst: [] }; const r = await fetch(`./${q.get('scene')}.kamera12.json`); return r.ok ? await r.json() : null; } catch (e) { return null; } })();
const JETZT = { t: 0, id: '' };
function fahre12(p, z, f) {
  const L = K12.einst.filter((e) => e.s === JETZT.id); if (!L.length) return [p, z, f];
  const t = JETZT.t, e = L.find((q) => t >= q.a - 1e-4 && t < q.b - 1e-4) || L.reduce((a, b) => (Math.min(Math.abs(t - b.a), Math.abs(t - b.b)) < Math.min(Math.abs(t - a.a), Math.abs(t - a.b)) ? b : a));
  const u0 = klemm((t - e.a) / (e.b - e.a), -0.2, 1.2), uk = klemm(u0), u = 0.75 * u0 + 0.25 * uk * uk * (3 - 2 * uk), P = new V3(...p), Z = new V3(...z), n = P.clone().sub(Z), l = n.length(); n.divideScalar(l || 1);
  const d = Math.min(l, e.d || l), m = e.m || 0, C = P.clone().addScaledVector(n, -d), hoch = new V3(0, 1, 0), re = new V3().crossVectors(hoch, n).normalize();
  if (e.f) { const q = Math.tan((f * Math.PI) / 360) / Math.tan((e.f * Math.PI) / 360); P.sub(C).multiplyScalar(q).add(C); f = e.f; } // Zoom wird zur Fahrt: das Motiv bleibt gleich gross
  const D = P.distanceTo(C), sg = e.r || 1;
  if (e.art === 'Dolly In') P.addScaledVector(n, -m * D * u);
  else if (e.art === 'Backward Orbit') { P.sub(C).multiplyScalar(1 - m * (1 - u)).applyAxisAngle(hoch, sg * (e.w ?? 0.2) * (u - 0.5)).add(C); Z.sub(C).applyAxisAngle(hoch, sg * (e.w ?? 0.2) * (u - 0.5)).add(C); }
  else if (e.art === 'Side Tracking') { P.addScaledVector(re, sg * m * D * (u - 0.5)); Z.addScaledVector(re, sg * m * D * (u - 0.5) * (e.mit ?? 0.6)); }
  else if (e.art === 'Crane Down') { P.y += m * D * (1 - u); Z.sub(C).multiplyScalar(0).add(C); }
  else if (e.art === 'Vertical Arc') { P.y += m * D * (u - (e.ab ?? 0.35)); Z.copy(C); }
  else if (e.art === 'Tilt') { const w = sg * m * (1 - u); Z.copy(C); Z.y += w * D; }
  else if (e.art === 'Drone') { P.addScaledVector(new V3(n.x, 0, n.z).normalize(), -m * D * u); Z.addScaledVector(new V3(n.x, 0, n.z).normalize(), -m * D * u); }
  return [[P.x, Math.max(Math.min(p[1], 0.1), P.y), P.z], Z.toArray(), f];
}

// Kamera: fahrt = [[t, [x,y,z], [zx,zy,zz], brennweitenwinkel, kurve?], ...]
export class Kamera extends THREE.PerspectiveCamera {
  constructor(fov = 45) { super(fov, globalThis.BILDFORMAT ?? 9 / 16, 0.05, 2000); this.ruhe = 0.012; }
  stelle(fahrt, t, { wackeln = this.ruhe, schlag = 0, rollen = 0 } = {}) {
    let p = spur(fahrt.map((k) => [k[0], k[1], k[4]]), t), z = spur(fahrt.map((k) => [k[0], k[2], k[4]]), t);
    this.fov = spur(fahrt.map((k) => [k[0], k[3] ?? 45, k[4]]), t);
    if (K12) { wackeln = schlag = 0; [p, z, this.fov] = fahre12(p, z, this.fov); this.userData.ziel = z; }
    const a = Math.hypot(p[0] - z[0], p[1] - z[1], p[2] - z[2]);
    this.position.set(p[0] + zitter(t, 1) * wackeln, p[1] + zitter(t, 2) * wackeln + schlag * 0.02 * a, p[2] + zitter(t, 3) * wackeln);
    this.up.set(Math.sin(rollen), Math.cos(rollen), 0);
    this.lookAt(z[0], z[1] + schlag * 0.035 * a, z[2]);
    const r = globalThis.RAHMEN?.(t); if (r) this.fov = (Math.atan(Math.tan((this.fov * Math.PI) / 360) * r[0]) * 360) / Math.PI; // Hochformat aus einem Querfilm: [Weite, Schwenk]
    this.updateProjectionMatrix(); if (r) { this.projectionMatrix.elements[8] += r[1]; this.projectionMatrixInverse.copy(this.projectionMatrix).invert(); } this.updateMatrixWorld();
    return this;
  }
}

const LINIE = { line: 0.62, thick: 1.15, far: 130 };
// szenen: [{ id, ab, look?, bau(R, plan) -> {scene, cam, zeige(t), look?} , rein?: {art, dauer} }]
// rein.art: 'schnitt' (Vorgabe) | 'blende' | 'reiss' (Reissschwenk nach links) | 'reissrechts' | 'reisshoch'
export function folge(R, plan, szenen) {
  const S = szenen.map((s, i) => ({ ...s, bis: szenen[i + 1]?.ab ?? plan.dauer }));
  const fertig = new Map();
  const hole = (s) => {
    if (!fertig.has(s.id)) {
      if (fertig.size > (S.some((q) => q.felder) ? 6 : 2)) { const [k, a] = fertig.entries().next().value; a.scene.traverse((m) => { m.geometry?.dispose?.(); for (const q of [m.material].flat()) if (q) { q.map?.dispose?.(); q.dispose?.(); } }); fertig.delete(k); }
      fertig.set(s.id, s.bau(R, plan, s));
    }
    return fertig.get(s.id);
  };
  return {
    duration: plan.dauer, S,
    // Liste [{szene, alpha, dx, dy, zieh}] der zu mischenden Bilder
    frames(t) { return this.bilder(t).flatMap((b) => (b.szene.felder ? b.szene.felder.map((q, i) => ({ ...b, szene: { ...q, id: b.szene.id + '/' + i, ab: b.szene.ab, bis: b.szene.bis }, feld: q.feld })) : [b])); },
    // Zeichnung ueber dem Bild (Balken, Alter, Trennlinien): szene.ueber(ctx, t, breite, hoehe)
    ueber(x, t, B, H) { const s = S.find((q) => t < q.bis) || S[S.length - 1]; if (s.ueber) s.ueber(x, t, B, H); },
    bilder(t) {
      let i = S.findIndex((s) => t < s.bis); if (i < 0) i = S.length - 1;
      const s = S[i], n = S[i + 1], bild = (q, o = {}) => ({ szene: q, alpha: 1, dx: 0, dy: 0, zieh: 0, ...o });
      // Uebergang liegt mittig auf der Schnittstelle
      for (const [alt, neu] of [[S[i - 1], s], [s, n]]) {
        if (!alt || !neu?.rein || neu.rein.art === 'schnitt' || (K12 && neu.rein.art.startsWith('reiss'))) continue;
        const d = neu.rein.dauer ?? (neu.rein.art === 'blende' ? 0.35 : 0.3), u = (t - neu.ab) / d + 0.5;
        if (u <= 0 || u >= 1) continue;
        if (neu.rein.art === 'blende') return [bild(alt), bild(neu, { alpha: u * u * (3 - 2 * u) })];
        const v = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, tempo = 12 * Math.min(u, 1 - u) ** 2, hoch = neu.rein.art === 'reisshoch', r = neu.rein.art === 'reissrechts' ? 1 : -1;
        const lage = (q) => (hoch ? { dy: -q * r } : { dx: q * r });
        return [bild(alt, { ...lage(v), zieh: tempo / 3, hoch }), bild(neu, { ...lage(v - 1), zieh: tempo / 3, hoch })];
      }
      return [bild(s)];
    },
    // engine.look() behaelt Werte, die eine Szene nicht nennt; Linienwerte deshalb immer mitgeben, sonst faerbt die Szene davor ab
    shot(s, t) { const a = hole(s); JETZT.t = t; JETZT.id = s.id; a.zeige(t); return Object.create(a, { look: { value: { ...LINIE, ...a.look } } }); },
  };
}
