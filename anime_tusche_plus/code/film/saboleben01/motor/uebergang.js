// uebergang.js – kluge Szenenwechsel (CLAUDE.md A4): nie harter Schnitt, nie Schwarz-/Weißbild.
// Während eines Übergangs sind beide Szenen gebaut und werden getrennt gezeichnet (Zwischenbilder 'A' = alt, 'B' = neu);
// ein Vollbild-Shader setzt sie zusammen. Zoom-Übergänge zeichnen die Szenen wirklich größer/kleiner (scharf, kein Pixelbrei).
// Angabe in der Szene:  ein: 'iris'   oder   ein: { art: 'zoomPunkt', punkt: [x, y], dauer: 0.8, lage: 'mitte' }
//   punkt / rechteck dürfen Funktionen sein: (alt, neu) => [x, y] in Bild-Pixeln (z. B. alt.b.zuBild(augeX, augeY)).
// Arten (9):
//   zoomPunkt  (auge)     Kamera fährt in einen Punkt der alten Szene (Auge), die neue wächst als Kreis aus diesem Punkt
//   zoomBild   (bild)     Kamera fährt in ein Rechteck (Bild, Fenster, Steckbrief; rechteck: [xMitte, yMitte, breite], 9:16), darin die neue Szene
//   klinge     (schwert)  weißer Blitzstrich schneidet das Bild schräg (punkt, winkel), die Hälften gleiten auseinander
//   vordergrund(wisch)    etwas fährt quer durchs Bild (richtung: rechts | links | hoch | runter), dahinter ist die neue Szene. sorte:
//                         bambus | segel | mantel | welle | flamme | zeitung (decken die Kante, mit Struktur) und
//                         rauch | wolke | nebel | schnee | blasen (mit Durchblick: die Kante dahinter ist ausgefranst, nie eine weiße/schwarze Fläche)
//   iris       (kreis)    Kreis öffnet sich um einen Punkt
//   schub      (panel)    Comic-Panel schiebt das alte Bild hinaus (richtung)
//   wirbel     (blaetter) Bild verdreht sich, die neue Szene öffnet sich als Wirbel mit Blättern/Blüten (farbe)
//   blinzeln   (lid)      hautfarbene Lider schließen von oben/unten und öffnen auf die neue Szene (nie ganz zu, nie einfarbig)
//   reissschwenk (schwenk) schneller Kameraschwenk mit Wischspur (richtung: links | rechts | hoch | runter)
import * as THREE from 'three';
import { material } from '../flach2d/stile.js';
import { chaikin, ellipse } from '../flach2d/form2d.js';
import { form, flaeche } from './effekte2d.js';
import { B, H } from './buehne2d.js';
import { ease, easeAus, klemme, mische, zufall } from './zeit.js';

const NAMEN = { auge: 'zoomPunkt', bild: 'zoomBild', schwert: 'klinge', wisch: 'vordergrund', kreis: 'iris', panel: 'schub', blaetter: 'wirbel', lid: 'blinzeln', schwenk: 'reissschwenk', match: 'iris' };
const ARTEN = { zoomPunkt: [0, 0.8], zoomBild: [1, 0.85], klinge: [2, 0.65], vordergrund: [3, 0.75], iris: [0, 0.6], schub: [5, 0.5], wirbel: [6, 0.85], blinzeln: [7, 0.5], reissschwenk: [8, 0.45] };
const RICHTUNG = { rechts: [1, 0], links: [-1, 0], hoch: [0, 1], runter: [0, -1] };

/** Angabe aus der Szene (Name oder Objekt) in eine vollständige Beschreibung bringen. */
export function normiere(ein) {
  const d = typeof ein === 'string' ? { art: ein } : { ...(ein ?? {}) };
  d.art = NAMEN[d.art] ?? d.art ?? 'iris';
  if (!ARTEN[d.art]) { console.warn('uebergang.js: Art „' + d.art + '“ unbekannt – nehme iris'); d.art = 'iris'; }
  d.dauer = klemme(d.dauer ?? ARTEN[d.art][1], 0.4, 0.9);
  d.lage = d.lage ?? 'mitte';                    // 'mitte' = halb vor, halb nach der Szenengrenze; 'anfang' = beginnt an der Grenze
  return d;
}
/** Zeitfenster des Übergangs um die Szenengrenze g → [von, bis]. */
export const fenster = (d, g) => (d.lage === 'anfang' ? [g, g + d.dauer] : [g - d.dauer / 2, g + d.dauer / 2]);

const FS = /* glsl */ `
uniform sampler2D tA, tB; uniform int art; uniform float k, w; uniform vec2 p, ri; uniform vec4 r; uniform vec3 f1, f2;
varying vec2 vUv;
const vec2 G = vec2(1080.0, 1920.0);
const vec3 SW = vec3(0.0035, 0.003, 0.004);
vec3 A(vec2 q){ return texture2D(tA, clamp(q / G, 0.0, 1.0)).rgb; }
vec3 N(vec2 q){ return texture2D(tB, clamp(q / G, 0.0, 1.0)).rgb; }
float ease(float x){ x = clamp(x, 0.0, 1.0); return x*x*(3.0-2.0*x); }
float h21(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1.0,0.0)), f.x), mix(h21(i+vec2(0.0,1.0)), h21(i+vec2(1.0,1.0)), f.x), f.y); }
float drin(vec2 q){ return step(0.0,q.x)*step(q.x,G.x)*step(0.0,q.y)*step(q.y,G.y); }
vec2 dreh(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c*v.x - s*v.y, s*v.x + c*v.y); }
void main(){
  vec2 P = vUv * G; vec3 c = A(P);
  if (art == 0) {                                   // Kreis um p (Radius r.x, Ringbreite r.y): innen neu
    float d = length(P - p);
    float m = 1.0 - smoothstep(r.x - 1.0, r.x + 1.0, d);
    float ring = smoothstep(r.x - 1.0, r.x + 1.0, d) * (1.0 - smoothstep(r.x + r.y - 1.0, r.x + r.y + 1.0, d)) * step(0.5, r.x);
    c = mix(mix(c, N(P), m), SW, ring);
  } else if (art == 1) {                            // Rechteck (Mitte r.xy, halbe Größe r.zw): innen neu (w = Anteil neu)
    vec2 d = abs(P - r.xy) - r.zw;
    float m = (1.0 - smoothstep(-1.0, 1.0, d.x)) * (1.0 - smoothstep(-1.0, 1.0, d.y));
    c = mix(c, mix(c, N(P), w), m);
  } else if (art == 2) {                            // Klinge: Schnitt durch p im Winkel w
    vec2 u = vec2(cos(w), sin(w)), n = vec2(-u.y, u.x);
    float o = pow(clamp((k - 0.2) / 0.8, 0.0, 1.0), 2.2);
    vec2 ab = u * (o * 520.0) + n * (o * 1320.0);
    vec2 qU = P - ab, qL = P + ab;
    float dU = dot(qU - p, n), dL = -dot(qL - p, n);
    float kopf = mix(-1400.0, 1400.0, clamp(k / 0.16, 0.0, 1.0));           // der Strich schießt durchs Bild
    float kante = 7.0;
    float mU = smoothstep(-1.0, 1.0, dU) * drin(qU), mL = smoothstep(-1.0, 1.0, dL) * drin(qL);
    float kU = (1.0 - smoothstep(kante - 1.0, kante + 1.0, dU)) * step(dot(qU - p, u), kopf);
    float kL = (1.0 - smoothstep(kante - 1.0, kante + 1.0, dL)) * step(dot(qL - p, u), kopf);
    c = N(P);
    c = mix(c, mix(A(qU), SW, kU), mU);
    c = mix(c, mix(A(qL), SW, kL), mL);
    float a = dot(P - p, u), dn = abs(dot(P - p, n));
    float wl = 11.0 * (1.0 - 0.6 * abs(a) / 1400.0) * (1.0 - ease((k - 0.22) / 0.3));
    c = mix(c, vec3(1.0), (1.0 - smoothstep(wl - 1.0, wl + 1.0, dn)) * step(a, kopf) * step(0.3, wl));
  } else if (art == 3) {                            // Vordergrund-Wisch: hinter der Kante (r.x entlang ri, Neigung w) ist neu
    vec2 v = P - G * 0.5;
    float q = dot(v, vec2(-ri.y, ri.x));
    float s = dot(v, ri) - q * w + r.z * (0.6 * sin(q * 0.011 + k * 5.0) + 0.4 * sin(q * 0.029 - k * 8.0));   // r.z: wellige Kante
    if (r.y > 0.5) {                                // r.y: ausgefranste Kante (Rauch, Wolke, Nebel, Schnee, Blasen) – kein Überblenden, nur eine zerrissene Grenze
      float n = vn(P / 78.0 + vec2(0.0, k * 3.0)) * 0.62 + vn(P / 24.0 - vec2(k * 2.0, 0.0)) * 0.38;
      s += (n - 0.5) * 2.0 * r.y;
      c = mix(c, N(P), 1.0 - smoothstep(-2.5, 2.5, s - r.x));
    } else c = mix(c, N(P), step(s, r.x));
  } else if (art == 5) {                            // Panel-Schub: Bilder wandern um r.x in Richtung ri, Steg r.y
    vec2 d = -ri; float ext = abs(ri.x) * G.x + abs(ri.y) * G.y;
    vec2 qA = P - ri * r.x; float da = dot(qA - G * 0.5, d) - ext * 0.5;
    if (da <= 0.0) c = A(qA); else if (da >= r.y) c = N(qA - d * (ext + r.y));
    else c = mix(vec3(1.0), SW, clamp(step(da, 8.0) + step(r.y - 8.0, da), 0.0, 1.0));
  } else if (art == 6) {                            // Wirbel um p: Radius r.x, Phase r.y, Dreh neu r.z, Reichweite r.w, Dreh alt w
    vec2 v = P - p; float d = length(v), th = atan(v.y, v.x);
    float R = r.x * (1.0 + 0.2 * sin(3.0 * th + r.y));
    float m = 1.0 - smoothstep(R - 1.0, R + 1.0, d);
    float ring = smoothstep(R - 1.0, R + 1.0, d) * (1.0 - smoothstep(R + 8.0, R + 10.0, d)) * step(0.5, r.x);
    float ab = max(0.0, 1.0 - d / r.w); ab *= ab;
    c = mix(mix(A(p + dreh(v, w * ab)), N(p + dreh(v, r.z * ab)), m), SW, ring);
  } else if (art == 7) {                            // Blinzeln: Öffnung r.x (0…1) um die Höhe p.y, w = 0 alt / 1 neu
    float f = 0.45 + 0.55 * sin(3.14159 * vUv.x);
    float hh = (0.028 + r.x * 1.3) * G.y * f, dy = abs(P.y - p.y);
    float auf = 1.0 - smoothstep(hh - 1.0, hh + 1.0, dy);
    vec3 lid = mix(f2, f1, clamp((dy - hh) / 520.0, 0.0, 1.0));
    float wimper = smoothstep(hh - 1.0, hh + 1.0, dy) * (1.0 - smoothstep(hh + 10.0, hh + 12.0, dy));
    c = mix(mix(lid, mix(c, N(P), w), auf), SW, wimper);
  } else if (art == 8) {                            // Reißschwenk: Verschiebung r.x in Richtung ri, Wischspur r.y
    vec2 d = -ri; float ext = abs(ri.x) * G.x + abs(ri.y) * G.y; c = vec3(0.0);
    for (int j = 0; j < 40; j++) {
      vec2 qA = P - ri * r.x + d * ((float(j) / 39.0 - 0.5) * r.y);
      c += dot(qA - G * 0.5, d) <= ext * 0.5 ? A(qA) : N(qA - d * ext);
    }
    c /= 40.0;
  }
  gl_FragColor = vec4(c, 1.0);
}`;

const eckenAbstand = ([x, y]) => Math.max(Math.hypot(x, y), Math.hypot(B - x, y), Math.hypot(x, H - y), Math.hypot(B - x, H - y));

export function erstelleUebergaenge(b) {
  const U = { tA: { value: null }, tB: { value: null }, art: { value: 0 }, k: { value: 0 }, w: { value: 0 }, p: { value: new THREE.Vector2() },
    ri: { value: new THREE.Vector2(1, 0) }, r: { value: new THREE.Vector4() }, f1: { value: new THREE.Color(0x9a6a54) }, f2: { value: new THREE.Color(0xe0a882) } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, fragmentShader: FS, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }' });
  const vorn = b.neueSicht();                       // Vordergrund-Teile der Übergänge (Bambus, Segel, Mantel, Blätter)
  const teile = {};                                 // je Sorte einmal gebaut
  let zeigeVorn = false;

  // ---- weitere Vordergrund-Sorten (Bauplan Abschnitt 6). Streifen: x = Fahrtrichtung (vorn = +x), y = entlang der Kante (−1400…1400).
  // META: [Rauheit der Kante, Welligkeit der Kante, halbe Breite des Streifens]
  const META = { welle: [0, 42, 420], flamme: [0, 30, 420], zeitung: [0, 0, 440], rauch: [120, 26, 430], wolke: [110, 36, 450], nebel: [230, 0, 640], schnee: [200, 0, 470], blasen: [180, 0, 440] };
  const kreis = (x, y, r, n = 22) => ellipse(x, y, r, r, 0, n), RE = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const an = (o, x, y) => { o.position.set(x, y, 0); return o; };
  const beweg = (o, ax, ay, ph, rot = 0) => { o.userData.b = [ph, ax, ay, rot]; return o; };   // Grundlage (Ort, Drehung) wird beim ersten Bild gemerkt
  const NEU = {
    welle(st, t) {                                  // Wasserwand: drei Blau-Schichten, Schaumkronen vorn und hinten, Spritzer
      const kx = (x0, amp, sd, y) => { const i = (y + 1400) / 100; return x0 + amp * Math.sin(i * 0.9 + sd) + amp * 0.5 * Math.sin(i * 2.3 + sd * 2); };
      const kamm = (x0, amp, sd) => Array.from({ length: 29 }, (_, i) => [kx(x0, amp, sd, -1400 + i * 100), -1400 + i * 100]);
      const band = (xa, xb, amp, sd, farbe, ord, kontur) => t.add(form(st, chaikin([...kamm(xa, amp * 0.5, sd + 5), ...kamm(xb, amp, sd).reverse()], 2), farbe, { ordnung: ord, kontur }));
      band(-300, 250, 60, 1, 0x2a78b4, 0, 1); band(-235, 160, 50, 2, 0x4a9fd0, 2, 0.45); band(-150, 50, 40, 3, 0x7cc4e6, 4, 0.35);
      for (const [x0, sd] of [[-60, 4], [-205, 6], [110, 8]]) t.add(flaeche(st, chaikin([...kamm(x0, 34, sd), ...kamm(x0 + 12, 34, sd).reverse()], 1), 0x1f5f94, { ordnung: 5 }));
      for (let i = 0; i < 46; i++) {
        const y = -1400 + i * 62 + 20 * zufall(11, i), vorn = i % 3 !== 2, x = vorn ? kx(250, 60, 1, y) + 6 : kx(-300, 30, 6, y) - 4, r = (vorn ? 24 : 15) + 22 * zufall(12, i);
        t.add(beweg(an(form(st, kreis(0, 0, r), 0xe6f3f8, { ordnung: 6, kontur: 0.55 }), x, y), 10, 8, i * 1.7));
        if (vorn && i % 2) t.add(beweg(an(form(st, ellipse(0, 0, 9 + 9 * zufall(13, i), 6 + 5 * zufall(14, i), 0.4, 12), 0xbfe4f4, { ordnung: 7, kontur: 0.4 }), x + 50 + 90 * zufall(15, i), y + 40 * zufall(16, i) - 20), 26, 18, i * 2.3));
      }
    },
    flamme(st, t) {                                 // Feuerwand: vier Farbschichten mit Zungen nach vorn (lang) und hinten (kurz)
      [[0xbf3a1d, 250, 1], [0xe8742a, 190, 0.7], [0xf4a934, 120, 0.5], [0xf7d070, 50, 0.4]].forEach(([farbe, hb, kontur], li) => {
        const lage = new THREE.Object3D(), ord = li * 2;
        lage.add(form(st, RE(-hb * 0.8, -1400, hb * 0.8, 1400), farbe, { ordnung: ord, kontur }));
        for (let i = 0; i < 24; i++) for (const ri of [1, -1]) {
          const y = -1400 + i * 122 + 60 * zufall(21 + li, i * 2 + ri), len = (ri > 0 ? 150 + 170 * zufall(22 + li, i) : 70 + 90 * zufall(23 + li, i)) * (1 - li * 0.14), br = 58 + 40 * zufall(24 + li, i) - li * 8, ng = (zufall(25 + li, i) - 0.5) * 120, xb = ri * hb * 0.72;
          lage.add(form(st, chaikin([[xb, y - br], [xb + ri * len * 0.5, y - br * 0.5 + ng * 0.25], [xb + ri * len, y + ng], [xb + ri * len * 0.55, y + br * 0.45 + ng * 0.4], [xb, y + br]], 2), farbe, { ordnung: ord, kontur }));
        }
        t.add(beweg(lage, 14 + li * 6, 46, li * 1.9));
      });
      for (let i = 0; i < 16; i++) t.add(beweg(an(form(st, [[0, 14], [9, 0], [0, -14], [-9, 0]], 0xf7c24a, { ordnung: 9, kontur: 0.4 }), 300 + 110 * zufall(26, i), -1300 + i * 170), 40, 60, i * 2.1));   // Funken
    },
    zeitung(st, t) {                                // Zeitungsblätter: hinten vier große (decken), vorn acht flatternde; Schlagzeile, Bildkasten, Textzeilen
      const blatt = (bw, bh, farbe, ord) => {
        const o = new THREE.Object3D(), x0 = -bw / 2 + 28, x1 = bw / 2 - 28, y1 = bh / 2 - 34;
        o.add(form(st, RE(-bw / 2, -bh / 2, bw / 2, bh / 2), farbe, { ordnung: ord, kontur: 0.8 }));
        o.add(flaeche(st, RE(x0, y1 - 54, x1, y1), 0x2b2925, { ordnung: ord + 1 }));
        o.add(flaeche(st, RE(x0, y1 - 84, x0 + (x1 - x0) * 0.62, y1 - 68), 0x5b564c, { ordnung: ord + 1 }));
        o.add(form(st, RE(x0, y1 - 330, -8, y1 - 108), 0xb9ae93, { ordnung: ord + 1, kontur: 0.4 }));
        o.add(flaeche(st, [[x0 + 14, y1 - 322], [x0 + 70, y1 - 210], [x0 + 110, y1 - 262], [x0 + 150, y1 - 190], [-22, y1 - 322]], 0x8a8068, { ordnung: ord + 2 }));
        for (let y = y1 - 122; y > -bh / 2 + 30; y -= 27) {
          if (y > y1 - 336) o.add(flaeche(st, RE(10, y - 8, x1 - (y % 4 ? 0 : 40), y), 0x8d8676, { ordnung: ord + 1 }));
          else for (const [a, c] of [[x0, -10], [10, x1]]) o.add(flaeche(st, RE(a, y - 8, c - ((y * 7 + a) % 5 === 0 ? 50 : 0), y), 0x8d8676, { ordnung: ord + 1 }));
        }
        o.add(flaeche(st, RE(-bw / 2 + 6, -3, bw / 2 - 6, 3), 0xc7bda2, { ordnung: ord + 1.5 }));
        return o;
      };
      for (let i = 0; i < 5; i++) { const o = blatt(720, 900, 0xd9cfb4, i * 4); o.position.set((i % 2 ? 26 : -26), -1400 + i * 700, 0); o.rotation.z = (i % 2 ? 1 : -1) * 0.05; t.add(beweg(o, 0, 14, i, 0.02)); }
      for (let i = 0; i < 8; i++) { const o = blatt(500, 660, 0xece3cb, 40 + i * 4); o.position.set((i % 2 ? 150 : -150) + 40 * zufall(31, i), -1300 + i * 372, 0); o.rotation.z = (zufall(32, i) - 0.5) * 0.7; t.add(beweg(o, 26, 34, i * 1.3, 0.16)); }
    },
    rauch(st, t) { ballen(st, t, { n: 46, halb: 250, rmin: 90, rmax: 190, dunkel: 0x6b6b76, mitte: 0x8b8b96, hell: 0xa9a9b2, kontur: 0.8, seed: 41, lose: 14 }); },
    wolke(st, t) { ballen(st, t, { n: 40, halb: 250, rmin: 110, rmax: 220, dunkel: 0xb7c3d4, mitte: 0xdfe5ec, hell: 0xf3f1ea, kontur: 0.7, seed: 51, lose: 10 }); },
    nebel(st, t) {                                  // Nebelschwaden: halb durchsichtige, lange Schleier in drei Grautönen (man sieht hindurch)
      for (let i = 0; i < 64; i++) {
        const o = flaeche(st, ellipse(0, 0, 240 + 190 * zufall(61, i), 34 + 34 * zufall(62, i), (zufall(63, i) - 0.5) * 0.25, 26), [0xdfe6ea, 0xc6d1d8, 0xaebcc6][i % 3], { ordnung: i, alpha: 0.34 + 0.2 * zufall(64, i) });
        o.position.set((zufall(65, i) - 0.5) * 420, -1400 + i * 44.5, 0); t.add(beweg(o, 70, 10, i * 0.9));
      }
    },
    schnee(st, t) {                                 // Schneetreiben: Windschleier (halb durchsichtig) und viele Flocken mit blaugrauem Rand
      for (let i = 0; i < 22; i++) { const o = flaeche(st, ellipse(0, 0, 260 + 150 * zufall(71, i), 20 + 16 * zufall(72, i), -0.18, 22), i % 2 ? 0xdbe6ef : 0xc3d3e0, { ordnung: i, alpha: 0.32 }); o.position.set((zufall(73, i) - 0.5) * 300, -1400 + i * 130, 0); t.add(beweg(o, 80, 14, i)); }
      for (let i = 0; i < 170; i++) {
        const g = zufall(74, i) + zufall(75, i) + zufall(76, i) - 1.5, r = 7 + 20 * zufall(77, i) ** 2;
        const o = form(st, kreis(0, 0, r, 12), 0xf1f6fa, { ordnung: 30 + i * 0.01, kontur: 0.35, konturFarbe: 0x8fa6bd }); o.position.set(g * 330, -1400 + 2800 * zufall(78, i), 0); t.add(beweg(o, 34, 46, i * 0.7));
      }
    },
    blasen(st, t) {                                 // Luftblasen: durchsichtige Scheiben mit dunklem Ring und Glanzlicht
      for (let i = 0; i < 58; i++) {
        const g = zufall(81, i) + zufall(82, i) - 1, r = 26 + 92 * zufall(83, i) ** 2, o = new THREE.Object3D(), ring = (ra, ri2) => { const p = []; for (let j = 0; j <= 30; j++) { const a = (j / 30) * 6.2; p.push([ra * Math.cos(a), ra * Math.sin(a)]); } for (let j = 30; j >= 0; j--) { const a = (j / 30) * 6.2; p.push([ri2 * Math.cos(a), ri2 * Math.sin(a)]); } return p; };
        o.add(flaeche(st, kreis(0, 0, r), 0xbfe6f5, { ordnung: i, alpha: 0.26 }));
        o.add(flaeche(st, ring(r, r - Math.max(4, r * 0.09)), 0x1d4f7a, { ordnung: i + 0.3, alpha: 0.9 }));
        o.add(flaeche(st, ellipse(-r * 0.36, r * 0.4, r * 0.26, r * 0.13, 0.7, 12), 0xf4fbff, { ordnung: i + 0.6, alpha: 0.85 }));
        o.position.set(g * 340, -1400 + 2800 * zufall(84, i), 0); t.add(beweg(o, 24, 60, i * 1.1));
      }
    },
  };
  // Rauch-/Wolkenballen: runde Ballen mit gemeinsamer Außenkontur, hellere Kuppen, dunklere Bäuche, lose Fetzen am Rand; Lücken lassen Durchblick
  function ballen(st, t, { n, halb, rmin, rmax, dunkel, mitte, hell, kontur, seed, lose }) {
    for (let i = 0; i < n + lose; i++) {
      const los = i >= n, r = (los ? 0.45 : 1) * (rmin + (rmax - rmin) * zufall(seed, i)), o = new THREE.Object3D();
      const x = los ? (i % 2 ? 1 : -1) * (halb + 60 + 90 * zufall(seed + 1, i)) : (zufall(seed + 1, i) - 0.5) * 2 * halb * 0.8, y = -1400 + 2800 * ((los ? zufall(seed + 2, i) : (i + 0.5 * zufall(seed + 2, i)) / n));
      o.add(form(st, kreis(0, 0, r), i % 3 ? mitte : dunkel, { ordnung: los ? 6 : i % 3 ? 2 : 0, kontur }));
      o.add(flaeche(st, kreis(-r * 0.16, r * 0.2, r * 0.6, 18), hell, { ordnung: los ? 7 : i % 3 ? 3 : 1 }));
      o.position.set(x, y, 0); t.add(beweg(o, 18, 22, i * 1.3));
    }
  }

  function vordergrundTeil(sorte) {
    if (teile[sorte]) return teile[sorte];
    const st = b.stil, g = new THREE.Group(), t = new THREE.Object3D();
    g.add(t);
    if (NEU[sorte]) NEU[sorte](st, t);
    else if (sorte === 'segel') {
      const tuch = chaikin([[-40, -1400], [300, -1400], [360, -700], [390, 0], [360, 700], [300, 1400], [-40, 1400]], 2);
      t.add(form(st, tuch, 0xf3ead2, { ordnung: 0 }));
      for (let y = -1100; y <= 1100; y += 370) t.add(flaeche(st, [[-20, y], [372, y + 18], [372, y + 24], [-20, y + 6]], 0xb9ad8e, { ordnung: 1 }));
      t.add(flaeche(st, chaikin([[250, -1400], [300, -1400], [360, -700], [390, 0], [360, 700], [300, 1400], [250, 1400], [318, 700], [340, 0], [318, -700]], 2), 0x0b0a0c, { ordnung: 1.5, muster: 2 }));
      t.add(form(st, [[-70, -1400], [-10, -1400], [-10, 1400], [-70, 1400]], 0x8a5a33, { ordnung: 2 }));           // Mast
      t.add(flaeche(st, [[-62, -1400], [-50, -1400], [-50, 1400], [-62, 1400]], 0xb9824f, { ordnung: 3 }));
      for (let y = -1200; y <= 1200; y += 300) t.add(form(st, [[-82, y], [2, y], [2, y + 26], [-82, y + 26]], 0xd8c08a, { ordnung: 4, kontur: 0.6 }));   // Seilringe
      t.position.x = -150;
    } else if (sorte === 'mantel') {
      const rand = (x0, ri, seed) => Array.from({ length: 15 }, (_, i) => [x0 + ri * (40 * Math.sin(i * 1.3 + seed) + 30 * zufall(seed, i)), -1400 + i * 200]);
      const pts = chaikin([...rand(-290, -1, 3), ...rand(290, 1, 7).reverse()], 2);
      t.add(form(st, pts, 0x2f6e3a, { ordnung: 0 }));
      for (const [x, seed] of [[-150, 1], [-20, 2], [120, 3]]) {
        const falte = Array.from({ length: 15 }, (_, i) => [x + 26 * Math.sin(i * 0.9 + seed), -1400 + i * 200]);
        t.add(flaeche(st, chaikin([...falte, ...falte.map(([fx, fy]) => [fx + 12 + 8 * Math.sin(fy * 0.01), fy]).reverse()], 1), 0x1b4424, { ordnung: 1 }));
      }
      t.add(flaeche(st, chaikin([...rand(170, 1, 5), ...rand(290, 1, 7).reverse()], 2), 0x0b0a0c, { ordnung: 2, muster: 2 }));
    } else {                                        // Bambus: vier dicke Halme dicht nebeneinander + Blätter
      const blatt = chaikin([[0, 0], [70, 34], [190, 26], [260, 0], [190, -26], [70, -34]], 2);
      [-168, -56, 56, 168].forEach((x, i) => {
        const hb = 62;
        t.add(form(st, [[x - hb, -1400], [x + hb, -1400], [x + hb, 1400], [x - hb, 1400]], i % 2 ? 0x5c9a43 : 0x6fae4e, { ordnung: i * 10 }));
        t.add(flaeche(st, [[x - hb + 12, -1400], [x - hb + 26, -1400], [x - hb + 26, 1400], [x - hb + 12, 1400]], 0xa6d683, { ordnung: i * 10 + 1 }));
        t.add(flaeche(st, [[x + hb - 30, -1400], [x + hb - 4, -1400], [x + hb - 4, 1400], [x + hb - 30, 1400]], 0x0b0a0c, { ordnung: i * 10 + 1, muster: 2 }));
        for (let y = -1250 + i * 90; y < 1400; y += 330) {
          t.add(flaeche(st, [[x - hb, y], [x + hb, y], [x + hb, y + 12], [x - hb, y + 12]], 0x2c5a2a, { ordnung: i * 10 + 2 }));
          if (i === 0 || i === 3) {
            const bl = form(st, blatt, 0x4f9440, { ordnung: i * 10 - 5, kontur: 0.8 });
            bl.position.set(x + (i ? hb - 10 : -hb + 10), y + 20, 0); bl.rotation.z = (i ? 0.5 : Math.PI - 0.5) + 0.3 * Math.sin(y);
            t.add(bl);
          }
        }
      });
    }
    g.visible = false;
    vorn.hudEbene(g, 96);
    return (teile[sorte] = g);
  }

  let blaetter = null;
  function wirbelBlaetter(farbe) {
    if (blaetter && blaetter.userData.farbe === farbe) return blaetter;
    if (blaetter) vorn.hud.remove(blaetter);
    const g = new THREE.Group(), blatt = chaikin([[-1, 0], [-0.3, 0.42], [0.5, 0.34], [1, 0], [0.5, -0.34], [-0.3, -0.42]], 2);
    for (let i = 0; i < 14; i++) { const o = form(b.stil, blatt.map(([x, y]) => [x * 46, y * 46]), farbe, { ordnung: i, kontur: 0.75 }); g.add(o); }
    g.userData.farbe = farbe; g.visible = false;
    vorn.hudEbene(g, 96);
    return (blaetter = g);
  }

  const gleich = (s) => Object.assign(s.nach, { zoom: 1, px: B / 2, py: H / 2, dx: 0, dy: 0 });

  return {
    /**
     * Vor dem Zeichnen der beiden Sichten aufrufen: setzt den Nach-Zoom der Sichten und die Shader-Werte.
     * d = normierte Beschreibung (punkt/rechteck schon als Zahlen), k = Fortschritt 0…1.
     */
    richte(d, k, sA, sB) {
      gleich(sA); gleich(sB);
      zeigeVorn = false;
      for (const g of Object.values(teile)) g.visible = false;
      if (blaetter) blaetter.visible = false;
      const e = ease(k), p = d.punkt ?? [B / 2, H / 2], ri = RICHTUNG[d.richtung] ?? RICHTUNG[d.art === 'schub' || d.art === 'reissschwenk' ? 'links' : 'rechts'];
      U.art.value = ARTEN[d.art][0]; U.k.value = k; U.ri.value.set(ri[0], ri[1]);
      const ext = Math.abs(ri[0]) * B + Math.abs(ri[1]) * H;
      if (d.art === 'zoomPunkt') {
        const z = Math.exp(k * k * Math.log(d.zoom ?? 6));
        Object.assign(sA.nach, { zoom: z, px: p[0], py: p[1] });
        const cx = mische(p[0], B / 2, e), cy = mische(p[1], H / 2, e);
        Object.assign(sB.nach, { zoom: mische(0.45, 1, e), dx: cx - B / 2, dy: cy - H / 2 });
        U.p.value.set(cx, cy); U.r.value.set(Math.pow(k, 1.6) * 1125, 8, 0, 0);
      } else if (d.art === 'iris') {
        Object.assign(sB.nach, { zoom: mische(1.1, 1, easeAus(k)), px: p[0], py: p[1] });
        U.p.value.set(p[0], p[1]); U.r.value.set(Math.pow(e, 1.3) * (eckenAbstand(p) + 12), 9, 0, 0);
      } else if (d.art === 'zoomBild') {
        const [rx, ry, rb] = d.rechteck ?? [B / 2, H / 2, 360], Z = B / rb, z = Math.exp(e * Math.log(Z));
        const px = Math.abs(Z - 1) < 1e-3 ? rx : (B / 2 - Z * rx) / (1 - Z), py = Math.abs(Z - 1) < 1e-3 ? ry : (H / 2 - Z * ry) / (1 - Z);
        Object.assign(sA.nach, { zoom: z, px, py });
        const cx = px + z * (rx - px), cy = py + z * (ry - py);
        Object.assign(sB.nach, { zoom: (rb * z) / B, dx: cx - B / 2, dy: cy - H / 2 });
        U.r.value.set(cx, cy, (rb * z) / 2, (rb * z * H) / B / 2); U.w.value = ease(k / 0.35);
      } else if (d.art === 'klinge') {
        Object.assign(sB.nach, { zoom: mische(1.06, 1, e) });
        U.p.value.set(p[0], p[1]); U.w.value = d.winkel ?? 0.55;
      } else if (d.art === 'vordergrund') {
        const sorte = d.sorte ?? 'bambus', meta = META[sorte] ?? [0, 0, 380];
        const neig = d.neigung ?? 0.1, lauf = ext / 2 + meta[2] + 40, vornX = mische(-lauf, lauf, e);
        U.r.value.set(vornX, meta[0], meta[1], 0); U.w.value = neig;
        const g = vordergrundTeil(sorte);
        g.visible = true; zeigeVorn = true;
        g.position.set(B / 2 + ri[0] * vornX, H / 2 + ri[1] * vornX, 0);
        g.rotation.z = Math.atan2(ri[1], ri[0]) - Math.atan(neig);
        const tt = g.children.find((c) => !c.isMesh);
        tt.rotation.z = 0.012 * Math.sin(k * 9);                                              // leichtes Schwanken
        for (const o of tt.children) { const q = o.userData.b; if (!q) continue; const a = (o.userData.a ??= [o.position.x, o.position.y, q[0], q[1], q[2], q[3], o.rotation.z]); { o.position.x = a[0] + a[3] * Math.sin(k * 7 + a[2]); o.position.y = a[1] + a[4] * Math.sin(k * 5 + a[2] * 1.7); o.rotation.z = a[6] + a[5] * Math.sin(k * 9 + a[2]); } }   // Teile leben (nur aus k)
      } else if (d.art === 'schub') {
        const steg = 34;
        U.r.value.set(e * (ext + steg), steg, 0, 0);
      } else if (d.art === 'wirbel') {
        const reich = Math.max(200, Math.min(p[0], B - p[0], p[1], H - p[1]) * 0.95), phase = -7 * k;
        const R = Math.pow(k, 1.5) * (eckenAbstand(p) / 0.8 + 20);
        U.p.value.set(p[0], p[1]); U.r.value.set(R, phase, -1.0 * (1 - e), reich); U.w.value = 1.4 * e;
        const g = wirbelBlaetter(d.farbe ?? 0x58a84a);
        g.visible = true; zeigeVorn = true;
        g.children.forEach((o, i) => {
          if (o.isMesh) return;                                                                // (Schablonen-Leerer)
          const th = ((i + 0.5 * zufall(d.seed ?? 3, i)) / 14) * Math.PI * 2 - phase / 3, r = R * (1 + 0.2 * Math.sin(3 * th + phase)) + 6;
          o.position.set(p[0] + Math.cos(th) * r, p[1] + Math.sin(th) * r, 0);
          o.rotation.z = th + Math.PI / 2 + Math.sin(k * 12 + i) * 0.6;
          o.scale.setScalar(Math.min(1, k * 7) * (0.8 + 0.5 * zufall(d.seed ?? 3, i + 50)));
        });
      } else if (d.art === 'blinzeln') {
        const o = k < 0.44 ? 1 - ease(k / 0.44) : k < 0.56 ? 0 : ease((k - 0.56) / 0.44);
        U.p.value.set(B / 2, p[1]); U.r.value.set(o, 0, 0, 0); U.w.value = k < 0.5 ? 0 : 1;
        Object.assign(k < 0.5 ? sA.nach : sB.nach, { zoom: 1 + 0.04 * (1 - o), px: p[0], py: p[1] });
      } else if (d.art === 'reissschwenk') {
        U.r.value.set(e * ext, Math.sin(Math.PI * k) * 420 * (ext / B), 0, 0);       // hoch/runter: längere Wischspur passend zur Bildhöhe
      }
    },
    /** Nach dem Zeichnen der Sichten nach 'A' und 'B': zusammensetzen nach 'haupt' (+ Vordergrund-Teile). */
    mische() {
      U.tA.value = b.ziel('A').texture; U.tB.value = b.ziel('B').texture;
      b.vollbild(mat);
      if (zeigeVorn) b.zeichneSicht(vorn, { leeren: false });
    },
    /** Nach-Zoom einer Sicht zurücksetzen (außerhalb von Übergängen). */
    gleich,
  };
}
