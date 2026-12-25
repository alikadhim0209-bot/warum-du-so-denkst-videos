// hilf_plus.js – Helfer für Szenen mit Plus-Figuren (ruffyleben01): Figur auf die Bühne, Kamera mit hartem Punch-in,
// Figuren einrahmen, Bodenschatten, Tränen, Hintergrund-Leute, Ort einbauen. Anleitung: motor/LIESMICH_PLUS.md
import * as THREE from 'three';
import { flaeche, form } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { klemme, mische, ease, anteil, zufall } from '../motor/zeit.js';
import { masse, zuWelt, kopfPunkt, handPunkt, punktWelt } from '../motor/bewegung_plus.js';
import { statist } from '../orte/bau_ort2.js';
import { UT } from '../motor/untertitel.js';

export { kopfPunkt, handPunkt, punktWelt };
const B = 1080, H = 1920;
const sichtbar = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

// ---------------------------------------------------------------- Ort
/** Ort einbauen: const ort = legeOrt(b, baueDeck, { … });  je Bild: ort.zeichne(t).  ort.boden, ort.anker.<name> = [x, y] */
export function legeOrt(b, baue, opt = {}) {
  const ort = baue(b, opt);
  for (const s of ort.schichten) b.ebene(s.gruppe, s.ebene, { parallaxe: s.parallaxe });
  return ort;
}
/** Leere Gruppe auf einer Ebene (für eigene Dinge: Kiste, Ball, Fleisch …). g.add(form(b.stil, punkte, farbe, { ordnung })) */
export function gruppe(b, ebene, opt) { const g = new THREE.Group(); b.ebene(g, ebene, opt); return g; }

// ---------------------------------------------------------------- Figur auf die Bühne
/**
 * Plus-Figur bauen und auf die Bühne stellen:
 *   const ruffy = figur(b, erstelleRuffy, { x: 300, y: ort.boden, massstab: 0.5, ebene: 60, name: 'ruffy', seed: 1 });
 * Erledigt: Ebene (auch für die innere Gruppe der Figur – sonst läge sie unter dem Ort), Anmelden für Kamera-Schutz und Messmodus,
 * Bodenschatten (schatten: false schaltet ihn ab), Schraffur wächst mit Zoom und Maßstab mit. Weitere Optionen gehen an den
 * Erzeuger (z. B. hut: true, einarm: true, narbe: false). Die Figur wird je Bild mit fertig(fig) gezeichnet (bewegung_plus.js).
 */
export function figur(b, erstelle, { x = 540, y = 400, massstab = 0.5, ebene = 60, name = null, schatten = true, schattenEbene = null, ...mehr } = {}) {
  const fig = erstelle(b.stil, { x, y, massstab, ...mehr });
  fig.name = name ?? fig.wurzel.name ?? fig.variante;
  fig.wurzel.name = fig.name;
  fig.__b = b;
  b.ebene(fig.wurzel, ebene);
  setzeEbene(fig, ebene);
  (b.__figs ??= []).push(fig); (b.__plus ??= []).push(fig);
  const M = masse(fig);
  fig.pose('stehen'); fig.aktualisiere();
  const nach = (fig.__nach ??= []);
  // Schraffur/Papiermuster hängen am Bildschirm: Maß je Bild an Zoom × Maßstab anpassen (in festen 10-%-Stufen, damit nichts schwimmt)
  const ss = b.stil._ss ?? 1;
  const skala = () => {
    const v = klemme((b.kamera?.zoom ?? 1) * (b.nach?.zoom ?? 1) * fig.wurzel.scale.x, 0.3, 2.5), q = 1.1 ** Math.round(Math.log(v) / Math.log(1.1));
    for (const m of fig.zeichner?.mat?.values?.() ?? []) if (m.uniforms?.skala) m.uniforms.skala.value = ss * q;
  };
  nach.push(() => { const erst = fig.wurzel.children.find((c) => c.isGroup)?.children.find((c) => c.isMesh && c.visible); if (erst) erst.onBeforeRender = skala; });
  if (schatten) {
    const g = new THREE.Group(), m = flaeche(b.stil, ellipse(0, 0, 100, 13, 0, 28), 0x000000, { alpha: 0.3 });
    g.add(m); b.ebene(g, schattenEbene ?? ebene - 1);
    fig.schatten = g;
    nach.push(() => {
      const W = fig.punkte(), w = fig.wurzel, xs = [W.fuss_L.p, W.fuss_R.p, W.becken.p, W.kopf.p].map((p) => zuWelt(fig, p)[0]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), hub = fig.__hub ?? 0, br = (x1 - x0) / 2 + 150 * w.scale.x;
      g.visible = sichtbar(w) && fig.schattenAn !== false;
      m.position.set((x0 + x1) / 2, (fig.bodenY ?? w.position.y - hub) + 6 * w.scale.x, 0);
      m.scale.set((br / 100) * (1 - 0.25 * klemme(hub / (300 * w.scale.x))), w.scale.x * (3.2 + 0.8 * Math.abs(Math.sin(w.rotation.z))), 1);
    });
  }
  return fig;
}
/**
 * Sitz mit sichtbarer Oberseite (Blick leicht von oben), damit sitzen() wie Sitzen aussieht:
 *   const k = sitzKiste(b, { x: 400, boden: BO, breite: 300, hoehe: sitzHoehe(fig), farbe: 0xb98a56, ebene: 55 });
 *   figur(...{ x: 400, y: k.fussY }) … sitzen(fig, k.sitzY)
 * Rückgabe { gruppe, sitzY (Vorderkante oben), fussY (Standort der Figur: Füße stehen vor dem Sitz) }. opt: tiefe (Höhe der Oberseite im Bild), ordnung
 */
export function sitzKiste(b, { x = 540, boden = 400, breite = 300, hoehe = 170, tiefe = 44, farbe = 0xb98a56, oben = null, ebene = 55, gruppe: g0 = null, ordnung = 0 } = {}) {
  const g = g0 ?? gruppe(b, ebene), h = breite / 2, y1 = boden + hoehe, c = new THREE.Color(farbe), hell = oben ?? c.clone().lerp(new THREE.Color(0xffffff), 0.28).getHex(), dunkel = c.clone().multiplyScalar(0.8).getHex();
  g.add(form(b.stil, [[x - h + 14, y1], [x + h - 14, y1], [x + h - 30, y1 + tiefe], [x - h + 30, y1 + tiefe]], hell, { ordnung }));              // Oberseite
  g.add(form(b.stil, [[x - h, boden], [x + h, boden], [x + h, y1 - 12], [x - h, y1 - 12]], farbe, { ordnung: ordnung + 1 }));                        // Vorderseite
  g.add(form(b.stil, [[x - h - 8, y1 - 16], [x + h + 8, y1 - 16], [x + h + 8, y1 + 4], [x - h - 8, y1 + 4]], hell, { ordnung: ordnung + 2, kontur: 0.8 }));   // Sitzkante
  for (const s of [-1, 1]) g.add(form(b.stil, [[x + s * (h - 26) - 8, boden], [x + s * (h - 26) + 8, boden], [x + s * (h - 26) + 8, y1 - 16], [x + s * (h - 26) - 8, y1 - 16]], dunkel, { ordnung: ordnung + 1.5, kontur: 0.5 }));
  return { gruppe: g, sitzY: y1, fussY: boden - 20 };
}
/** Ebene einer Figur ändern (z. B. geht hinter eine andere). Immer diese Funktion nehmen, nie b.setzeEbene(fig.wurzel, …). */
export function setzeEbene(fig, nr) {
  fig.wurzel.renderOrder = nr;
  fig.wurzel.traverse((o) => { if (o.isGroup) o.renderOrder = nr; });
  fig.ebene = nr;
  return fig;
}

// ---------------------------------------------------------------- Rahmen und Kamera
/** Kopf-Rechteck einer Figur im Bild [x0, y0, x1, y1] (Pixel, y nach oben), mit der aktuellen Kamera. Mit Hut etwas größer. */
export function kopfImBild(b, fig) {
  const M = masse(fig), m = fig.wurzel.scale.x, c = kopfPunkt(fig), z = (b.kamera.zoom) * (b.nach?.zoom ?? 1);
  const [u, v] = b.zuBild(c[0], c[1]), hb = M.kopfB * 0.5 * m * z, hh = M.kopfH * 0.52 * m * z;
  return [u - hb, v - hh, u + hb, v + hh];
}
/** Welt-Rechteck um Figuren [x0, y0, x1, y1]. bisHuefte: nur Kopf bis Hüfte (sonst ganz, mit Füßen). */
export function figurenRahmen(figs, { bisHuefte = false } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const f of figs) {
    const M = masse(f), W = f.punkte(), m = f.wurzel.scale.x, r = 70 * m;
    const pts = Object.keys(W).filter((n) => !bisHuefte || !/schenkel|fuss/.test(n)).map((n) => zuWelt(f, W[n].p));
    const k = kopfPunkt(f); pts.push([k[0], k[1] + M.kopfH * 0.8 * m], [k[0] - 160 * m, k[1]], [k[0] + 160 * m, k[1]]);
    if (!bisHuefte) pts.push(zuWelt(f, [W.fuss_L.p[0], 0]), zuWelt(f, [W.fuss_R.p[0], 0]));
    for (const [x, y] of pts) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - (bisHuefte ? 0 : r * 0.4)); y1 = Math.max(y1, y + r * 0.5); }
  }
  return [x0, y0, x1, y1];
}
/**
 * Kamera-Werte, damit alle Figuren ganz im Bild sind (Kopf bis Füße, mit bisHuefte: Kopf bis Hüfte):
 *   const k = rahmeFiguren(b, [ruffy, zoro]);  b.schaue(k.x, k.y, k.zoom);     (oder in kamera(): { t, auf: [ruffy, zoro] })
 * opt: bisHuefte, rand (px links/rechts), oben/unten (px Abstand vom Bildrand; Standard 230/250 = sichere Zone), zoomMax, zoomMin, setze: true = gleich b.schaue
 * Achtung: Der Zoom folgt den Figuren. Für Figuren, die im Bild weit laufen, lieber einen festen Zoom nehmen ({ auf, zoom }).
 */
export function rahmeFiguren(b, figs, { bisHuefte = false, rand = 70, oben = 230, unten = 250, zoomMax = 1.6, zoomMin = 0.25, setze = false } = {}) {
  const [x0, y0, x1, y1] = figurenRahmen(figs, { bisHuefte });
  const zoom = klemme(Math.min((B - 2 * rand) / (x1 - x0), (H - oben - unten) / (y1 - y0)), zoomMin, zoomMax);
  // Mitte waagrecht; senkrecht: Rahmen-Mitte in die Mitte der sicheren Zone
  const k = { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - ((unten + (H - oben)) / 2 - H / 2) / zoom, zoom };
  if (setze) b.schaue(k.x, k.y, k.zoom, 0);
  return k;
}
// kleinste Verschiebung d, sodass kein Intervall [a, b] halb über 0 oder max ragt und (optional) keines das Band schneidet
function schiebe(iv, max, band, rand = 14) {
  let d = 0;
  for (let r = 0; r < 4; r++) {
    let e = 0;
    for (const [a0, b0] of iv) {
      const a = a0 + d, b = b0 + d;
      if (b < 0 || a > max) continue;                                                       // ganz draußen: egal
      if (a < rand) e = Math.abs(e) < rand - a ? rand - a : e;
      else if (b > max - rand) e = Math.abs(e) < b - (max - rand) ? -(b - (max - rand)) : e;
      else if (band && b > band[0] && a < band[1]) { const hoch = band[1] - a + 6, runter = b - band[0] + 6; const w = hoch <= runter ? hoch : -runter; if (Math.abs(w) > Math.abs(e)) e = w; }
    }
    if (!e) break;
    d += e;
  }
  return d;
}
/**
 * Kopf-Schutz für die aktuelle Kamera: kein Kopf breiter als 1/3 Bild (dann weniger Zoom), kein Gesicht halb am Bildrand,
 * kein Gesicht im Untertitel-Band. Verschiebt/verkleinert so wenig wie nötig. kamera() ruft das selbst auf.
 */
export function schuetzeKoepfe(b, { maxKopf = 350 } = {}) {
  const figs = (b.__plus ?? []).filter((f) => sichtbar(f.wurzel));
  if (!figs.length) return;
  const k = b.kamera;
  for (let runde = 0; runde < 6; runde++) {
    const kr = figs.map((f) => kopfImBild(b, f)).filter(([x0, y0, x1, y1]) => x1 > 0 && x0 < B && y1 > 0 && y0 < H);
    if (!kr.length) return;
    const breit = Math.max(...kr.map((r) => r[2] - r[0]));
    if (breit > maxKopf && runde < 3) { k.zoom *= (maxKopf - 6) / breit; continue; }
    const dx = schiebe(kr.map((r) => [r[0], r[2]]), B, null), dy = schiebe(kr.map((r) => [r[1], r[3]]), H, b.__utBand ?? null, 20);
    if (!dx && !dy) return;
    k.x -= dx / k.zoom; k.y -= dy / k.zoom;
  }
}
const punktVon = (z) => (Array.isArray(z) ? z : z?.wurzel ? kopfPunkt(z) : null);
/**
 * Kamera aus einer Liste von EINSTELLUNGEN. Jede Einstellung beginnt mit einem HARTEN SCHNITT bei t (kein gleitender Zoom);
 * innerhalb einer Einstellung darf die Kamera fahren (fahrt) oder Figuren mitgehen, der Zoom bleibt fest.
 *   kamera(b, t, [
 *     { t: t0, auf: [ruffy, zoro] },                         // weit: beide ganz im Bild (rahmeFiguren je Bild)
 *     { t: t1, punch: ruffy, zoom: 1.5 },                    // Punch-in (Cut-in) auf Ruffys Kopf/Oberkörper
 *     { t: t2, auf: [ruffy, zoro], zoom: 0.62 },             // Cut-out: weit, fester Zoom, Kamera geht mit den Figuren mit
 *     { t: t3, x: 540, y: 900, zoom: 0.8, fahrt: [200, 0] }, // freie Einstellung mit Fahrt um +200 px bis zur nächsten
 *   ]);
 * Felder: t | auf: [Figuren] (+ zoom fest, bisHuefte, rand, oben, unten) | punch: Figur oder [x, y] (+ zoom, tiefer: Anteil Richtung Brust 0…1)
 *         | x, y, zoom | fahrt: [dx, dy] (Welt-px über die ganze Einstellung, gleichmäßig) | dreh | ruhig: true = ohne Atem-Bewegung
 * Nach dem Setzen: Kopf-Schutz (schuetzeKoepfe). Punch-ins melden sich für den Messmodus (b.__punch).
 * Alle Figuren VOR kamera() bewegen (Grundhaltung + Zusätze), fertig(fig) darf davor oder danach stehen.
 * Rückgabe: Nummer der aktiven Einstellung.
 */
export function kamera(b, t, liste, { treib = 1 } = {}) {
  let i = 0; while (i < liste.length - 1 && t >= liste[i + 1].t) i++;
  const e = liste[i], t1 = liste[i + 1]?.t ?? e.t + (e.dauer ?? 4), u = anteil(t, e.t, t1);
  let x, y, zoom;
  if (e.punch) {
    const p = punktVon(e.punch), f = e.punch.wurzel ? e.punch : null;
    zoom = e.zoom ?? 1.4; x = p[0]; y = p[1];
    if (f) y -= (e.tiefer ?? 0.5) * masse(f).kopfH * 1.1 * f.wurzel.scale.x;                            // Kopf im oberen Drittel, Oberkörper im Bild
    b.__punch = t;
  } else if (e.auf) {
    const k = rahmeFiguren(b, e.auf, e);
    x = e.x ?? k.x; y = e.y ?? k.y; zoom = e.zoom ?? k.zoom;
    if (e.zoom && e.y == null) { const [, y0, , y1] = figurenRahmen(e.auf, e), un = e.unten ?? 250, ob = e.oben ?? 230; y = (y0 + y1) / 2 - ((un + (H - ob)) / 2 - H / 2) / zoom; }
  } else { x = e.x ?? B / 2; y = e.y ?? H / 2; zoom = e.zoom ?? 1; }
  if (e.fahrt) { x += e.fahrt[0] * (u - (e.punch || e.auf ? 0.5 : 0)); y += e.fahrt[1] * (u - (e.punch || e.auf ? 0.5 : 0)); }
  const a = e.ruhig ? 0 : treib;
  b.schaue(x + (6 * a * Math.sin(t * 0.63 + i)) / zoom, y + (5 * a * Math.sin(t * 0.81 + 1 + i)) / zoom, zoom, (e.dreh ?? 0) + 0.003 * a * Math.sin(t * 0.55 + i));
  schuetzeKoepfe(b);
  return i;
}


// ---------------------------------------------------------------- Untertitel-Lage und Vignette
/**
 * Untertitel nie auf einem Kopf: wählt je Bild die Lage, deren Schriftband (x 105…885, Blockmitte ± 125 px) keinen Kopf-Rahmen trifft.
 * Szene mit ut: 'auto' (oder je Satz { 12: 'auto', std: 'unten' }); in zeichne() NACH kamera():   autoUt(b, [ruffy, zoro]);
 * opt: reihe (Wunsch-Reihenfolge, Standard unten → oben → mitte), rand (px Abstand um den Kopf). Rückgabe: gewählte Lage.
 * Die Lage gilt für die nächste Wortgruppe (eine Gruppe springt nie mitten im Wort). Sichere Zone: Bänder liegen bei y von oben 255–505, 775–1025, 1175–1425.
 */
export function autoUt(b, figs, { reihe = ['unten', 'oben', 'mitte'], rand = 24 } = {}) {
  const rahmen = figs.filter((f) => f && sichtbar(f.wurzel)).map((f) => kopfImBild(b, f));
  let beste = reihe[0], wenig = Infinity;
  for (const l of reihe) {
    const ym = H - UT.lage[l], y0 = ym - 125 - rand, y1 = ym + 125 + rand, x0 = UT.mitteX - UT.maxBreite / 2 - rand, x1 = UT.mitteX + UT.maxBreite / 2 + rand;
    let fl = 0;
    for (const [a, c, d, e] of rahmen) fl += Math.max(0, Math.min(d, x1) - Math.max(a, x0)) * Math.max(0, Math.min(e, y1) - Math.max(c, y0));
    if (fl < wenig - 1) { wenig = fl; beste = l; }
    if (fl <= 0) break;
  }
  return (UT.auto = beste);
}
/**
 * Vignette (Rand wird dunkel, die Mitte bleibt frei): const vig = vignette(b);  je Bild: vig.zeichne(k)   k = 0…1
 * Höchstens 80 % dunkel am äußersten Rand, nie ein Schwarzbild. opt: mitte [x, y] in Bild-Pixeln (y nach oben) oder Figur/Funktion → je Bild
 * vig.zeichne(k, { mitte: b.zuBild(...hutPunkt) }), innen (Radius der freien Mitte in px), aussen, farbe, max (≤ 0.8), ebene (HUD, Standard 90 = unter Untertiteln)
 */
export function vignette(b, { mitte = [B / 2, H / 2], innen = 300, aussen = 1050, farbe = 0x07060a, max = 0.8, ebene = 90 } = {}) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    uniforms: { m: { value: new THREE.Vector2(...mitte) }, r: { value: new THREE.Vector2(innen, aussen) }, k: { value: 0 }, f: { value: new THREE.Color(farbe) } },
    vertexShader: 'varying vec2 P; void main(){ P = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 P; uniform vec2 m; uniform vec2 r; uniform float k; uniform vec3 f; void main(){ float d = length((P - m) * vec2(1.0, 0.82)); float a = smoothstep(r.x, r.y, d); gl_FragColor = vec4(f, k * (0.25 * a + 0.75 * a * a)); }' });
  const g = new THREE.Group(), q = new THREE.Mesh(new THREE.PlaneGeometry(B * 3, H * 3), mat);
  q.position.set(B / 2, H / 2, 0); q.frustumCulled = false; q.renderOrder = 0; g.add(q); b.hudEbene(g, ebene);
  // P ist die Position im Viereck → auf Bild-Pixel umrechnen
  mat.vertexShader = `varying vec2 P; void main(){ P = position.xy + vec2(${(B / 2).toFixed(1)}, ${(H / 2).toFixed(1)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const grenze = Math.min(0.8, max);
  return { gruppe: g, zeichne(k, o = {}) { const mm = o.mitte ?? mitte; mat.uniforms.m.value.set(mm[0], mm[1]); mat.uniforms.k.value = grenze * klemme(k, 0, 1); g.visible = k > 0.002; } };
}

// ---------------------------------------------------------------- Kleinigkeiten
/** Tränen-Tropfen, die von den Wangen fallen (zu weinen() aus bewegung_plus.js): const tr = traenenTropfen(b, fig); je Bild NACH fertig(fig): tr.zeichne(t, k) */
export function traenenTropfen(b, fig, { ebene = null, n = 6, farbe = 0xbfe6ff } = {}) {
  const g = new THREE.Group(), tropfen = [];
  for (let i = 0; i < n; i++) { const o = form(b.stil, ellipse(0, 0, 7, 11, 0, 12), farbe, { kontur: 0.45, ordnung: i }); g.add(o); tropfen.push(o); }
  b.ebene(g, ebene ?? (fig.ebene ?? 60) + 1);
  return { gruppe: g, zeichne(t, k = 1) {
    const M = masse(fig), m = fig.wurzel.scale.x;
    tropfen.forEach((o, i) => {
      const dauer = 0.75 + 0.2 * zufall(i, 3), v = t / dauer + zufall(i, 1), u = v - Math.floor(v), s = i % 2 ? 1 : -1;
      const p = punktWelt(fig, 'kopf', [s * (52 + 6 * zufall(i, 5)), M.kopfH * 0.2 - 40]);
      o.visible = k > 0.3 && u < 0.92 && sichtbar(fig.wurzel);
      o.position.set(p[0] + s * 26 * m * u, p[1] - 620 * m * u * u, 0);
      o.scale.setScalar(m * (0.7 + 0.5 * Math.min(1, u * 5)) * Math.min(1, (1 - u) * 6));
    });
  } };
}
/**
 * Hintergrund-Leute (kleine echte Figuren mit Skelett aus der alten Besetzung, gehen hin und her, Füße rutschen nicht):
 *   const leute = hintergrundLeute(b, [{ name: 'dorf_a', x0: 100, x1: 700, y: 520, massstab: 0.16, ebene: 28 }, …]);   je Bild: leute.zeichne(t)
 * name: dorf_a dorf_b marine_a marine_b koch_a koch_b schueler_a schueler_b schueler_c rika … (figuren/besetzung.js NAMEN)
 * Felder: x0, x1, y (Zahl oder (x) => y), massstab (0,12–0,25), ebene (hinter den Hauptfiguren, < 50), parallaxe, pause, phase, tempo, aendern, steht: true
 */
export function hintergrundLeute(b, liste) {
  const L = liste.map((o, i) => {
    const st = statist(b.stil, o.name ?? 'dorf_a', { massstab: o.massstab ?? 0.16, ebene: o.ebene ?? 28, parallaxe: o.parallaxe ?? 1, aendern: o.aendern ?? null, seed: o.seed ?? i + 1 });
    b.ebene(st.schicht.gruppe, st.schicht.ebene, { parallaxe: st.schicht.parallaxe });
    st.fig.wurzel.traverse((x) => { if (x.isGroup) x.renderOrder = st.schicht.ebene; });
    return { st, o };
  });
  return { leute: L.map((l) => l.st), zeichne(t) {
    for (const { st, o } of L) {
      if (o.steht) st.steh(t, o.x0, typeof o.y === 'function' ? o.y(o.x0) : o.y, { pose: o.pose ?? null });
      else st.pendel(t, { x0: o.x0, x1: o.x1, y: o.y, pause: o.pause ?? 2.4, phase: o.phase ?? 0, tempo: o.tempo ?? 1.7 });
    }
  } };
}
/** Wert, der an festen Zeiten hart umschaltet: stufe(t, [[t0, a], [t1, b], …]) → a ab t0, b ab t1 … (für Ebenen, Hut auf/ab, Gesichter). */
export function stufe(t, liste) { let w = liste[0][1]; for (const [tt, v] of liste) if (t >= tt) w = v; return w; }
export { mische, ease };
