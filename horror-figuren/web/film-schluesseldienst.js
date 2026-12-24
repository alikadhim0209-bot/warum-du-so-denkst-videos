// "Der Schluesseldienst" – nachts um drei, Treppenhaus: ein Mann ohne Ausweis laesst sich eine Wohnung oeffnen. Alle Zeiten kommen aus plan.json.
import * as M from '/maschine.js'; import { M as MAL, leinwand, Welt } from '/bausteine.js'; import { LOOKS } from '/paare.js'; import { Spieler, woerter, v, ns, cl, zug } from '/bewegung.js';
const { THREE } = M, W = 1080, H = 1920, sin = Math.sin, cos = Math.cos, PI = Math.PI, G_ = PI / 180;
const weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, zw = (t, a, b) => weich((t - a) / (b - a)), V = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
const plan = await (await fetch('/plan.json')).json(), Z = plan.zeilen; await document.fonts.load('800 60px Mont');
const ma = new M.Maschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }), kam = new THREE.PerspectiveCamera(36, W / H, .05, 120), G = document.getElementById('o').getContext('2d');
const D = (k, d = 0) => Z[k].a + d, B = (k, d = 0) => Z[k].b + d, w0 = (k, i, d = 0) => Z[k].w[i].a + d;

// ------------------------------------------------------------ Figuren
const scheitelZu = (f) => { for (const o of f.netze) { if (!o.name.startsWith('haare')) continue; const g = o.geometry, P = g.attributes.position, I = g.index ? [...g.index.array] : [...Array(P.count).keys()], K = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 2e4)).join(), E = new Map(); let mx = -9; for (let i = 0; i < P.count; i++) mx = Math.max(mx, P.getY(i)); for (let i = 0; i < I.length; i += 3) for (let q = 0; q < 3; q++) { const a = I[i + q], b = I[i + (q + 1) % 3], r = K(b) + '|' + K(a); if (E.has(r)) E.delete(r); else E.set(K(a) + '|' + K(b), [a, b]); }
  const R = [...E.values()].filter(([a, b]) => P.getY(a) > mx - .02 && P.getY(b) > mx - .02 && K(a) !== K(b)); if (R.length < 3) continue; const n = P.count, G2 = new THREE.BufferGeometry(); for (const [k, at] of Object.entries(g.attributes)) { const w = at.itemSize, arr = new at.array.constructor((n + 1) * w); for (let i = 0; i < n; i++) for (let q = 0; q < w; q++) arr[i * w + q] = at.array[at.isInterleavedBufferAttribute ? i * at.data.stride + at.offset + q : i * w + q]; for (let q = 0; q < w; q++) { const m = /skin|color|uv/.test(k) ? arr[R[0][0] * w + q] : R.reduce((s, [a]) => s + arr[a * w + q], 0) / R.length; arr[n * w + q] = m + (k === 'position' && q === 1 ? .001 : 0); } G2.setAttribute(k, new THREE.BufferAttribute(arr, w, at.normalized)); } G2.setIndex([...I, ...R.flatMap(([a, b]) => [b, a, n])]); o.geometry = G2; } };
const lad = async (n) => { const f = await M.ladeFigur('/modelle/' + n + '.glb'); f.nm = n; f.obj.visible = false; scheitelZu(f); return f; };
const [MF, SF, AF] = await Promise.all([lad('untermieter'), lad('schlosser'), lad('anna')]), FIG = [MF, SF, AF];

// ------------------------------------------------------------ Haus: Treppenabsatz z > 0, Wohnungstuer in der Wand bei z = 0, dahinter der Flur (z < 0)
const haus = new Welt(), blatt = new THREE.Group(), leiter = new THREE.Group(), DI = .32, D3 = -.16 - 2.5 * DI;   // D3 = Mitte der dritten Diele
{ const w = haus; w.nebel('#07090d', 5, 15);
  const putz = MAL.putz('#8b9a82', { sockel: '#56392f', hoch: .46, laeufer: 3, dreck: 8 }), o = { map: putz, schatten: false }, inn = MAL.tapete((g) => { g.fillStyle = '#2c5e41'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#336b4b'; for (let i = 0; i < 4; i++) g.fillRect(i * 64, 0, 26, 256); }, [3, 1]);
  // Absatz
  w.boden(3.4, 3.4, MAL.kacheln('#a99b7d', '#3b372f', 8, 8, { zweit: '#5f4038', sauber: true, flach: true }), { z: 1.7 }); w.flaeche(3.4, 3.4, 0, 2.7, 1.7, '#6b6655', { rx: PI / 2 });
  for (const [x, b] of [[-1.105, 1.19], [1.105, 1.19]]) w.box(b, 2.7, .16, x, 0, -.08, '#fff', { map: putz }); w.box(1.02, .54, .16, 0, 2.16, -.08, '#7d8b75');
  w.flaeche(3.4, 2.7, -1.7, 1.35, 1.7, '#fff', { ...o, ry: PI / 2 }); w.flaeche(3.4, 2.7, 1.7, 1.35, 1.7, '#fff', { ...o, ry: -PI / 2 }); w.flaeche(3.4, 2.7, 0, 1.35, 3.4, '#fff', { ...o, ry: PI });
  w.fenster(.8, 1.1, -.55, 1.65, 3.37, PI, MAL.verlauf([0, '#16284a'], [.6, '#38588c'], [1, '#1b2c4c']), { rahmen: '#8f8872', kraft: .9 }); w.kugel(.07, -.38, 1.9, 3.36, '#f4ecd0', { art: 'licht', kraft: 1.2, sk: [1, 1, .1] });
  for (let i = 0; i < 9; i++) w.box(.86, .17 * (i + 1), .27, 1.27, 0, 1.25 + i * .27, i % 2 ? '#7c5a3c' : '#85623f'); for (let i = 0; i < 8; i++) w.zyl(.012, .012, .82, .87, .17 * (i + 1), 1.25 + i * .27, '#2b2723'); w.rohr([[.87, .95, 1.1], [.87, 1.02, 1.25], [.87, 2.45, 3.4]], .024, '#6a4327');
  // Klingelschild mit einem einzigen Namen
  w.box(.15, .22, .018, .72, 1.28, .009, '#b9964c'); w.schild([['A. WINTER', 150]], .125, .05, .72, 1.40, .021, { bg: '#f1ead2', farbe: '#1c1712', h: 205, dick: .006 }); w.zyl(.020, .022, .016, .72, 1.33, .026, '#efe6cc', { rx: PI / 2 });
  // Zarge
  for (const x of [-.48, .48]) w.box(.06, 2.13, .20, x, 0, -.08, '#4a3a2c'); w.box(1.02, .06, .20, 0, 2.10, -.08, '#4a3a2c');
  // Tuerblatt: Angel links (x-), Schloss rechts; Vorderseite bei blatt-z = +.0225
  blatt.position.set(-.45, 0, -.10); w.s.add(blatt); const t = { in: blatt }, tf = '#3f5a74'; w.box(.895, 2.09, .045, .4475, .005, 0, tf, t); for (const z of [.024, -.024]) { w.box(.56, .72, .012, .41, 1.22, z, '#4a6886', t); w.box(.56, .74, .012, .41, .20, z, '#4a6886', t); }
  w.box(.075, .30, .003, .815, .93, .0235, '#2d4155', t);   // dunkler Abdruck des alten, groesseren Beschlags
  w.box(.046, .19, .008, .815, .975, .028, '#e9c257', t); w.kugel(.030, .815, 1.215, .070, '#d9b04a', t); w.zyl(.012, .012, .045, .815, 1.1925, .045, '#b98f36', { ...t, rx: PI / 2 });
  w.zyl(.0150, .0150, .010, .815, 1.035, .034, '#f6e7b0', { ...t, rx: PI / 2 }); w.box(.0035, .017, .003, .815, 1.0315, .0390, '#17120a', t);
  w.kugel(.030, .815, 1.215, -.060, '#a88436', t); w.box(.05, .20, .010, .815, .97, -.027, '#a88436', t);
  // Flur
  const L = 4.5; for (const s of [-1, 1]) { w.flaeche(L - .16, 2.45, s * .82, 1.225, -.16 - (L - .16) / 2, '#fff', { map: inn, ry: -s * PI / 2 }); w.box(.02, .10, L - .16, s * .81, 0, -.16 - (L - .16) / 2, '#e6dcc4'); w.box(.31, 2.45, .02, s * .665, 0, -.171, '#2f6446'); } w.box(1.02, .32, .02, 0, 2.13, -.171, '#2f6446');
  for (let i = 0; i < 14; i++) { const z = -.16 - (i + .5) * DI, d = i === 2; const b = w.box(1.64, .04, DI - .012, 0, d ? -.036 : -.04, z, d ? '#a5733c' : ['#7d5531', '#86603a', '#755030'][i % 3]); if (d) w.diele = b; if (d) for (const x of [-.6, -.2, .2, .6]) w.zyl(.008, .008, .003, x, .004, z, '#3a2614'); } w.boden(1.7, 4.6, null, { y: -.03, z: -2.3, farbe: '#1c120a' });
  // Decke mit Luke (z -2.95 .. -2.25)
  const dk = (b, d, x, z) => w.box(b, .05, d, x, 2.45, z, '#d3cab3'); dk(1.64, 2.09, 0, -1.205); dk(1.64, 1.71, 0, -3.805); dk(.50, .70, -.57, -2.60); dk(.50, .70, .57, -2.60); for (const x of [-.335, .335]) w.box(.04, .03, .76, x, 2.43, -2.60, '#8a6a45'); for (const z of [-2.965, -2.235]) w.box(.71, .03, .04, 0, 2.43, z, '#8a6a45');
  for (const x of [-.33, .33]) w.box(.02, .75, .74, x, 2.49, -2.60, '#0a0908'); for (const z of [-2.96, -2.24]) w.box(.68, .75, .02, 0, 2.49, z, '#0a0908'); w.box(.7, .02, .76, 0, 3.24, -2.60, '#050505');
  w.s.add(leiter); for (const x of [-.17, .17]) w.box(.035, 1.0, .05, x, 0, 0, '#a37a4a', { in: leiter }); for (let i = 0; i < 4; i++) w.box(.34, .03, .06, 0, .05 + i * .25, 0, '#b88c58', { in: leiter }); w.schnur = w.rohr([[.24, 2.45, -2.36], [.25, 2.2, -2.36], [.24, 2.0, -2.36]], .005, '#e9e0c8'); w.knopf = w.kugel(.016, .24, 1.99, -2.36, '#c23b30');
  // Maentel an der linken Wand, dahinter der Schalter
  w.box(.03, .10, .74, -.80, 1.72, -1.42, '#5b3c22'); const mantel = (z, f, l, b) => { const g = new THREE.Group(); g.position.set(-.70, 1.74, z); w.s.add(g); w.zyl(.045, b, l, 0, -l, 0, f, { in: g, n: 9 }).scale.set(.62, 1, 1); w.zyl(.040, .055, l * .78, 0, -l * .86, b * .88, f, { in: g, n: 8, rx: .06 }); w.zyl(.040, .055, l * .78, 0, -l * .86, -b * .88, f, { in: g, n: 8, rx: -.06 }); w.kugel(.02, .0, .02, 0, '#c9a24a', { in: g }); return g; };
  w.mantel = [mantel(-1.24, '#8a3140', .98, .13), mantel(-1.62, '#3d4a63', 1.05, .14)];
  // Kommode, Bilder, Lampe, Schlafzimmer
  w.box(.30, .80, .70, .65, 0, -2.05, '#6b4527'); for (const y of [.12, .46]) w.box(.02, .28, .62, .49, y, -2.05, '#7d5533'); w.zyl(.05, .07, .20, .64, .80, -1.90, '#c8694a'); for (const [z, f] of [[-1.15, '#d9b06a'], [-2.05, '#88a9b5'], [-3.05, '#c98b7a']]) { w.box(.025, .42, .32, .80, 1.38, z, '#3a2618'); w.flaeche(.25, .34, .785, 1.59, z, '#fff', { ry: -PI / 2, map: MAL.verlauf([0, '#efe5cf'], [.45, f], [1, '#4d5a4c']) }); }
  w.lampe = w.kugel(.10, 0, 2.36, -1.75, '#fff0c8', { art: 'licht', kraft: 1.4, sk: [1, .7, 1] }); w.zyl(.05, .05, .05, 0, 2.41, -1.75, '#8a7a5a');
  for (const s of [-1, 1]) w.box(.40, 2.45, .10, s * .62, 0, -4.40, '#2f6446'); w.box(.84, .38, .10, 0, 2.07, -4.40, '#2f6446'); for (const x of [-.45, .45]) w.box(.07, 2.08, .14, x, 0, -4.40, '#efe5cf'); w.box(.97, .07, .14, 0, 2.05, -4.40, '#efe5cf'); w.flaeche(3, 2.6, 0, 1.3, -5.6, '#27344f'); w.boden(3, 1.3, null, { z: -5.0, farbe: '#4b3a30' }); w.box(1.5, .5, .9, .55, 0, -5.2, '#7a6f9a'); w.box(.5, .14, .5, -.0, .5, -5.2, '#ded6e8');
  // Licht
  w.grund('#aeb6c8', '#3a2c26', .8); w.treppe = w.spot('#ffefd2', 11, [.10, 2.62, 1.75], [.0, 1.15, .25], 1.05); w.werk = w.spot('#ffeccb', 0, [1.25, 2.3, 1.1], [.25, 1.15, .15], .75); w.innen1 = w.spot('#ffe9bd', 0, [0, 2.28, -1.95], [0, 1.25, -.75], 1.0); w.innen2 = w.spot('#ffe9bd', 0, [.10, 2.28, -1.85], [0, 1.2, -3.8], .9); w.mond = w.punkt('#a9bbdc', 0, [.35, 1.6, -1.9], 3.2); w.fuell = w.punkt('#ffd9a0', 2, [0, 1.7, 2.4], 3.5); w.schacht = w.punkt('#ffc070', 0, [.18, 3.05, -2.45], 1.8); }
// Dachluke von unten: das Bild ist gekippt gebaut, die "Decke" steht senkrecht (die Kamera schaut im Film nach oben)
const luke = new Welt(), klappe = new THREE.Group();
{ const w = luke; w.nebel('#0a0705', 2.5, 7); const Y = 1.52, br = .72, ho = .92; const dc = (b, h, x, y) => w.box(b, h, .05, x, y - h / 2, -.025, '#cfc6af'); dc(1.6, 3, -br / 2 - .8, Y); dc(1.6, 3, br / 2 + .8, Y); dc(br, 1.2, 0, Y + ho / 2 + .6); dc(br, 1.2, 0, Y - ho / 2 - .6);
  for (const s of [-1, 1]) { w.box(.05, ho + .10, .16, s * (br / 2 + .02), Y - ho / 2 - .05, -.055, '#8a6a45'); w.box(br + .0, .05, .16, 0, Y + s * (ho / 2 + .02) - .025, -.055, '#7f603d'); }
  for (let i = 0; i < 5; i++) w.box(.12, 3.2, .16, -1.2 + i * .6, 0, -2.1, '#4b3520', { rz: .04 }); w.flaeche(5, 4, 0, 1.5, -2.25, '#22170f'); w.box(3.4, .12, .14, 0, 1.98, -1.75, '#5b4127'); for (const [x, y, r] of [[-.22, 1.72, .1], [-.04, 1.76, -.06], [.20, 1.70, .12], [.31, 1.80, -.1]]) { w.box(.13, .16, .004, x, y - .1, -1.66, '#efe7d2', { rz: r }); w.box(.10, .10, .005, x, y - .055, -1.657, '#2f6446', { rz: r }); w.kugel(.020, x, y + .015, -1.652, '#c99a7a', { sk: [1, 1.15, .1] }); w.box(.045, .045, .006, x, y - .052, -1.655, '#a58fc9', { rz: r }); }
  w.kugel(.045, -.27, 1.93, -1.35, '#ffd98a', { art: 'licht', kraft: 1.5 }); w.rohr([[-.27, 3, -1.35], [-.27, 1.95, -1.35]], .006, '#16110c');
  klappe.position.set(-br / 2, Y, -.10); w.s.add(klappe); w.box(br, ho, .03, br / 2, -ho / 2, 0, '#c4baa1', { in: klappe }); for (const y of [-.3, .22]) w.box(br * .9, .07, .02, br / 2, y, -.02, '#7f603d', { in: klappe });
  w.grund('#9aa3b8', '#2a1c14', .55); w.unten = w.spot('#fff0da', 12, [.45, .75, 1.7], [0, 1.6, -.2], .6); w.kante = w.punkt('#ffb860', 5, [-.45, 1.95, -.75], 2.2); }

// ------------------------------------------------------------ Werkzeug: Griff + duenner Schaft, Nullpunkt = Griffstelle zwischen Daumen und Zeigefinger, +z = Spitze
const WL = .112, werkzeug = new THREE.Group(); { const z = (r, l, p, f) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 14), M.mat(f)); m.rotation.x = PI / 2; m.position.z = p; m.castShadow = true; werkzeug.add(m); }; z(.0075, .088, -.022, '#e0912f'); z(.0088, .010, .020, '#2a2624'); z(.0032, WL - .020, .020 + (WL - .020) / 2, '#c3cbd4'); }
haus.s.add(werkzeug);

// ------------------------------------------------------------ Spiel
const m = new Spieler(MF, { tempo: 1.0, atem: .24, blinzeln: 6, kopf: .68, unruhe: .6, breit: .10, nick: .7 }, woerter(plan, 'mann')), s = new Spieler(SF, { tempo: 1.0, atem: .30, blinzeln: 3.6, kopf: .68, unruhe: .8, breit: .125, nick: .8 }, woerter(plan, 'schlosser')), a = new Spieler(AF, { tempo: .85, atem: .42, blinzeln: 3.0, kopf: .6, unruhe: .9, nick: .8 }, woerter(plan, 'anna'));
const zuM = () => m.kopfW, zuS = () => s.kopfW, zuA = () => a.kopfW, EP = 1e-4;
// Fingerhaltung am Werkzeug: Zeigefinger und Daumen treffen sich, uebrige Finger liegen gekruemmt darunter
const FIW = { f: [[42, 81, 24], [36, 59, 33], [58, 64, 36], [62, 66, 38]], d: [-7.5, 31.3], s: 0 };
const kuppe = (q, sd, n, x = .55) => { const A = q.k[`${sd}Hand${n}2`].getWorldPosition(v(0, 0, 0)), b = q.k[`${sd}Hand${n}3`].getWorldPosition(v(0, 0, 0)); return b.clone().addScaledVector(b.clone().sub(A), x); };
const klemme = (q) => kuppe(q, 'Right', 'Thumb').add(kuppe(q, 'Right', 'Index')).multiplyScalar(.5);
const VS = [.0064, -.0055, -.0121];   // Lage des Griffs zwischen den Fingerkuppen (Finger, Handflaeche, quer), in Metern
const klNeu = () => { s.koerper(0, { ort: [0, 0, 0] }); s.arme(0, [[0, 'haengen']], [[0, () => ({ p: v(-.2, 1.1, .35), F: v(0, 0, 1), N: v(1, 0, 0), pol: v(-1, -1, 0), fi: FIW, fest: true })]]); s.f.obj.updateMatrixWorld(true); const h = s.inHand('Right', 0, 0), d = klemme(s).sub(h.p), C = v(0, 0, 0).crossVectors(h.F, h.N); s.kl = [d.dot(h.F) + VS[0], d.dot(h.N) + VS[1], d.dot(C) + VS[2]]; }; klNeu(); const NEIG = [-.239, .309]; window.griffTest = { NEIG, FIW, VS, klNeu };
const griffP = (h) => { const C = v(0, 0, 0).crossVectors(h.F, h.N); return h.p.clone().addScaledVector(h.F, s.kl[0]).addScaledVector(h.N, s.kl[1]).addScaledVector(C, s.kl[2]); };
// Hand so legen, dass die Griffstelle genau bei P liegt
const greif = (P, F, N, pol = [-.9, -.9, .2]) => { F = v(F).normalize(); N = v(N); N.sub(F.clone().multiplyScalar(N.dot(F))).normalize(); const C = v(0, 0, 0).crossVectors(F, N), [x, y, z] = s.kl; return { p: P.clone().addScaledVector(F, -x).addScaledVector(N, -y).addScaledVector(C, -z), F, N, pol: v(pol), fi: FIW, fest: true }; };
const tuerP = (x, y, z) => blatt.localToWorld(v(x, y, z)), LX = .815, LY = 1.040, LZ = .040;
const T1 = D('WERK', .45), T2 = D('WERK', 1.15), TK = D('KLICK', .55), TR = D('KLICK', .85), CW = D('WERK', -.05) - EP, CS2 = D('S2', -.15) - EP, CM3 = D('M3', -.15) - EP, CM11 = D('M11', -.12) - EP, CWEG = D('WEG', -.05) - EP, CS12 = D('S12', -.15) - EP, CLI = D('LICHT', -.05) - EP, AN = D('LICHT', .78);
const arbeit = (t) => t > T2 && t < TK, dreh = (t) => (arbeit(t) ? 9 * sin(t * 5.3) * (.6 + .4 * ns(t * 1.7, 3)) : 0) + 38 * zw(t, TK - .30, TK) * (1 - zw(t, TR, TR + .3));   // Drehung des Werkzeugs um die eigene Achse
const steckt = (t) => zw(t, T1, T2) * (1 - zw(t, TR, TR + .45));   // 1 = Spitze sitzt im Schloss
const wkH = window.wkH = (t) => { const k = steckt(t), P = tuerP(LX, LY, LZ - .012), ab = mix(.10, 0, k), w = arbeit(t) ? .0012 * sin(t * 9) : 0; P.add(v(.012 * (1 - k), -.015 * (1 - k) + w, WL + ab)); const r = dreh(t) * G_ * .55, um = (q) => q.applyAxisAngle(v(0, 0, -1), r); return greif(P, um(v(NEIG[0], NEIG[1], -1)), um(v(-1, -.22, .05))); };
const handTuer = () => ({ p: tuerP(.16, 1.40, .0225 + .030), F: v(.12, 1, 0), N: v(0, 0, -1), pol: v(.9, -1, .3), fi: 'flach', fest: true });
const ablage = () => greif(s.brust(-.17, -.16, .30), s.dir(.18, .25, 1), s.dir(1, -.2, .1));   // Werkzeug vor dem Bauch bereit
const klingelZ = () => { const F = v(-.86, .34, -.36).normalize(), sp = v(.805, 1.385, .050); return { p: sp.addScaledVector(F, -(s.hand.Right.m3 + .035)), F, N: v(-.25, -.5, -.8), pol: v(.6, -1, .1), fi: 'zeigen', fest: true }; };
const mantelH = (q) => () => ({ p: v(mix(-.50, -.655, q), 1.24, mix(-1.28, -1.41, q)), F: v(-1, .10, -.50), N: v(-.1, -.35, -1), pol: v(-.2, -1, .6), fi: 'greifen', fest: true });

const boden3 = v(0, .0, D3), lukeB = v(0, 2.55, -2.6), taste = v(-.80, 1.3, -1.45);
const RM = {
  emo: [[0, 'nervoes', .7], [w0('M0', 2), 'lauern', .6], [D('S0'), 'ruhig'], [D('M1', -.1), 'traurig', .55], [w0('M1', 2), 'falsch', .45], [D('M2', -.1), 'erstaunt', .5], [w0('M2', 4), 'falsch', .7], [D('S2'), 'misstrauen', .5], [D('M3', -.2), 'falsch', .85], [D('S3'), 'ruhig'], [D('M4', -.1), 'hoffnung', .7], [w0('M4', 3), 'falsch', .6], [D('S4', .3), 'lauern', .5], [D('M5', -.15), 'falsch', .9], [w0('M5', 3), 'boese', .35, .6], [D('S5', .4), 'freude', .5], [D('M6', -.1), 'verliebt', .8], [w0('M6', 2), 'freude', .7], [D('M7', -.1), 'verliebt', .9], [w0('M7', 4), 'zwinkern', .55, .3], [B('M7', .05), 'falsch', .7], [D('M8', -.1), 'falsch', .8], [D('WERK'), 'lauern', .7], [D('S9'), 'misstrauen', .8], [D('M9', -.1), 'falsch', .7], [w0('M9', 2), 'traurig', .4], [w0('M9', 6), 'lauern', .8], [D('M10', -.1), 'ruhig'], [w0('M10', 3), 'falsch', .9], [B('M10', -.1), 'boese', .45, .6], [D('KLICK', .5), 'hoffnung', .9], [D('M11', -.2), 'erleichtert', .8], [w0('M11', 1), 'falsch', .9], [B('M11', -.2), 'boese', .6], [D('WEG'), 'ruhig'], [D('M12', -.3), 'ruhig', .9], [w0('M12', 4), 'freude', .8, .5], [w0('M12', 7), 'falsch', .85, .5], [w0('M12', 9), 'boese', .75, .6], [D('M13', -.2), 'freude', .8, .5], [w0('M13', 2), 'irre', .75, .5]],
  blick: [[0, zuS], [w0('M0', 5, -.1), v(-.1, 1.6, -.1)], [B('M0'), zuS], [w0('M1', 2), v(.1, 1.2, 0)], [w0('M1', 6), zuS], [w0('M2', 5), zuS], [D('S2', .3), v(.72, 1.4, 0)], [D('M3'), zuS], [w0('M4', 3), v(0, 1.3, -.1)], [w0('M4', 5), zuS], [w0('M6', 0), v(.6, 2.1, 1.8)], [w0('M6', 2), zuS], [w0('M7', 0), v(.4, .3, 1.2)], [w0('M7', 4), zuS], [D('WERK', -.1), () => tuerP(LX, LY, 0)], [D('M9', -.1), zuS], [w0('M9', 6, -.1), v(.7, 2.9, .6)], [B('M9', .1), zuS], [D('KLICK', .3), () => tuerP(LX, LY, 0)], [D('M11', -.15), v(.0, 1.5, -2)], [w0('M11', 1), v(1.3, 1.55, .5)], [w0('M11', 4), v(.1, 1.45, -2.4)], [D('WEG'), v(0, .4, -2.4)], [D('WEG', 1.8), v(0, 1.6, -4)]],
  rumpf: [[0, [8, 10, 0, 0, 0, 0]], [w0('M0', 5), [11, 4, 5, 0, 0, 0]], [D('M1'), [4, 6, 3, 0, 0, 0]], [w0('M2', 4), [8, 10, -3, 0, 0, 0]], [D('M3'), [3, 6, 4, 0, 0, 0]], [D('M4'), [2, -6, 0, 0, 0, 0]], [D('M5', -.1), [9, 8, 5, 0, 0, 0], .8], [D('M6'), [2, 0, -3, 0, 0, 0]], [D('M7'), [6, 6, 3, 0, 0, 0]], [D('M8'), [10, 8, 5, 0, 0, 0]], [D('WERK'), [9, 0, 0, 0, 0, 0]], [w0('M9', 6), [2, 4, -4, 0, 0, 0]], [D('M10'), [10, 0, 4, 0, 0, 0]], [D('M11', -.15), [4, 0, 0, 0, 0, 0]], [w0('M11', 1), [6, -8, 0, 0, 0, 0]], [D('WEG'), [5, 0, 0, 0, 0, 0]]],
  links: [[0, 'haengen'], [w0('M1', 2, -.1), ['erklaeren', {}], .6], [B('M1'), 'haengen'], [D('M4', -.1), 'offen', .5], [B('M4', .1), 'haengen'], [w0('M7', 1, -.1), 'erklaeren'], [B('M7'), 'haengen'], [w0('M9', 6, -.1), 'zahl', .75], [B('M9', .1), 'haengen']],
  rechts: [[0, 'ruhig'], [B('M0', .1), 'haengen'], [w0('M2', 4, -.1), 'ruhig'], [B('M2'), 'haengen'], [D('M3', -.1), 'brust', .6], [B('M3', .2), 'haengen'], [w0('M5', 0, .1), 'brust', .6], [w0('M5', 3), 'offen'], [B('M5', .2), 'haengen'], [w0('M6', 2), 'erklaeren'], [B('M6'), 'haengen'], [w0('M8', 1, -.1), 'erklaeren'], [B('M8'), 'haengen'], [D('M11', .1), 'brust', .5], [w0('M11', 3), 'haengen']],
};
const RS = {
  emo: [[0, 'muede', .8], [D('M0', .8), 'verwirrt', .7], [D('S0', -.1), 'misstrauen', .8], [D('M1', .5), 'nachdenklich', .6], [D('S1', -.15), 'genervt', .8], [D('M2', .5), 'misstrauen', .6], [D('S2', -.3), 'misstrauen', 1], [B('S2'), 'nachdenklich', .6], [D('S3', -.1), 'entschlossen', .6], [D('M4', .8), 'genervt', .7], [D('S4', -.1), 'entschlossen', .9], [w0('S4', 6), 'misstrauen', .9], [D('S5', -.2), 'konzentriert', .8], [D('M6', .8), 'erstaunt', .4], [D('S6', -.1), 'misstrauen', .7], [D('S7', -.1), 'konzentriert', .8], [D('M8', .8), 'nachdenklich', .7], [D('S8', -.1), 'muede', .7], [w0('S8', 2), 'entschlossen', .5], [D('WERK'), 'konzentriert', .9], [D('S9', -.05), 'verwirrt', .9], [w0('S9', 1), 'misstrauen', .8], [D('M9', 1), 'nachdenklich', .7], [D('S10', -.1), 'erstaunt', .5], [w0('S10', 1), 'misstrauen', .6], [D('M10', .5), 'verwirrt', .6], [D('KLICK', -.1), 'konzentriert', 1], [TK, 'erleichtert', .6], [D('S11'), 'stolz', .7], [D('S12', -.2), 'konzentriert', .8], [w0('S12', 1, -.1), 'erstaunt', .5], [D('S13', -.1), 'erstaunt', .7], [w0('S13', 3), 'stolz', .5], [D('LICHT'), 'konzentriert', .8], [AN, 'stolz', .6], [D('A0', .1), 'schreck', .9, .16], [D('S14', -.1), 'nervoes', .9], [w0('S14', 2), 'falsch', .5], [D('A1', .3), 'verwirrt', .8], [w0('A1', 5), 'schreck', .5], [D('S15', -.2), 'verwirrt', 1], [w0('S15', 5), 'verzweifelt', .55], [w0('S15', 9), 'angst', .6], [D('A2', .9), 'nachdenklich', .6], [w0('A2', 7), 'schreck', .6, .3], [D('S16', -.2), 'angst', .9], [D('POCH', .25), 'schreck', .9, .15]],
  blick: [[0, zuM], [D('M0', 1.6), zuM], [B('M1', -.6), v(0, 1.4, -.1)], [D('S1', .1), zuM], [CS2, v(.72, 1.40, .02)], [w0('S2', 3, -.1), v(-.5, 1.6, .9)], [CM3, zuM], [D('M7', .5), v(0, .6, 0)], [D('M7', 1.9), zuM], [w0('S8', 0, .3), v(.36, 1.05, 0)], [CW, () => tuerP(LX, LY, 0)], [D('S10', -.2), v(-.45, 1.45, .75)], [D('KLICK', -.1), () => tuerP(LX, LY, 0)], [D('S11', -.1), v(-.4, 1.45, .6)], [w0('S11', 1), v(0, 1.3, -1)], [D('AUF'), v(0, 1.2, -1.5)], [CWEG, zuM], [CS12, v(-.8, 1.5, -1.1)], [w0('S12', 0, .6), v(.8, 1.7, -1.0)], [w0('S12', 1), v(0, 1.5, -2)], [D('KNARZ'), v(0, .5, -1.4)], [D('S13', -.1), v(0, .02, D3 - .1)], [w0('S13', 3), v(-.3, 1.4, -2.2)], [CLI, taste], [AN + .1, v(0, 1.9, -1.9)], [D('A0', .12), zuA], [D('S15', -.1), v(.5, 1.2, -2.2)], [w0('S15', 1), zuA], [w0('S15', 6), v(-.8, 1.5, -2.2)], [w0('S15', 8), v(0, .1, -1.7)], [w0('S15', 9), zuA], [D('S16', -.1), v(.5, 1.3, -2.5)], [w0('S16', 2), v(-.4, 1.4, -2.6)], [D('POCH', .2), lukeB]],
  rumpf: [[0, [2, 0, 0, 0, 0, 0]], [D('S0'), [6, -4, 2, 0, 0, 0]], [D('S1'), [-1, 6, -2, 0, 0, 0]], [CS2, [4, 6, 0, 0, 0, 0], .02], [CM3, [1, 0, 0, 0, 0, 0], .02], [D('S4', -.1), [-3, 4, 0, 0, 0, 0]], [w0('S4', 6), [6, -4, 3, 0, 0, 0]], [D('S5'), [4, 0, 0, 0, 0, 0]], [D('S7'), [6, -4, 3, 0, 0, 0]], [D('S8'), [0, 8, 0, 0, 0, 0]], [CW, [20, 6, 0, .0, -.03, 0], .02], [w0('S9', 1, -.3), [25, 2, 4, 0, -.04, 0], .6], [D('S10', -.25), [18, 8, 0, 0, 0, 0], .5], [D('KLICK', -.1), [22, 6, 0, 0, -.04, 0]], [D('S11'), [10, 4, 0, 0, 0, 0]], [D('AUF', .1), [14, 0, 0, 0, 0, 0]], [CM11, [2, 0, 0, 0, 0, 0], .02], [CS12, [12, -10, 0, 0, 0, 0], .02], [w0('S12', 0, .6), [10, 14, 0, 0, 0, 0]], [D('KNARZ', -.1), [6, 0, 0, 0, 0, 0]], [D('S13', -.1), [13, 0, 0, 0, 0, 0]], [w0('S13', 3), [3, 0, 0, 0, 0, 0]], [CLI, [9, -26, 7, 0, 0, 0], .02], [AN + .15, [2, -12, 0, 0, 0, 0]], [D('A0', .1), [-7, 0, 0, 0, 0, 0], .25], [D('S14', .1), [3, 0, 0, 0, 0, 0]], [D('S15', -.1), [6, 0, 3, 0, 0, 0]], [w0('S15', 5), [2, 6, -3, 0, 0, 0]], [D('S16', -.1), [6, 0, 0, 0, 0, 0]], [D('POCH', .2), [-5, 0, 0, 0, 0, 0], .3]],
  links: [[0, 'haengen'], [D('S1', -.1), 'offen', .5], [B('S1', .1), 'haengen'], [CS2, 'haengen', .02], [CM3, 'haengen', .02], [D('S4', .2), 'ruhig'], [B('S4'), 'haengen'], [CW, handTuer, .02], [D('AUF', .62), 'haengen', .85], [D('KNARZ'), 'haengen'], [CLI, mantelH(0), .02], [CLI + .08, mantelH(1), .5], [AN + .22, mantelH(0), .4], [AN + .5, 'haengen', .5], [D('S14', -.25), 'abwehr', .55], [B('S14'), 'haengen'], [D('S15'), 'offen', .5], [B('S15', .1), 'haengen'], [D('POCH', .4), 'brust', .6]],
  rechts: [[0, 'huefte'], [CS2, klingelZ, .02], [CM3, 'haengen', .02], [D('S3', -.1), 'offen', .5], [B('S3', .1), 'huefte', .7], [D('S5', -.1), 'zahl'], [B('S5'), 'huefte', .7], [D('S7', -.1), 'zahl'], [B('S7'), 'huefte', .7], [CW - .4, 'haengen', .3], [CW, () => wkH(cam.t), .02], [D('S11'), ablage, .6], [CM11, 'haengen', .02], [D('S14', -.25), 'abwehr', .55], [w0('S14', 2), 'erklaeren'], [B('S14', .1), 'haengen'], [w0('S15', 5), 'zahl', .4], [B('S15', .1), 'haengen']],
};
const RA = {
  emo: [[0, 'schreck', .8], [w0('A0', 3), 'angst', 1], [D('S14'), 'panik', .5], [D('A1', -.15), 'verwirrt', .9], [w0('A1', 2, -.1), 'angst', .9], [D('S15', .4), 'misstrauen', .8], [w0('S15', 5), 'angst', .7], [D('A2', -.1), 'nervoes', .9], [w0('A2', 5, -.1), 'angst', 1], [w0('A2', 8), 'weinen', .5], [B('A2'), 'angst', 1], [D('POCH', .2), 'schreck', 1, .16], [D('A3', -.1), 'panik', .7], [w0('A3', 2), 'verzweifelt', .9]],
  blick: [[0, zuS], [w0('A1', 1), v(0, 1.4, 1)], [w0('A1', 2), zuS], [w0('A2', 0, .2), v(-.2, 1.1, .1)], [w0('A2', 4), zuS], [w0('A2', 6), v(.6, .9, -2)], [w0('A2', 8), zuS], [D('POCH', .2), lukeB]],
  rumpf: [[0, [-4, 0, 0, 0, 0, 0]], [D('A1'), [4, 0, 4, 0, 0, 0]], [w0('A1', 2), [0, 0, 0, 0, 0, 0]], [D('A2'), [6, 6, 0, 0, 0, 0]], [w0('A2', 8), [3, 0, 3, 0, 0, 0]], [D('POCH', .2), [-6, 0, 0, 0, 0, 0], .3]],
  links: [[0, 'pulli'], [D('A1'), 'offen', .5], [B('A1'), 'pulli', .6], [D('A2', .1), 'erklaeren'], [w0('A2', 6), 'pulli'], [D('POCH', .25), 'mund', .4], [D('A3', -.15), 'pulli', .4]],
  rechts: [[0, 'abwehr'], [D('S14', .6), 'pulli', .7], [w0('A2', 0, -.1), 'pulli'], [D('A3', -.15), () => ({ p: a.brust(-.20, .20, .24), F: v(-.05, 1, .45), N: v(.8, .1, .5), pol: v(-.8, -1, 0), fi: 'zeigen' }), .45]],
};
// Wege und Standorte: Wechsel liegen genau auf den Schnitten, sichtbare Wege sind echte Schritte
const still_ = [-.03, .03], WG = { t0: D('WEG', .05), t1: D('WEG', 3.5), von: [0, .10], nach: [0, -3.20], schritt: .66, richtung: 180, start: 180, blick: 180, breit: .8 }, WK = { t0: D('KNARZ', .02), t1: D('KNARZ', 1.85), von: [0, .12], nach: [0, -.95], schritt: .53, richtung: 180, start: 180, blick: 180, breit: .8 };
const phM = (t) => t < CW ? { ort: [-.38, .84, 62], stand: still_ } : t < CM11 ? { ort: [-.46, 1.04, 112], stand: still_ } : t < WG.t0 ? { ort: [0, .10, 180], stand: [0, 0] } : { weg: WG };
const phS = (t) => t < CS2 ? { ort: [.42, .80, -62], stand: still_ } : t < CM3 ? { ort: [1.16, .52, -122], stand: still_ } : t < CW ? { ort: [.42, .80, -62], stand: still_ } : t < CM11 ? { ort: [.185, .525, 180], stand: [.05, -.10] } : t < CS12 ? { ort: [.72, .72, -140], stand: still_ } : t < WK.t0 ? { ort: [0, .12, 180], stand: [0, 0] } : t < CLI ? { weg: WK } : { ort: [0, -.95, 180], stand: still_ };
const offen = (t) => t < TK ? 0 : 2.2 * zw(t, TK, TK + .12) + 105.8 * zug((t - D('AUF', .12)) / 1.45, 0);
function hausAn(t) {
  blatt.rotation.y = offen(t) * G_; blatt.updateMatrixWorld(true); cam.t = t; m.kopfW.set(-.4, 1.72, .84); s.kopfW.set(.45, 1.58, t > CLI ? -.95 : .8); a.kopfW.set(0, 1.5, -3.70); m.gegen = [s]; s.gegen = [m]; a.gegen = [];
  const daM = t < D('WEG', 3.55), daA = t > AN - .05; const om = { ...phM(t), emo: RM.emo, blick: RM.blick, rumpf: RM.rumpf, starr: (q) => q > D('M10') && q < B('M10') }, os = { ...phS(t), emo: RS.emo, blick: RS.blick, rumpf: RS.rumpf, zittern: t > D('A0') ? .5 : 0, starr: (q) => q > D('POCH') }, oa = { ort: [0, -3.75, 0], stand: still_, emo: RA.emo, blick: RA.blick, rumpf: RA.rumpf, zittern: t > D('POCH') ? 1.3 : .8, starr: (q) => q > D('POCH') };
  for (let i = 0; i < 2; i++) { if (daM) m.koerper(t, om); if (daA) a.koerper(t, oa); s.koerper(t, os); }
  s.arme(t, RS.links, RS.rechts); s.gesicht(t); if (daM) { m.arme(t, RM.links, RM.rechts); m.gesicht(t); } if (daA) { a.arme(t, RA.links, RA.rechts); a.gesicht(t); }
  if (t > CW && t < CM11) { werkzeug.visible = true; const h = s.inHand('Right', 0, 0), P = griffP(h); werkzeug.position.copy(P); const ziel = tuerP(LX, LY, LZ - .012), k = t < D('S11') ? weich(steckt(t) * 1.6) : 0, d0 = h.F.clone().addScaledVector(h.N, .12).normalize(), d1 = t < D('S11') ? v(0, 0, -1).lerp(ziel.sub(P).normalize(), k).normalize() : d0; const q = new THREE.Quaternion().setFromUnitVectors(v(0, 0, 1), d1); werkzeug.quaternion.copy(q); werkzeug.rotateZ(dreh(t) * G_); window.telAb = [P.distanceTo(tuerP(LX, LY, LZ - .012)) - WL, 0]; }
  haus.diele.position.y = -.016 - .010 * zw(t, WK.t0 + 1.16, WK.t0 + 1.34) * (1 - zw(t, D('LICHT', 1), D('LICHT', 1.3)));
  leiter.visible = t > D('LUKE', -.2); leiter.position.set(0, mix(2.16, 2.92, zw(t, D('LUKE', .12), D('LUKE', 1.15)) + .02 * sin(t * 22) * (t < D('LUKE', 1.2) ? 1 : 0)), -2.62); leiter.rotation.x = .10; for (const q of haus.mantel) q.rotation.x = 0; const mb = t > CLI ? (t < AN + .3 ? zw(t, CLI + .15, CLI + .5) : Math.exp(-(t - AN - .3) * 1.6) * cos((t - AN - .3) * 6)) : 0; haus.mantel[0].rotation.x = .10 * mb; haus.mantel[1].rotation.x = -.10 * mb;
}
const HR = (sg) => (t) => { const los = zw(t, D('M13', 1.14), D('M13', 1.62)); return { p: v(sg * (.225 - .12 * los), 1.122 + .07 * Math.sin(los * PI) - .10 * los, -.115 - .52 * los), F: v(-sg * .10, -.02, 1), N: v(0, -1, -.05), pol: v(sg * .9, -.6, .5), fi: { f: [[20, 62, 26], [20, 62, 26], [22, 62, 28], [24, 62, 28]], d: [-6, 8], s: 4 }, fest: true }; };
const TZU = D('M13', 2.02), ZUG = .50;
function lukeAn(t) {
  luke.s.add(MF.obj); const k = zw(t, D('M12', -.25), D('M12', .9)), r = zw(t, D('M13', 1.2), D('M13', 1.8)); m.kopfW.set(0, 1.62, -.1); m.gegen = [];
  const L = v(.05, 1.35, 1.9); const o = { ort: [0, -.42, 0], y: -.12, stand: still_, emo: RM.emo, blick: [[0, L], [w0('M12', 7), v(.5, 1.2, 1.6)], [w0('M12', 9), L]], rumpf: [[0, [6, 0, 0, 0, 0, -.55]], [D('M12', -.25), [15, 0, 0, 0, 0, 0], 1.2], [w0('M12', 4), [19, 3, 4, 0, 0, 0]], [w0('M12', 9), [23, 0, 7, 0, 0, .02], 1.0], [D('M13', -.1), [26, 0, 10, 0, 0, .04], .9], [D('M13', 1.18), [4, 0, 0, 0, 0, -.45], .5]], starr: () => true };
  for (let i = 0; i < 2; i++) m.koerper(t, o); m.arme(t, [[0, HR(1)]], [[0, HR(-1)]]); m.gesicht(t); luke.unten.intensity = mix(1.6, 7.5, k) * (1 - .5 * r); klappe.rotation.y = mix(-100, 0, Math.pow(cl((t - TZU + ZUG) / ZUG), 2)) * -G_;
}

// ------------------------------------------------------------ Kamera
const cam = (q, z, fov, wack = 1) => { const t = cam.t; kam.fov = fov; kam.position.set(q[0] + ns(t * .6, 21) * .008 * wack, q[1] + ns(t * .5, 22) * .008 * wack, q[2]); kam.up.set(ns(t * .3, 23) * .006 * wack + (cam.kipp || 0), 1, 0); kam.lookAt(z[0], z[1], z[2]); kam.setViewOffset(W, H, 0, cam.hoch ?? 95, W, H); kam.updateProjectionMatrix(); };
const plus = (h, o) => [h.x + o[0], h.y + o[1], h.z + o[2]], nah = (h, von, bis, u, o = [0, -.03, 0], fov = 36, wack) => cam(plus(h, V(von, bis, u)), plus(h, o), fov, wack);
const zwei = (x, y, u, seite = 0, hoch = .05, kk = 1, wack) => { const c = x.clone().add(y).multiplyScalar(.5), b = Math.max((Math.abs(x.x - y.x) / 2 + .19) / .205, (Math.abs(x.y - y.y) / 2 + .27) / .35) * kk * mix(1.07, .98, u) + Math.abs(x.z - y.z) / 2, d = v(seite, hoch, 1).normalize().multiplyScalar(b); c.y -= .05; cam.hoch += 60; const zz = Math.min(c.z + d.z, 3.25); cam([c.x + d.x * .7, c.y + d.y, zz], c.toArray(), 2 * Math.atan(Math.tan(20 * G_) * Math.max(1, b / (zz - c.z))) / G_, wack); };
const vorS = (h, g, von, bis, u, o = [0, -.05, 0], fov = 38, wack) => { const r = (q) => { const b = g * PI / 180; return [q[2] * sin(b) + q[0] * cos(b), q[1], q[2] * cos(b) - q[0] * sin(b)]; }; nah(h, r(von), r(bis), u, r(o), fov, wack); };

// ------------------------------------------------------------ Einstellungen
const SCH = [], E_ = (t0, ort, fn) => SCH.push([t0, Object.assign(fn, { ort })]), A = (t0, fn) => E_(t0, 'haus', fn), ohne = (...L) => L.forEach((f) => (f.obj.visible = false));
const xM = (von, bis, o, fov) => (t, u, q, X) => vorS(X.M, 40, von, bis, u, o, fov), xS = (von, bis, o, fov) => (t, u, q, X) => vorS(X.S, -38, von, bis, u, o, fov);
A(0, (t, u, q, X) => vorS(X.M, 40, [.02, -.04, 1.02], [.0, -.03, .84], u));
A(D('S0', -.12), (t, u, q, X) => zwei(X.M, X.S, u, .0, .02, 1.04));
A(D('M1', -.14), xM([.10, -.02, 1.06], [.08, -.02, .92]));
A(D('S1', -.16), xS([-.08, -.04, 1.12], [-.06, -.04, 1.02]));
A(D('M2', -.12), xM([-.06, -.03, 1.04], [-.05, -.03, .90]));
A(CS2 + EP, (t, u, q, X) => { ohne(MF); cam.hoch = 40; cam(V([.46, 1.50, 1.52], [.50, 1.49, 1.38], u), [.90, 1.44, .15], 42, .6); });
A(CM3 + EP, (t, u, q, X) => vorS(X.M, 40, [.0, -.06, .98], [.0, -.05, .82], u));
A(D('S3', -.13), xS([.10, -.02, 1.14], [.08, -.02, 1.06]));
A(D('M4', -.12), xM([.08, .0, 1.16], [.06, .0, 1.04], [0, -.08, 0]));
A(D('S4', -.15), xS([-.04, -.06, 1.08], [-.03, -.05, .94]));
A(w0('S4', 6, -.1), (t, u, q, X) => zwei(X.M, X.S, u, -.10, .02, 1.0));
A(D('M5', -.16), (t, u, q, X) => vorS(X.M, 40, [.03, -.06, .96], [.02, -.04, .74], u, [0, -.04, 0]));
A(D('S5', -.16), xS([.06, -.03, 1.14], [.04, -.03, 1.04], [0, -.08, 0]));
A(D('M6', -.16), xM([-.10, -.02, 1.02], [-.07, -.02, .88]));
A(D('S6', -.14), xS([-.10, -.03, 1.0], [-.09, -.03, .95]));
A(D('M7', -.13), xM([.10, .0, 1.08], [.06, -.02, .86]));
A(D('S7', -.13), (t, u, q, X) => zwei(X.M, X.S, u, .12, .02, .98));
A(D('M8', -.13), xM([.0, -.05, .92], [.0, -.04, .80]));
A(D('S8', -.13), xS([.05, -.03, 1.10], [.03, -.03, 1.0]));
const amSchloss = (von, bis, fov = 34, z = [.30, 1.07, .06]) => (t, u) => { cam.hoch = 0; cam(V(von, bis, u), z, fov, .4); return { werk: 2 }; };
A(CW + EP, amSchloss([-.17, 1.22, .36], [-.13, 1.20, .33], 47, [.31, 1.05, .085]));
A(D('WERK', 1.35), (t, u, q, X) => { cam.hoch = 130; cam(V([1.60, 1.48, .12], [1.52, 1.47, .13], u), [.10, 1.30, .40], 50, .6); return { werk: 1 }; });
A(w0('S9', 1, -.14), amSchloss([-.02, 1.17, .22], [.03, 1.15, .17], 44, [.35, 1.055, .025]));
A(D('M9', -.2), (t, u, q, X) => { ohne(SF); werkzeug.visible = false; vorS(X.M, 88, [.05, -.04, 1.08], [.03, -.03, .92], u); return { werk: 3 }; });
A(w0('M9', 6, -.1), (t, u, q, X) => { ohne(SF); werkzeug.visible = false; vorS(X.M, 88, [-.10, -.10, .96], [-.08, -.10, .86], u, [0, -.02, 0]); return { werk: 3 }; });
A(D('S10', -.2), (t, u, q, X) => { cam.hoch = 130; cam(V([-1.05, 1.50, .10], [-.98, 1.50, .13], u), [.10, 1.43, .37], 46, .6); ohne(MF); return { werk: 4 }; });
A(D('M10', -.2), (t, u, q, X) => { ohne(SF); werkzeug.visible = false; vorS(X.M, 88, [.02, -.05, .90], [.01, -.03, .66], u, [0, -.03, 0], 37); return { werk: 3 }; });
A(D('KLICK', -.08), amSchloss([-.15, 1.21, .32], [-.11, 1.19, .29], 46, [.32, 1.05, .065]));
A(D('S11', -.05), (t, u, q, X) => { cam.hoch = 130; cam(V([-1.05, 1.48, .06], [-.98, 1.48, .09], u), [.10, 1.43, .46], 45, .6); ohne(MF); return { werk: 4 }; });
A(D('AUF', -.02), (t, u) => { cam.hoch = 60; cam(V([.34, 1.42, -2.15], [.28, 1.42, -1.95], u), [-.02, 1.22, 0], 46, .6); return { licht: 'dunkel' }; });
A(CM11 + EP, (t, u, q, X) => { vorS(X.M, 180, [.06, -.05, 1.02], [.04, -.04, .88], u); return { licht: 'dunkel', mond: 1.5 }; });
A(CWEG + EP, (t, u, q) => { ohne(SF); cam.hoch = 0; cam([.70, .42, -.62], [-.02, .10, -.92], 58, .4); return { licht: 'dunkel', fuss: 1 }; });
A(D('WEG', 1.95), (t, u) => { cam.hoch = 60; cam(V([-.42, 1.56, 2.35], [-.36, 1.54, 2.15], u), [.10, 1.28, -.6], 42, .7); return { licht: 'dunkel', mond: .2 }; });
A(CS12 + EP, (t, u, q, X) => { ohne(MF); vorS(X.S, 180, [.10, -.03, 1.12], [.08, -.03, 1.0], u); return { licht: 'dunkel', mond: 1.5 }; });
A(D('KNARZ', -.04), (t, u) => { cam.hoch = 0; cam([.70, .42, -.62], [-.02, .10, -.92], 58, .4); return { licht: 'dunkel', fuss: 1 }; });
A(D('S13', -.1), (t, u, q, X) => { vorS(X.S, 180, [-.08, -.06, 1.10], [-.06, -.05, .98], u, [0, -.07, 0]); return { licht: 'dunkel', mond: 1.6 }; });
A(CLI + EP, (t, u) => { cam.hoch = 40; cam(V([.52, 1.60, -2.75], [.48, 1.59, -2.66], u), [-.22, 1.38, -1.12], 52, .5); return { licht: t < AN ? 'dunkel' : 'hell', mond: 1.4 }; });
A(D('A0', -.14), (t, u) => { cam.hoch = 40; ohne(SF); cam(V([.10, 1.60, -.72], [.08, 1.60, -.92], u), [0, 1.52, -3.7], 50, 1.2); return { licht: 'hell' }; });
A(w0('A0', 3, -.1), (t, u, q, X) => { ohne(SF); vorS(X.A, 0, [.06, .0, 1.04], [.04, .0, .90], u); return { licht: 'hell' }; });
A(D('S14', -.13), (t, u, q, X) => { vorS(X.S, 180, [.06, -.02, 1.36], [.05, -.02, 1.26], u, [0, -.17, 0]); return { licht: 'hell' }; });
A(D('A1', -.17), (t, u, q, X) => { ohne(SF); vorS(X.A, 0, [-.10, .0, 1.02], [-.07, .0, .84], u); return { licht: 'hell' }; });
A(D('S15', -.2), (t, u, q, X) => { vorS(X.S, 180, [-.06, -.03, 1.08], [-.05, -.03, .98], u, [0, -.06, 0]); return { licht: 'hell' }; });
A(w0('S15', 5, -.1), (t, u) => { cam.hoch = 40; cam(V([-.46, 1.70, -4.18], [-.42, 1.68, -4.10], u), [.02, 1.45, -1.0], 46, .9); return { licht: 'hell' }; });
A(D('A2', -.2), (t, u, q, X) => { ohne(SF); vorS(X.A, 0, [.10, .0, 1.02], [.06, -.01, .84], u); return { licht: 'hell' }; });
A(w0('A2', 7, -.05), (t, u, q, X) => { vorS(X.S, 180, [.04, -.03, 1.0], [.03, -.03, .82], u); return { licht: 'hell' }; });
A(w0('A2', 8, -.05), (t, u, q, X) => { ohne(SF); vorS(X.A, 0, [-.04, .0, .90], [-.03, .0, .76], u); return { licht: 'hell' }; });
A(D('S16', -.25), (t, u, q, X) => { vorS(X.S, 180, [.0, -.10, .96], [.0, -.12, .82], u); return { licht: 'hell' }; });
A(D('A3', -.1), (t, u, q, X) => { ohne(SF); vorS(X.A, 0, [.12, -.16, 1.06], [.08, -.15, .88], u, [0, -.02, 0], 39); return { licht: 'hell' }; });
A(D('LUKE', -.04), (t, u) => { ohne(SF, AF); cam.hoch = 0; cam(V([.10, 1.10, -1.50], [.06, 1.25, -1.62], weich(u)), [0, 2.55, -2.52], 50, 1); return { licht: 'hell', kraft: .8, schacht: 1 }; });
E_(D('M12', -.25), 'luke', (t, u) => { cam.hoch = 40; cam.kipp = mix(-.16, -.08, u); cam(V([.30, 1.18, 1.95], [.20, 1.28, 1.62], weich(u)), [0, 1.52, -.05], 37, 1.3); });
E_(w0('M12', 9, -.15), 'luke', (t, u) => { cam.hoch = 60; cam.kipp = mix(.07, .10, u); cam(V([-.10, 1.36, 1.34], [-.05, 1.42, 1.10], u), [.02, 1.58, .1], 36, 1.1); });
A(D('M13', -.32), (t, u, q, X) => { ohne(SF); vorS(X.A, 0, [.04, -.12, .86], [.03, -.12, .78], u, [0, -.02, 0], 37, 1.4); return { licht: 'hell', kraft: .85 }; });
E_(D('M13', .10), 'luke', (t, u) => { cam.hoch = 20; cam.kipp = -.05; cam(V([.04, 1.30, 1.75], [.02, 1.34, 1.62], u), [0, 1.52, .0], 37, 1); });
const SCHWARZ = TZU + .10; SCH.push([SCHWARZ, null]); SCH.sort((x, y) => x[0] - y[0]);
LOOKS.nacht = { kontrast: 1.06, vig: .74, linie: 2.7 }; LOOKS.dunkel = { kontrast: 1.08, vig: .85, linie: 2.7, tint: '#dfe9ff', saett: .9 };

// ------------------------------------------------------------ Bild zeichnen
const UF = { mann: '#ff8a5c', schlosser: '#7fd4ff', anna: '#ffe14a' }; let letzter = '';
function text(z, y, gr, farbe, o = {}) { G.font = `800 ${gr}px Mont`; G.textAlign = 'center'; G.lineJoin = 'round'; G.lineWidth = gr * .24; G.strokeStyle = 'rgba(6,5,8,.96)'; if (o.kontur !== false) G.strokeText(z, W / 2, y); G.fillStyle = farbe; G.fillText(z, W / 2, y); }
const mitte = {}, aus = () => { FIG.forEach((x) => (x.obj.visible = false)); werkzeug.visible = false; haus.s.add(...FIG.map((f) => f.obj)); }, wo = (t) => { let i = SCH.length - 1; while (i > 0 && SCH[i][0] > t + 1e-4) i--; return i; }, spiel = (fn, t) => (fn.ort === 'luke' ? lukeAn(t) : hausAn(t)); aus();
window.spieler = { a, m, s };
window.geraetTief = (p) => (p.z < .03 && p.z > -.064 ? .0075 : .0032) - Math.hypot(p.x, p.y) - (p.z < -.066 || p.z > WL ? 1 : 0);
window.probe = (nr) => { const t = nr / plan.fps, i = wo(t), fn = SCH[i][1]; if (!fn) return [i]; cam.t = t; aus(); spiel(fn, t); return [i, Object.entries(window.spieler).filter(([, q]) => q.f.obj.visible), werkzeug.visible ? werkzeug : null]; };
window.bildAt = (nr) => {
  const t = nr / plan.fps; cam.t = t; cam.kipp = 0; cam.hoch = 95; const i = wo(t), [t0, fn] = SCH[i], t1 = SCH[i + 1]?.[0] ?? plan.dauer; G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
  if (fn) { const w = fn.ort === 'luke' ? luke : haus; let r;
    if (!mitte[i]) { aus(); cam.t = (t0 + t1) / 2; spiel(fn, cam.t); mitte[i] = { M: m.kopfW.clone(), S: s.kopfW.clone(), A: a.kopfW.clone() }; cam.t = t; } aus(); spiel(fn, t);
    r = fn(t, cl((t - t0) / (t1 - t0)), t - t0, mitte[i]) || {}; w.zeit(t);
    if (w === haus) { const L = r.licht || 'treppe', d = L === 'dunkel', h = L === 'hell', k = (r.kraft ?? 1) * (.98 + .02 * ns(t * 9, 3)); w.hemi.intensity = d ? .30 : .85 * k; const vorn = L === 'treppe' && !r.werk; w.treppe.intensity = h ? 5 : (vorn ? 5.5 : 10.5) * k; w.werk.intensity = r.werk === 2 ? 1.5 : r.werk === 1 ? 4.5 : r.werk ? 7 : vorn ? 6 * k : 0; w.werk.position.set(...(vorn ? [kam.position.x * .9 + .05, 1.62, kam.position.z] : r.werk === 2 ? [-.42, 1.18, .16] : r.werk === 4 ? [-1.2, 2.0, .35] : r.werk === 1 ? [1.35, 1.32, .02] : [1.35, 2.2, .75])); w.werk.target.position.set(...(vorn ? [kam.position.x * .1, 1.45, .75] : r.werk === 3 ? [-.4, 1.4, 1.0] : r.werk === 2 ? [.35, 1.04, .10] : [.2, 1.3, .3])); w.innen1.intensity = h ? 15 * k : 0; w.innen2.intensity = h ? 15 * k : 0; w.mond.intensity = d ? 2.2 * (r.mond ?? 1) : h ? 2.6 * k : 0; w.mond.color.set(h ? '#ffe0ae' : '#a9bbdc'); w.fuell.intensity = d ? 1 : 2.4; w.lampe.material.color.set('#fff0c8').multiplyScalar(h ? 1.4 : .10); if (r.fuss) w.mond.intensity = 3.4; w.mond.position.set(r.fuss ? .45 : .35, r.fuss ? .75 : h ? 1.75 : 1.6, r.fuss ? -1.1 : h ? -2.35 : -1.9); w.schacht.intensity = r.schacht ? 3.5 : 0; }
    const lk = r.licht === 'dunkel' ? 'dunkel' : 'nacht'; if (lk !== letzter) { ma.look(LOOKS[lk]); letzter = lk; } ma.zeichne(w.s, kam, t); G.drawImage(ma.r.domElement, 0, 0, W, H);
  } else { const q = t - SCHWARZ; if (q > .75) { G.globalAlpha = cl((q - .75) / .3); text('Hättest DU ihm', 900, 80, '#f3ead8', { kontur: false }); text('geöffnet?', 1015, 112, '#c8232c', { kontur: false }); G.globalAlpha = 1; } }
  { const c = plan.unter.find((u) => t >= u.a - .03 && t < u.b), satz = c && Object.values(Z).find((z) => z.wer === c.wer && c.a >= z.a - .01 && c.a < z.b); if (c && fn && !(satz && t0 > satz.b - .12 && t > satz.b - .1)) { const p = cl((t - c.a + .03) / .1), k = mix(.86, 1, weich(p)); let gr = 74; G.font = `800 ${gr}px Mont`; const wd = G.measureText(c.t).width; let z = [c.t]; if (wd > 900) { const q = c.t.split(' '), n = Math.ceil(q.length / 2); z = [q.slice(0, n).join(' '), q.slice(n).join(' ')].filter(Boolean); const mx = Math.max(...z.map((x) => G.measureText(x).width)); if (mx > 940) gr *= 940 / mx; } z.forEach((x, j) => text(x, 1440 + (j - (z.length - 1) / 2) * 88, gr * k, UF[c.wer])); } }
};
window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23);
window.schnitte = SCH.map((q) => q[0]); window.szenen = SCH.map((q) => [q[0], q[1] ? q[1].ort : 'schwarz']); window.bereit = true;
