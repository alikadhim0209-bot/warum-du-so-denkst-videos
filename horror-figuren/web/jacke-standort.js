// Karins Jacke am Haken (27.12., Regel 55: vorher sah sie wie ein flaches Tuch aus): haengt am Aufhaenger, Schultern fallen ab, zwei Aermel mit Buendchen, Kragen, Reissverschluss, Taschen.
import { THREE } from '/maschine.js'; import { v, mix, weich, netz, gitter, cl } from '/teile-standort.js';
const { sin, cos, PI, pow, abs, exp, sign, sqrt } = Math;
export function jacke(szene, x0, yH, zW, stoff, dunkel, metall) { const G = new THREE.Group(); G.position.set(x0, yH, zW); szene.add(G); const add = (g, m) => netz(g, m, { in: G });
  // Rumpf: Querschnitt ist ein flacher Bohnenkoerper, oben zusammengerafft am Haken, vorn offen (Spalt zeigt das Futter)
  const halb = (a) => a < .20 ? mix(.045, .185, pow(a / .20, .72)) : .185 + .018 * sin((a - .2) * 3.2) + .012 * a, tief = (a) => mix(.030, .072, weich(a * 4)) + .010 * sin(a * 9), falte = (w, a) => (.0075 * sin(w * 11 + a * 3) + .006 * sin(w * 23 - a * 5) + .004 * sin(w * 5 + a * 17)) * weich(a * 6) * (1 - .3 * a);
  const rumpf = (e) => gitter(60, 120, (a, b) => { const w = mix(.10 + .05 * a, 2 * PI - .10 - .05 * a, b), X = sin(w), Z = cos(w), h = halb(a) - e, t = tief(a) - e, r = falte(w, a), hang = .012 * sin(w * 2 + 1) * a; return v(sign(X) * pow(abs(X), .80) * (h + r), -.030 - a * .62 - hang - .015 * abs(X) * weich(a * 5), .075 + Z * (t + r)); });
  add(rumpf(0), stoff); add(rumpf(.007), dunkel);
  // Aermel: haengen seitlich herunter, am Ellbogen leicht geknickt
  for (const s of [-1, 1]) { const mitte = (u) => v(s * (mix(.105, .212, weich(u * 2.6)) - .018 * weich((u - .45) * 2.2)), -.085 - u * .60, .078 + .030 * sin(u * PI) + .026 * u), rad = (u) => mix(.058, .040, u) * (u < .10 ? mix(.55, 1, weich(u / .10)) : 1);
    add(gitter(54, 26, (u, b) => { const w = b * 2 * PI, m = mitte(u), k = .0050 * sin(u * 46 + 2.2 * sin(w + s) + s) * exp(-pow((u - .50) / .24, 2)) + .0035 * sin(u * 80 + w * 2) * weich(u * 3) + .002 * sin(w * 5 + u * 9), r = rad(u) + k; return m.add(v(cos(w) * r, -.012 * cos(w) * s, sin(w) * r * .80)); }, { zuV: true }), stoff);
    add(gitter(10, 26, (u, b) => { const w = b * 2 * PI, m = mitte(.985 + .055 * u), r = .036 + .0025 * sin(u * PI) + .0011 * sin(w * 26); return m.add(v(cos(w) * r, 0, sin(w) * r * .80)); }, { zuV: true }), dunkel); }
  // Kragen: umgelegt, liegt auf den Schultern; Aufhaenger geht ueber den Haken
  add(gitter(10, 60, (u, b) => { const w = mix(.42, 2 * PI - .42, b), X = sin(w), Z = cos(w), r = mix(.044, .098, pow(u, .8)) + .004 * sin(w * 7); return v(X * r * 1.05, -.012 + .030 * sin(u * PI) - .066 * u - .020 * u * cl(Z), .078 + Z * r * .62); }), dunkel);
  { const c = new THREE.CatmullRomCurve3([v(-.022, -.026, .058), v(-.012, .006, .070), v(0, .018, .082), v(.012, .006, .070), v(.022, -.026, .058)]); add(new THREE.TubeGeometry(c, 24, .0035, 8), dunkel); }
  // Reissverschluss an beiden Vorderkanten, dazu Schieber; Bund und Taschenklappen
  for (const s of [-1, 1]) { const P = [...Array(26).keys()].map((i) => { const a = i / 25, w = .10 + .05 * a, X = sin(w); return v(s * pow(X, .80) * halb(a), -.030 - a * .62 - .012 * sin(w * 2 + 1) * a, .077 + cos(w) * (tief(a) + falte(s > 0 ? w : 2 * PI - w, a))); }); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 60, .0034, 6), metall);
    const kl = add(gitter(8, 16, (u, b) => { const x = s * mix(.055, .135, b), a = .60 + .055 * u + .018 * abs(b - .5) * (s > 0 ? b : 1 - b), h = halb(a), X = cl(abs(x) / h, 0, 1), w = Math.asin(pow(X, 1 / .80)); return v(x, -.030 - a * .62, .080 + cos(w) * (tief(a) + falte(s > 0 ? w : 2 * PI - w, a)) + .003 * u); }), dunkel); kl.material.side = THREE.DoubleSide; }
  for (const m of [stoff, dunkel]) m.side = THREE.DoubleSide; return G; }
