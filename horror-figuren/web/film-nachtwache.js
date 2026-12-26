// "Kamera neun": Toni bewacht ein leeres Kaufhaus, der Schrank hinter ihr ist der Raum auf Kamera neun. Drehbuch: buecher/nachtwache.md, alle Zeiten aus plan.json.
import { THREE, M, v, ns, cl, zug, umStab, plan, Z, zt, weich, mix, V, zw, an, SP, toni, radke, neuer, kittel, vorn, anheften, hand, inZange, lageQ, lageZ, rolle, schnitte, WUNSCH, FI } from '/regie-nachtwache.js';
import * as O from '/orte-nachtwache.js'; import { LOOKS } from '/paare.js'; import { belichte } from '/blende.js';
const W = 1080, H = 1920, PI = Math.PI, GR = PI / 180, sin = Math.sin, cos = Math.cos, D = zt, { MT, TUCH, licht } = O;
document.fonts.add(await new FontFace('Caveat', 'url(/schrift/caveat-nachtwache.woff2)', { weight: '700' }).load()); await document.fonts.load('800 60px Mont');
const ma = new M.Maschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }), kam = new THREE.PerspectiveCamera(36, W / H, .02, 70), G = document.getElementById('o').getContext('2d');

// ------------------------------------------------------------ Bilder auf den neun Bildschirmen (einmal aufgenommen, siehe film/schirme-nachtwache.js)
const BILD = {}, NAMEN = ['c0', 'c1', 'c2', 'c3', 'c3s', 'c3g', 'c4', 'c5', 'c6', 'c7', 'c7s', 'n7', 'n7s', 'n6', 'n6w1', 'n6w2', 'nj1', 'nj2']; await Promise.all(NAMEN.map((n) => new Promise((ok) => { const b = new Image(); b.onload = () => { BILD[n] = b; ok(); }; b.onerror = ok; b.src = `/bilder/nw-${n}.jpg`; })));
const MON = Array.from({ length: 9 }, () => { const c = document.createElement('canvas'); c.width = 480; c.height = 360; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { c, t, k: '' }; }), zeig = (i, n, zeit = '') => { const m = MON[i], k = n + zeit; if (m.k === k) return; m.k = k; const g = m.c.getContext('2d'); g.fillStyle = '#07080a'; g.fillRect(0, 0, 480, 360); if (n && BILD[n]) g.drawImage(BILD[n], 0, 0, 480, 360); else if (n && n !== 'aus') { g.fillStyle = '#556'; g.fillRect(20, 20, 440, 320); } if (n && n !== 'aus') { g.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < 360; y += 4) g.fillRect(0, y, 480, 1.4); } m.t.needsUpdate = true; };
const wr = O.wachraum((i) => MON[i].t), sk = O.schrankSzene(), vf = O.verkauf(), ORT = { wr, sk, vf }, { TI, ZETT, FUNKP, LAMPE, NEUN } = O;

// ------------------------------------------------------------ Anbauteile und Handrequisiten
const gr = (bau, ...a) => { const g = new THREE.Group(); bau(wr.w, g, ...a); return g; }, leg = (g, p, q) => { g.visible = true; g.position.copy(p); if (q) g.quaternion.copy(q); }, dq = (rx, ry, rz) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));
const ty = toni.auge0, TK = [.262, .385, .508, .631].map((d) => anheften(toni, d < .45 ? 'Spine2' : d < .6 ? 'Spine1' : 'Spine', -.004, ty - d, (w, g) => { O.knopf(w, g, 0, 0, 0, .0135, '#17151c', 4); }, .001, /^(jacke)/)), LID = TK.map((g, i) => (i === 3 ? O.knopfauge(wr.w, g, 0, 0, .001, .0150, { nass: false, m: TUCH.blau(), saum: TUCH.blauD(), nurZu: 1 }) : null));
const zit = anheften(toni, 'Spine2', .082, ty - .268, (w, g) => O.zitrone(w, g, 1.35), .010, /^(kleidung|jacke|leiste|koerper|kragen)/), etLeer = O.etikettTex(''), et38 = O.etikettTex('38');
const klappe = new THREE.Group(); { const w = wr.w, m = TUCH.blauD(); const f = new THREE.Shape(); f.moveTo(-.060, .040); f.lineTo(.055, .046); f.quadraticCurveTo(.075, -.010, .050, -.062); f.lineTo(-.048, -.050); f.quadraticCurveTo(-.070, 0, -.060, .040); w.platte(f, .005, 0, 0, 0, m, { in: klappe }); const e = w.q(.066, .034, .0016, -.002, -.020, .0056, O.stoff('#ffffff', { map: etLeer, gl: 4, sp: .01, k: .5 }), { in: klappe, r: 0 }); klappe.et = e; for (const s of [-1, 1]) w.st([[s * .031, -.016, .0066], [s * .031, .010, .0066]], .0006, licht('#c9c6ba'), { in: klappe }); klappe.faden = w.gruppe(0, 0, 0, 0, klappe); w.st([[.022, -.012, .007], [.030, -.022, .010], [.026, -.036, .012], [.036, -.050, .010], [.031, -.060, .012]], .0007, licht('#c1313a'), { in: klappe.faden, n: 26 }); }
const RK = [.315, .52, .73, .95, 1.17].map((d, i) => { const y = radke.auge0 - d, kn = d < .6 ? 'Spine2' : d < .8 ? 'Spine1' : d < 1 ? 'Spine' : 'Hips'; return anheften(radke, kn, -.010, y, (w, g) => { g.a = O.knopfauge(w, g, 0, 0, .004, .0235, { nass: false, seed: 4 + i, nurZu: 1 }); }, .002, /^(leiste)/); });
const funk = gr(O.funk), lampe = gr(O.taschenlampe), zettel = O.blatt(wr.w, 'oben'), schnipsel = O.blatt(wr.w, 'unten'), handjacke = new THREE.Group(), handkittel = new THREE.Group(), tasche = new THREE.Group(), bund = gr((w, g) => { O.schluessel(w, w.gruppe(0, 0, .012, 0, g)); w.ring(.017, .0014, 0, -.018, -.028, MT.chrom(), { in: g, ry: PI / 2 }); for (const a of [-.5, .45]) { const q = w.gruppe(0, -.036, -.030, 0, g); q.rotation.set(PI / 2 + a, 0, a * .4); O.schluessel(w, q, MT.stahl()); } w.q(.004, .040, .024, 0, -.088, -.030, O.stoff('#b5342a', { gl: 30, sp: .15, k: .6 }), { in: g }); });
O.buegel(wr.w, handjacke, .19); handjacke.m = O.jacke(wr.w, handjacke); handjacke.m.zit.visible = false; handjacke.et = wr.w.q(.050, .026, .002, 0, -.052, -.030, O.stoff('#ffffff', { map: etLeer, gl: 4, sp: .01, k: .5 }), { in: handjacke, r: 0, rx: -.12 });
O.buegel(wr.w, handkittel, .22); O.mantel(wr.w, handkittel, { m: TUCH.kittel(), lang: 1.0, b: .245, weite: .30, tief: .075, tiefU: .11, kragen: .09, knoepfe: 4, kF: '#d9d6ca', seed: 51, falten: .06 });
{ const w = wr.w, m = O.stoff('#a8512f', { tx: 'stoff', sk: .14, bump: .4, gl: 8, sp: .03, k: .9 }), d = O.stoff('#5f2b1a', { tx: 'stoff', sk: .1, k: .7 }); w.q(.36, .26, .13, 0, -.60, 0, m, { in: tasche, r: .035, seg: 3 }); w.q(.365, .06, .135, 0, -.605, 0, d, { in: tasche, r: .02 }); w.q(.20, .13, .02, 0, -.55, .066, d, { in: tasche, r: .008 }); w.st([[-.10, -.36, .05], [-.09, -.18, .02], [0, 0, 0], [.09, -.18, .02], [.10, -.36, .05]], .008, d, { in: tasche, n: 34 }); w.st([[-.10, -.36, -.05], [-.09, -.18, -.02], [0, 0, 0], [.09, -.18, -.02], [.10, -.36, -.05]], .008, d, { in: tasche, n: 34 }); w.st([[-.15, -.348, 0], [.15, -.348, 0]], .004, MT.chrom(), { in: tasche }); }
const LOSE = { funk, lampe, zettel, schnipsel, handjacke, handkittel, tasche, bund };
// Schatten auf Figuren nie ganz schwarz: Untergrenze aus der eigenen Farbe
const SCHATTEN = { value: .1 }; for (const q of Object.values(SP)) for (const o of q.f.netze) for (const m of [].concat(o.material)) { if (!m.isMeshToonMaterial || m.userData.boden) continue; m.userData.boden = 1; const alt = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = function (sh, re) { alt.call(this, sh, re); sh.uniforms.uBoden = SCHATTEN; sh.fragmentShader = 'uniform float uBoden;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = max(outgoingLight, diffuseColor.rgb * uBoden);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => key + 'boden'; m.needsUpdate = true; }

// ------------------------------------------------------------ Zustaende ueber die Zeit
const spr = (t, L) => { let x = L[0]; for (const l of L) if (t >= D(l[0]) - 1e-4) x = l; return x[1]; };   // Stufen [[Zeit, Wert], ...]
const UHR = [[0, '5:12'], ['EINGANG', '21:58'], ['E2', '22:20'], ['GRIFF-.05', '22:41'], ['E9-.1', '0:00'], ['E10-.05', '1:00'], ['E10#3', '2:00'], ['E10#6', '4:00'], ['E11-.05', '5:00'], ['LUECKE', '5:01'], ['E15-.1', '5:12'], ['GONG', '5:20'], ['TREPPE', '5:28'], ['E19-.1', '5:36'], ['E24-.1', '5:40'], ['POCH', '5:41'], ['KLOPF', '5:42'], ['R10-.1', '5:48'], ['KNOEPFE', '5:52'], ['GONG3', '5:56'], ['HALT', '5:59'], ['SCHLUEF-.05', '6:00'], ['NEUER', '21:58'], ['UHR512', '5:12']];
// Jacke: [Aermel hochgerutscht 0..1, Rumpf eng 0..1]
const JACKE = (t) => { const a = t > D('T3-.36') && t < D('T3#4') ? [.62, 0] : spr(t, [[0, [0, 0]], ['E2', [.12, 0]], ['ZAEHL-.1', [.40, 0]], ['E9-.1', [.46, .25]], ['E10#3', [.70, .5]], ['E10#6', [.84, .7]], ['E11-.05', [1, .85]], ['ETIKETT', [1, 1]], ['HALT', [1, 1.05]]]), n = zw(t, 'E39', 'E40e'); return [a[0] * (1 - n), a[1] + .30 * n]; };
const AN = (t) => t < D('KLICK+.45') ? 1 : t < D('KLICK2+.35') ? 0 : t < D('KLICK2+1.05') ? 1 : t < D('KLICK2+1.75') ? 0 : 1;
const NEUNAN = (t) => t < D('FLACKER') || (t > D('FLACKER+1.05') && t < D('E2')) || t > D('NEUER') && t < D('UHR512') ? 0 : t < D('E2') ? (Math.floor((t - D('FLACKER')) * 16) % 5 === 1 ? 0 : 1) : 1;
const SIEBEN = (t) => t > D('E2') && t < D('E11-.06');   // Radke haengt selbst im Schrank
const TREPPE = (t) => { const s = (a, b) => { const x = t - D(a), l = D(b) - D(a), e = .5; return x < 0 ? 0 : x > l ? l - e : x < e ? x * x / (2 * e) : x > l - e ? l - e - (l - x) * (l - x) / (2 * e) : x - e / 2; }; return .50 * (s('TREPPE', 'HALT+.35') + (t > D('UHR512') ? t - D('UHR512') : 0)); };
const SCHNEE = (t) => t < 5.2 || t > D('E9-.2') && t < D('NEUER') || t > D('UHR512');
const wink = (t, z0, n, f = .62) => { const x = (t - z0) * f; return x < 0 || x > n + .6 ? 0 : cl(x * 3) * cl((n + .6 - x) * 2.5); };   // Winken: Huellkurve
// leerer Aermel hebt sich und winkt: k 0..1 erhoben, w Schwingen, s Seite; Punkte im Mantelraum
const winkP = (A, k, w, hoch = 1) => { const s = A.s, a = A.start, L = A.o.lang || .56, p = [a], h0 = -PI / 2 * .93, h1 = mix(h0, -.10, k), h2 = mix(h0, PI / 2 * .92 * hoch, k) + w * .42 * k; let x = a[0], y = a[1], z = a[2]; const n = 6; for (let i = 1; i <= n; i++) { const u = i / n, wk = u < .5 ? h1 : mix(h1, h2, weich((u - .42) * 3)); x += s * cos(wk) * L / n; y += sin(wk) * L / n; z += .030 * k * (u < .5 ? 1 : .3) + .003; p.push([x, y, z]); } return p; };

// ------------------------------------------------------------ Orte zum Greifen
const Q = (f) => (t, s, q) => f(q, t, s === 'Left' ? 1 : -1), LEN = (t, q) => q.mundP(-.030, -.085, .115);
const HA = {
  haengen: 'haengen', traegt: (t, s, q) => ({ p: q.brust(.23, -.17, .30), F: q.dir(-.55, .12, .83), N: q.dir(.1, 1, .05), pol: q.dir(1, -.8, -.3), fi: FI.haken }),
  funk: (t, s, q) => umStab(LEN(t, q), q.dir(.05, 1, .12), q.dir(.75, -.05, -.62), q.dir(-.8, -1, -.1))(t, s, q),
  lampe: (t, s, q) => umStab(q.brust(-.17, -.10, .30), q.dir(.10, .03, 1), q.dir(.75, .35, 0), q.dir(-.6, -1, -.35))(t, s, q),
  tragT: (t, s, q) => ({ p: q.k[s + 'UpLeg'].getWorldPosition(v(0, 0, 0)).add(q.rd(.10, .07, .03)), F: q.rd(0, -1, .08), N: q.rd(-1, 0, 0), pol: q.rd(.5, 0, -1), fi: 'griff' }),
  tippZ: hand((t) => zit.getWorldPosition(v(0, 0, 0)).add(toni.dir(-.004, .002, .008 + .022 * (1 - an('T3-.05~T3+1.1', .16)(t)) - .004 * Math.abs(sin((t - D('T3')) * 7)) * an('T3~T3+1', .1)(t))), (t, q) => q.dir(.62, .55, -.52), (t, q) => q.dir(.45, .1, -.9), (t, q) => q.dir(-1, -.9, .1), 'zeigen'),
  taschI: (t, s, q) => { const u = zw(t, 'GRIFF', 'GRIFF+.7'); return { p: q.brust(.040 + .035 * u, -.045 - .035 * u, .205 - .030 * u), F: q.dir(.86, -.50, -.10), N: q.dir(-.10, 0, -1), pol: q.dir(-1, -.9, .2), fi: 'flach' }; },
  schuettel: (t, s, q) => { const e = s === 'Left' ? 1 : -1, w = sin(t * 15 + e) * .030; return { p: q.brust(e * .19, -.02 + w, .28), F: q.dir(e * .06, .28 + w * 6, 1), N: q.dir(0, -1, .3), pol: q.dir(e, -.9, -.2), fi: 'locker' }; },
  unterarm: (t, s, q) => ({ p: q.brust(.20, -.20, .26), F: q.dir(-.62, .16, .74), N: q.dir(-.2, 1, .1), pol: q.dir(1, -.7, -.3), fi: 'locker' }), zeigP: hand((t, q) => kit9(t), [1, .10, .05], [.0, -1, .2], [-.6, -1, .5], 'zeigen'),
  tischL: hand(() => v(-.26, TI + .004, -1.70), [.42, -.10, -1], [0, -1, 0], [-1, -.1, .6], 'flach'), tischR: hand(() => v(.27, TI + .004, -1.70), [-.42, -.10, -1], [0, -1, 0], [1, -.1, .6], 'flach'),
  zaehl: hand((t) => { const u = cl((t - D('ZAEHL+.1')) / (D('T8e') - D('ZAEHL+.1'))), k = Math.min(6, Math.floor(u * 7.2)); return v(mix(.36, .50, k / 6), .945 + .006 * sin(t * 9), -1.955); }, [.12, .20, -1], [0, -1, -.2], [1, -1, .4], 'zeigen'), zaehl2: hand((t) => v(mix(.34, .48, cl((t - D('T10')) / 2.6)), .955, -1.93), [.12, .10, -1], [0, -1, -.1], [1, -1, .4], 'zeigen'),
  schluss: hand((t) => wr.schl.getWorldPosition(v(0, 0, 0)).add(v(.027, .001, 0)), [-1, -.10, .05], [0, -.35, -1], [.5, -1, .2], 'pinzette'),
  lehne: (t, s, q) => ({ p: v(-.02, .99, -.965), F: v(.95, -.12, -.35), N: v(0, -1, .1), pol: q.dir(1, -.9, -.2), fi: 'flach', fest: true }),
  kragenZ: hand((t, q) => klappe.getWorldPosition(v(0, 0, 0)).add(q.dir(-.052, .012, .004)), (t, q) => q.dir(.50, .55, -.45), (t, q) => q.dir(.75, -.1, -.6), (t, q) => q.dir(-1, -1, .1), 'zange'), knopfZ: hand((t, q) => TK[0].getWorldPosition(v(0, 0, 0)).add(q.dir(0, 0, .010 + .006 * Math.max(0, sin((t - D('KNOPF')) * 9)))), (t, q) => q.dir(.70, .50, -.40), (t, q) => q.dir(.3, -.3, -.9), (t, q) => q.dir(-1, -1, .1), 'zange'),
  schalterL: hand((t) => { const p = wr.lampe.localToWorld(v(.045, .036, .034)), dr = Math.max(...['KLICK+.45', 'KLICK2+.35', 'KLICK2+1.05', 'KLICK2+1.75'].map((z) => Math.exp(-Math.pow((t - D(z)) / .09, 2)))); return p.add(v(0, .018 * (1 - dr), 0)); }, [-.30, -.55, -.78], [-.1, -.8, .55], [1, -.6, .8], 'zeigen'),
  tuerH: (t, s, q) => { const e = s === 'Left' ? 1 : -1; return { p: q.brust(e * .24, -.22, -.135), F: q.dir(e * .30, -1, -.02), N: q.dir(0, -.02, -1), pol: q.dir(e, -.3, .4), fi: 'flach', fest: true }; },
  boden: hand(() => v(-.24, .008, -.06), [.1, -.5, 1], [0, -1, 0], [1, .2, -.5], 'flach'), nimmS: hand(() => SCHN.clone().add(v(0, .006, 0)), [.15, -.75, .65], [.0, -.65, -.75], [-1, -.1, -.4], 'zange'),
  deckt: hand((t) => v(.03, TI + .010, -1.790).add(v(.10, .05, .05).multiplyScalar(1 - zw(t, 'R11e-.1', 'R11e+.35'))), [-.25, -.06, -1], [0, -1, 0], [1, -.1, .6], 'flach'), kanteL: hand(() => v(-.34, TI + .002, -1.615), [.20, -.25, -1], [0, -1, .15], [1, -.2, 1], 'flach'), kanteR: hand(() => v(.34, TI + .002, -1.615), [-.20, -.25, -1], [0, -1, .15], [-1, -.2, 1], 'flach'),
  schlF: (t, s, q) => umStab(q.brust(-.13, -.17, .30 + .10 * zw(t, 'E38', 'E38e')), q.dir(.05, .02, 1), q.dir(.85, .25, 0), q.dir(-.7, -1, -.3))(t, s, q), fussel: hand((t) => { const k = toni.k.RightArm.getWorldPosition(v(0, 0, 0)).add(FAHR); return k.add(v(.03 - .05 * zw(t, 'KOMMT+2.2', 'KOMMT+2.9'), .072 + .012 * cos((t - D('KOMMT')) * 6), .02)); }, [-.05, -.35, -1], [0, -1, .3], [-1, -.5, .6], 'zeigen'),
  stuhl: (t, s, q) => { const e = s === 'Left' ? 1 : -1; return { p: v(-e * .15, 1.01, -.70), F: v(e * .1, -.3, -1), N: v(0, -1, .2), pol: q.dir(e, -.6, -.3), fi: 'locker', fest: true }; },
};
const SCHN = v(.10, .004, .34), FAHR = v(0, 0, 0), kit9 = (t) => { const k = zw(t, 'E1#2', 'E1#8'), P = [[1.955, 1.30, -1.60], [1.955, 1.46, -1.86], [1.955, 1.62, -1.70], [1.955, 1.66, -1.66]], u = Math.min(2.999, k * 3), i = Math.floor(u); return V(P[i], P[i + 1], weich(u - i)).reduce((a, x, j) => a.setComponent(j, x), v(0, 0, 0)); };
const BL = { neun: v(.43, .90, -2.0), schirme: v(-.1, 1.25, -2.05), zettel: v(...ZETT), schrank: v(0, 1.3, 1.4), tuer: v(-2, 1.3, .04), radkeK: () => radke.zk || v(0, 1.9, 0), kragen: () => toni.kopfP(.06, -.22, .10), funk: () => toni.mundP(-.03, -.08, .1), laut: v(.55, 2.6, -.55), lampe: v(-.66, .80, -1.82), boden: v(-.5, .1, .2), schnip: SCHN, plan: v(2, 1.55, -1.7), ferne: v(0, 1.2, 9), unten: v(0, -2.4, -9), puppL: v(-1.4, 1.4, 4), puppR: v(1.4, 1.4, 5.4), eingang: v(0, UNT() + 1.2, -11.6) }; function UNT() { return O.UNTEN; }

// ------------------------------------------------------------ Teile: wer steht wo und tut was
const akt = (ort, nm, rollen, dazu) => { const L = Object.entries(rollen).map(([n, r]) => [SP[n], rolle(r, HA, BL, nm + '/' + n)]), f = (t) => { for (const n in SP) SP[n].zk = null; L.forEach(([q, r]) => r.vorab(q, t)); L.forEach(([q, r]) => r.spiele(q, t)); if (dazu) dazu(t); }; f.ort = ort; f.wer = Object.keys(rollen); return f; };
const nix = (o) => Object.assign(() => {}, { ort: o, wer: [], nix: 1 }), LEER = { wr: nix('wr'), sk: nix('sk'), vf: nix('vf') };
const FL = dq(-PI / 2, 0, 0);
// Gegenstaende in der Hand
const funkHand = () => { const h = toni.inHand('Right', .085, .034), y = toni.dir(.05, 1, .12); leg(funk, h.p.addScaledVector(y, -.02), lageQ(y, toni.dir(.10, 0, -1))); };
const lampeHand = () => { const h = toni.inHand('Right', .085, .034), z = toni.dir(.10, .03, 1); leg(lampe, h.p.addScaledVector(z, .015), lageZ(z, v(0, 1, 0))); const k = vf.kegel, e = h.p.clone().addScaledVector(z, .15); k.position.copy(e); k.target.position.copy(e).addScaledVector(z, 4); k.intensity = 60; };
const zettelTisch = (beide) => { leg(zettel, v(...ZETT), FL); if (beide) leg(schnipsel, v(...ZETT), FL); };
const handkleid = (g, q) => { const h = inZange(q, 'Left', 'haken'); leg(g, h.p.clone().add(v(0, -.150, 0)), new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), q.hd * GR + .25)); };
const tascheAn = () => { const a = toni.k.LeftArm.getWorldPosition(v(0, 0, 0)); leg(tasche, a.add(toni.rd(.005, .052, -.045)), new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), toni.hd * GR + PI / 2)); };

// Bild 1: der Finger auf dem Grundriss (die Nacht danach)
const A0 = akt('wr', 'A0', { kittel: { pos: '0 1.36,-2.02,78', emo: '0 konzentriert', blick: '0 plan', rumpf: '0 4', L: '0 haengen', R: '0 zeigP' } });
// Bild 2: die Jacke
const A1 = akt('wr', 'A1', {
  radke: { pos: '0 .78,-.78,-62', emo: '0 freude:.7; T0 freude:.45; R1 freude:.6; T1 ruhig; AUGENZU freude:.5; R2 freude:.9', blick: '0 toni', rumpf: '0 0; R1#4 4; AUGENZU -2; R2 3', L: '0 haengen; R1-.3 traegt:.9', R: '0 haengen' },
  toni: { pos: '0 -1.80,.04,90; EINGANG+1.9>R0+1.5 -.62,-.10,116/.62', emo: '0 nervoes:.4; R0+1.6 freude:.6; T0 freude:.8; R1 ruhig; R1#4 erstaunt:.3; T1 freude:.35; AUGENZU ruhig; R2 verwirrt:.5', blick: '0 radkeK', rumpf: '0 3; T0 5', L: '0 haengen', R: '0 haengen; T0 offen:.6; T0e haengen:.7' } }, (t) => { tascheAn(); if (t > D('R1#3')) handkleid(handjacke, radke); });
const A2 = akt('wr', 'A2', {
  radke: { pos: '0 .74,.40,-122; T3e-.55>T3e+.55 .24,.88,-146/.30; GEHT-.1>GEHT+1.2 -1.40,.34,-88/.6; R7-.2 -1.40,.34,112', emo: '0 freude:.6; R3 freude:.7; T3 ruhig; R4 freude:.55; T4 ruhig; R5 traurig:.4; R5#9 freude:.6; T5 ruhig; R6 freude:.5; R6#6 freude:.8; R7 freude:.9', blick: '0 toni; GEHT tuer; R7-.2 toni', rumpf: '0 0; R3 3; R5 2', L: '0 haengen', R: '0 haengen' },
  toni: { pos: '0 -.60,-.35,60; FLACKER -.60,-.35,40; GEHT -.60,-.35,-20', emo: '0 freude:1; T2 lachen:.5; R3 freude:.6; T3 freude:.7; T3#3 hoffnung:.4; R4 erstaunt:.4; T4 verwirrt:.4; R5 nachdenklich:.5; R5#9 verwirrt:.6; FLACKER ruhig; FLACKER+.7 erstaunt:.6; T5 verwirrt:.6; R6 misstrauen:.4; R6#6 nervoes:.4; R7 nervoes:.5', blick: '0 radkeK; T2 kragen; T2#4 radkeK; T3 kragen; T3#3 radkeK; T3#7 schrank; R4 radkeK; FLACKER+.55 neun; T5#3 radkeK; R6 radkeK', rumpf: '0 4; T3 6', L: '0 schuettel; T3-.2 haengen:.4; T5 haengen', R: '0 schuettel; T3-.35 tippZ:.35; T3#3 haengen:.5; T3#7 offen:.5; R4 haengen; T5#2 offen:.5; T5e haengen' } }, () => {});
// Bild 3: Runde
const A3 = akt('vf', 'A3', { toni: { pos: '0 .10,8.6,180; E2-.4>E2+6.2 .10,2.30,180/.62; RUNDE .10,2.30,180', emo: '0 nervoes:.5; E2#4 angst:.35; E2#9 nervoes:.6; RUNDE erleichtert:.3', blick: '0 ferne; E2-.1 0,1.0,-2; E2+1.6 puppL; E2+2.6 0,1.0,-2; E2+3.6 puppR; E2+4.4 unten', rumpf: '0 3', L: '0 haengen', R: '0 lampe' } }, () => lampeHand());
const SITZ = .515, sitzt = (o) => ({ sitz: '0 ' + SITZ, knie: '0 .42', ...o });
const A4 = akt('wr', 'A4', { toni: sitzt({ pos: '0 0,-1.10,180; FUNKSTILL+.95 0,-1.10,181; ~FUNKSTILL+1.0 0,-1.10,270; ~FUNKSTILL+1.55 0,-1.10,352', emo: '0 erstaunt:.6; E3#6 verwirrt:.6; E4 erstaunt:.5; T6 verwirrt:.8; GRIFF erstaunt:.5; H4 misstrauen:.5; T7 spott:.8; ZAEHL konzentriert:.6; T8 konzentriert:.6; T8#2 spott:.4; E7 ekel:.5; FUNKAN ruhig; T9 verwirrt:.6; FUNKSTILL ruhig; FUNKSTILL+.85 schreck:.6:.15; E8 angst:.6', blick: '0 neun; E3#5 schirme; E3#8 neun; GRIFF .1,1.0,-1.3; E5 zettel; T7 zettel; T7#1 laut; ZAEHL neun; FUNKAN neun; FUNKSTILL+.9 schrank', rumpf: '0 13; GRIFF 8; E5 16; T7 7; ZAEHL 15; E7 12; FUNKAN 8; FUNKSTILL+1 2', L: '0 kanteL; FUNKSTILL+.95 knie:.3', R: '0 kanteR; GRIFF-.1 taschI:.5; E5+.3 kanteR; ZAEHL-.05 zaehl:.4; E7 kanteR; FUNKAN-.1 funk:.6' }) }, (t) => { if (t > D('E5')) zettelTisch(); if (t > D('FUNKAN+.1')) funkHand(); });
const A5 = akt('wr', 'A5', { toni: sitzt({ pos: '0 0,-1.10,180; E11-.1 -1.60,.05,95; E11>E11+1.9 -.30,-.42,164/.55', sitz: '0 ' + SITZ + '; E11-.1 0', emo: '0 muede:.4; E10 muede:.7; E10#6 muede:1; E11 muede:.7; T10 konzentriert:.6; T10#2 verwirrt:.8; T10#2+.9 angst:.6; LEER1 schreck:.7:.3', blick: '0 neun; E9#3 2,1.5,-.3; E10-.05 neun; E11 neun', rumpf: '0 13; E10#3 19; E10#6 26,0,8; E11-.1 4; T10 12', L: '0 kanteL; E11-.1 haengen', R: '0 kanteR; E10#6 wange:.01; E11-.1 haengen; T10-.3 zeigen:.5; T10#2+.8 brust:.5' }) }, () => zettelTisch());

// ------------------------------------------------------------ Kamera
const cam = (q, z, fov, wack = 1) => { const t = cam.t; kam.fov = fov; kam.position.set(q[0] + ns(t * .6, 21) * .008 * wack, q[1] + ns(t * .5, 22) * .008 * wack, q[2]); kam.up.set(ns(t * .3, 23) * .006 * wack, 1, 0); kam.lookAt(...z); kam.setViewOffset(W, H, 0, cam.hoch ?? 95, W, H); kam.updateProjectionMatrix(); cam.ziel = z; };
const S = [], E_ = (z, a, fn, o = {}) => S.push([zt(z), { ort: a.ort, akt: a, fn, name: String(z), ...o }]);
// nah an einer Figur: Winkel gegen ihre Blickrichtung, Abstand; o: x,y Ziel neben/ueber den Augen, h Kamerahoehe dazu
const N = (z, a, n, yaw, d, o = {}) => E_(z, a, (t, u, s, X) => { cam.hoch = o.hoch ?? 95; const q = SP[n], h = o.folge ? q.zk : X[n].k, g = (o.folge ? q.hd : X[n].h), y = [].concat(yaw), e = [].concat(d), w = (g + mix(y[0], y[1] ?? y[0], u)) * GR, r = mix(e[0], e[1] ?? e[0], u), ox = (o.x || 0), zx = h.x + cos(g * GR) * ox, zz = h.z - sin(g * GR) * ox; cam([zx + sin(w) * r, h.y + (o.y ?? -.05) + (o.h || 0), zz + cos(w) * r], [zx, h.y + (o.y ?? -.05), zz], o.fov || 37, o.w); }, { wer: n, ...o });
const P = (z, a, p, c, fov, o = {}) => E_(z, a, (t, u) => { cam.hoch = o.hoch ?? 40; const k = o.linear ? u : weich(u), A = Array.isArray(p[0]) ? V(p[0], p[1], k) : p, C = Array.isArray(c[0]) ? V(c[0], c[1], k) : c, f = Array.isArray(fov) ? mix(fov[0], fov[1], k) : fov; cam(A, C, f, o.w ?? .6); }, o);
// Kamera neun, bildfuellend; o.nah [x,y,z,fov] = Ausschnitt
const K9 = (z, o = {}) => { const g = [[0, 2.18, .80], [0, 1.20, -.75], 92], a = o.von || g, b = o.bis || a; E_(z, LEER.sk, (t, u) => { cam.hoch = o.hoch ?? 60; const k = weich(u); cam(V(a[0], b[0], k), V(a[1], b[1], k), mix(a[2], b[2], k), 0); }, { cam: 9, ...o }); };
const KA = (z, nr, p, c, fov, o = {}) => P(z, LEER.vf, p, c, fov, { cam: nr, w: 0, ...o });

// ============================================================ TEIL 1
K9(0, { bis: [[.10, 2.08, .62], [.16, 1.32, -.75], 80] }); K9('E0#6', { von: [[.42, 1.72, .42], [.60, 1.52, -.70], 62], bis: [[.44, 1.70, .34], [.60, 1.52, -.70], 56] });
P('E1-.1', A0, [[.62, 1.66, -1.02], [.78, 1.62, -1.20]], [[1.98, 1.44, -1.76], [1.98, 1.50, -1.74]], 56, { key: .9, hoch: 60 });
P('EINGANG', LEER.vf, [[-.35, O.UNTEN + 1.45, O.GT - 4.9], [-.10, O.UNTEN + 1.50, O.GT - 4.0]], [0, O.UNTEN + 1.35, O.GT], 50, { nachher: 1 });
P('R0', A1, [[1.72, 1.62, .98], [1.62, 1.60, .86]], [[-.35, 1.18, -.72], [-.30, 1.18, -.72]], 62, { key: .9 });
N('R0+2.0', A1, 'radke', [22, 16], [1.30, 1.22], { y: -.07, h: -.10, hoch: 40 });
N('T0', A1, 'toni', [-20, -14], [1.15, 1.02], { y: -.12 });
P('R1', A1, [-1.12, 1.52, .62], [.42, 1.36, -.72], 50, { key: 1 });
N('R1#4', A1, 'radke', [-18, -12], [1.24, 1.14], { y: -.06, h: -.06, hoch: 40 });
N('T1', A1, 'toni', [16, 12], [.86, .82], { y: -.05 });
E_('AUGENZU', A1, (t, u) => { cam.hoch = 0; const h = radke.k.Spine2.getWorldPosition(v(0, 0, 0)), w = (radke.hd + 9) * GR; cam([h.x + sin(w) * 2.05, 1.52, h.z + cos(w) * 2.05], [h.x, 1.42, h.z], 42, .3); }, { wer: 'radke' });
N('R2+.4', A1, 'radke', [12, 6], [1.18, 1.04], { y: -.05, h: -.06, hoch: 40 });
E_('JACKEAN', A1, (t, u) => { cam.hoch = 40; const p = handjacke.position; cam([p.x - .62, p.y + .14, p.z + .62], [p.x, p.y - .16, p.z], mix(50, 42, weich(u)), .4); }, { zeit: 'R2+.6', etikett: 1 });
N('JACKEAN+.85', A2, 'toni', [14, 8], [1.75, 1.62], { y: -.42, h: .10, fov: 44, hoch: 30 });
N('R3', A2, 'radke', [24, 18], [1.30, 1.22], { y: -.07, h: -.10, hoch: 40 });
E_('T3-.25', A2, () => { cam.hoch = 40; const p = zit.getWorldPosition(v(0, 0, 0)), d = toni.dir(.62, .12, 1).normalize(); cam([p.x + d.x * .42, p.y + d.y * .42 + .02, p.z + d.z * .42], [p.x - .01, p.y - .005, p.z], 44, .4); }, { key: .8 });
P('T3#4', A2, [[1.55, 1.58, -1.55], [1.48, 1.57, -1.45]], [.24, 1.16, .15], 68, { key: .9 });
N('R4', A2, 'radke', [-22, -16], [1.39, 1.30], { y: -.07, h: -.10, hoch: 40 });
N('T4', A2, 'toni', [-24, -20], [1.05, .98], { y: -.10 });
N('R5', A2, 'radke', [16, 8], [1.24, 1.07], { y: -.06, h: -.06, hoch: 40 });
P('R5#9', A2, [[1.60, 1.60, -1.40], [1.50, 1.58, -1.30]], [.20, 1.18, .22], 66, { key: .9 });
P('FLACKER', A2, [[.60, 1.90, 1.95], [.60, 1.88, 1.85]], [[.30, 1.16, -1.8], [.32, 1.12, -1.8]], 50, { key: .75 });
N('T5', A2, 'toni', [22, 18], [.98, .92], { y: -.08 });
N('R6', A2, 'radke', [-14, -8], [1.24, 1.12], { y: -.06, h: -.06, hoch: 40 });
P('R6#9', A2, [-1.10, 1.62, -1.32], [.10, 1.34, .85], 50, { key: .9 });
P('GEHT', A2, [[1.55, 1.55, -1.15], [1.50, 1.52, -1.05]], [-.9, 1.18, .45], 60, { key: .9 });
N('R7-.1', A2, 'radke', [-16, -10], [1.30, 1.24], { y: -.06, h: -.06, hoch: 40 });
P('KUGEL', LEER.wr, [[.72, .34, .12], [.62, .24, .28]], [.24, .02, .86], 40, { key: 1 });
// Runde
N('E2-.15', A3, 'toni', [16, 10], [2.15, 1.95], { y: -.36, h: .04, fov: 42, folge: 1, key: .9 });
P('E2+2.35', A3, [[-.45, 1.62, 5.9], [-.30, 1.60, 4.9]], [[-1.42, 1.46, 3.6], [-1.42, 1.48, 3.0]], 52, { linear: 1, key: .7 });
P('E2+4.55', A3, [[.62, 2.02, 3.55], [.55, 1.95, 3.0]], [0, -1.0, -5.5], 58, { key: .8 });
P('RUNDE', LEER.vf, [[1.7, -1.55, -9.8], [1.55, -1.62, -9.6]], [0, -1.0, -2.6], 58, { key: 1 });
P('E3', A4, [[1.55, 1.50, .55], [1.35, 1.45, .25]], [[.02, 1.02, -1.55], [.08, 1.0, -1.6]], 52, { key: .8 });
N('E3#6', A4, 'toni', [-26, -18], [.80, .74], { y: -.05, x: -.02, h: -.06 });
P('E3#11', A4, [[-.52, 1.36, -.98], [-.36, 1.28, -1.16]], [[.34, .94, -2.0], [.40, .92, -2.0]], 48, { key: .7 });
K9('E4', { bis: [[0, 2.10, .70], [0, 1.02, -.75], 90] });
K9('E4+2.9', { von: [[.35, .85, .75], [.10, .12, -.50], 46], bis: [[.32, .72, .52], [.10, .06, -.50], 38], hoch: 0 });
N('T6-.1', A4, 'toni', [18, 14], [.72, .68], { y: -.04, h: -.08 });
// Der Zettel
N('GRIFF', A4, 'toni', [30, 26], [1.02, .98], { y: -.26, h: .08 });
const ZN = (z, z0, z1, d, o = {}) => E_(z, A4, (t, u) => { cam.hoch = 0; const k = weich(u), D_ = Array.isArray(d) ? mix(d[0], d[1], k) : d, a = v(...ZETT).add(v(0, 0, -(o.y ?? 0))); cam([a.x, a.y + D_, a.z + D_ * .20], [a.x, a.y, a.z + D_ * .045], 44, .2); }, { key: .62, zettel: [z0, z1], weg: ['toni'], ...o });
ZN('E5+.5', 0, 9, [.50, .47], { weg: [] });
ZN('H0', 0, 0, [.45, .43]); ZN('H0#3', 1, 2, .42);
K9('H1#0', { von: [[.10, 1.95, .60], [.12, 1.30, -.75], 82], bis: [[.14, 1.92, .50], [.16, 1.32, -.75], 78] });
ZN('H1#4', 4, 4, .42);
ZN('H2', 5, 6, .42);
E_('H2#4', A4, (t, u) => { cam.hoch = 30; const k = weich(u), h = toni.kopfW; cam([h.x + .42, h.y + .02, h.z - mix(.74, .66, k)], [h.x, h.y - .06, h.z], 40, .5); }, { wer: 'toni' });
ZN('H3', 7, 8, .42);
P('H3#4', LEER.vf, [[.30, 1.65, 2.1], [.22, 1.60, 1.7]], [0, -.9, -4], 56, { key: .9 });
ZN('H4', 9, 10, [.40, .34], { y: -.018 }); ZN('RISS', 9, 10, [.20, .17], { y: -.062 }); ZN('E6+.9', 0, 99, [.40, .43]);
N('T7-.1', A4, 'toni', [-22, -16], [.80, .76], { y: -.05 });
P('ZAEHL', A4, [[.02, 1.12, -1.48], [.06, 1.11, -1.54]], [.42, .91, -2.0], 52, { key: .75 });
K9('E7', { von: [[.14, 1.90, .55], [.18, 1.25, -.75], 78], bis: [[.30, 1.70, .35], [.44, 1.25, -.72], 58] });
K9('E7+2.1', { von: [[.30, 1.28, .20], [.46, 1.06, -.66], 40], bis: [[.31, 1.22, .10], [.46, 1.00, -.66], 34] });
N('FUNKAN', A4, 'toni', [30, 24], [.76, .72], { y: -.10, fov: 46 });
N('T9#4', A4, 'toni', [-34, -28], [.76, .72], { y: -.10, fov: 46 });
P('FUNKSTILL', A4, [[1.38, 1.42, -2.05], [1.30, 1.40, -1.98]], [[-.10, 1.12, -.6], [-.05, 1.12, -.4]], 56, { key: .8 });
P('E8', A4, [[-.62, 1.40, -1.75], [-.56, 1.40, -1.60]], [[.25, 1.22, 1.3], [.18, 1.22, 1.3]], 56, { key: .75 });
P('E8+2.0', LEER.wr, [[.18, 1.36, -.55], [.12, 1.36, -.10]], [.0, 1.30, 1.4], 48, { key: .8 });
// Zaehlen: immer dieselbe Einstellung
const UEB = [[.64, 1.46, -.22], [.17, 1.00, -2.0], 50];
P('E9-.1', A5, UEB[0], UEB[1], UEB[2], { key: .8, w: .1 });
P('E9#3', LEER.wr, [[1.05, 1.50, -.55], [1.18, 1.50, -.45]], [2.0, 1.52, -.22], 52, { key: .5 });
P('E10-.05', A5, UEB[0], UEB[1], UEB[2], { key: .8, w: .1 }); K9('E10+.95', { von: [[.10, 1.95, .60], [.12, 1.30, -.75], 82], schatten: 1 });
P('E10#3', A5, UEB[0], UEB[1], UEB[2], { key: .8, w: .1 }); E_('E10+2.9', A5, () => { cam.hoch = 20; const p = toni.k.LeftHand.getWorldPosition(v(0, 0, 0)); cam([p.x - .30, p.y + .24, p.z + .16], [p.x + .02, p.y - .01, p.z], 44, .3); }, { key: .8 });
P('E10#6', A5, UEB[0], UEB[1], UEB[2], { key: .8, w: .1 }); N('E10#8', A5, 'toni', [-40, -34], [.70, .66], { y: -.06, fov: 46 });
P('E11-.05', A5, [[1.62, 1.50, -1.62], [1.52, 1.48, -1.50]], [[-.72, 1.10, .20], [-.35, 1.12, .20]], 62, { key: .85 });
P('E11+2.3', A5, [[.62, 1.25, -.42], [.66, 1.25, -.10]], [.0, 1.15, 1.4], 50, { key: .75, weg: ['toni'] });
N('T10-.15', A5, 'toni', [20, 14], [.92, .84], { y: -.06 });
K9('T10#1', { von: [[.10, 1.95, .60], [.12, 1.30, -.75], 82], bis: [[.14, 1.92, .54], [.18, 1.32, -.75], 78] });
N('T10#2+.75', A5, 'toni', [-14, -10], [.76, .66], { y: -.04 });
K9('LEER1+.35', { von: [[.22, 1.80, .55], [.30, 1.45, -.75], 70] });
K9('E12', { von: [[.22, 1.80, .55], [.30, 1.45, -.75], 70], bis: [[.30, 1.75, .30], [.44, 1.62, -.72], 56] });
K9('BUEGEL', { von: [[.38, 1.78, .02], [.45, 1.78, -.72], 40], bis: [[.38, 1.78, -.04], [.45, 1.78, -.72], 36] });

// ------------------------------------------------------------ Licht und Zustand der Orte
S.sort((a, b) => a[0] - b[0]); { const r = schnitte(S.map((s) => s[0])); if (r.length) console.log('ohne Schnitt: ' + r.join(' | ')); }
const SPALT = (t) => { if (t >= D('E11-.05') && t < D('KLOPF')) return .13; if (t > D('E40e') && t < D('NEUER')) return 0; return 0; };
const TUERZEIT = (t) => 1.45 * Math.max(zw(t, 'EINGANG+1.6', 'EINGANG+1.95') * (1 - zw(t, 'R0+1.6', 'R0+2.4')), zw(t, 'R7e+.1', 'R7e+.2') * 0);
// Schrank innen: welche Kleider, wer bewegt sich
function schrank(I, t, imRaum) {
  const nacht2 = t < D('E1') || t > D('SCHLUEF+.9'), rad = SIEBEN(t); I.zahl(rad, nacht2); for (let i = 0; i < 8; i++) { const leerB = i === 6 && !rad || i === 7 && !nacht2; const seit = i === 6 ? (t < D('E1') ? t + 1 : t - D('E11') - 1) : 1e3, stark = i === 6 && !rad && (t < D('E1') || t > D('E11') && t < D('WINKT')) ? .34 * Math.exp(-Math.max(0, seit) / 16) : 0; I.schwing(i, leerB && stark ? stark * sin(seit * 4.3) : .004 * sin(t * .9 + i)); }
  if (rad) I.platz[6].m.atme?.(.5 + .5 * sin(t * 1.9)); const jk = I.platz[7].m; if (nacht2) { const k = t < D('E1') ? wink(t, D('E0+.25'), 2.9, .60) : wink(t, D('A0+.8'), 9, .62); aermelStellen(jk.aermel[-1], k, sin((t < D('E1') ? t : t - D('A0')) * 6.0), 62); }
  const r = I.platz[3].m, w = ROT(t); aermelStellen(r.aermel[1], w[0], w[1], 72); { const e = r.aermel[1].ende; r.zettelchen.visible = t < D('SEGEL-.8'); r.zettelchen.position.copy(e[0]).addScaledVector(e[1], .004); r.zettelchen.quaternion.setFromUnitVectors(v(0, -1, 0), e[1]); } void imRaum;
}
const ROT = (t) => { if (t < D('WINKT') || t > D('GONG')) return t > D('E37') && t < D('E38') ? [1, sin(t * 7)] : [0, 0]; const z = D('WINKT'), zuck = t < z + .8 ? .10 * Math.max(0, sin((t - z) * 14)) * cl((t - z) * 4) : 0, k = zw(t, z + .55, z + 1.6), f = t > D('WINKT2') ? 11 : 6.4; return [Math.max(zuck, k), sin((t - z) * f)]; };
// Aermel hebt sich nach vorn (Grad gegen die Mantelbreite) und winkt
function aermelStellen(A, k, w, grad) { const s = A.s, L = A.lang || .56, a = A.start || [s * .19, -.06, 0], fw = grad * GR, n = 8, p = [a]; let x = a[0], y = a[1], z = a[2]; if (k < .002) { if (A.unten) return; A.unten = 1; A.biege(A.haengt); return; } A.unten = 0; for (let i = 1; i <= n; i++) { const q = (i - .5) / n, vor = weich((q - .10) * 6), h1 = mix(-1.46, -.30, k), h2 = mix(-1.46, 1.30, k) + w * .42 * k, h = mix(h1, h2, weich((q - .42) * 4.5)), g = fw * k * vor + .06, seitl = w * .30 * k * weich((q - .45) * 3); x += L / n * (s * cos(h) * cos(g) + seitl * .5); y += L / n * sin(h); z += L / n * cos(h) * sin(g); p.push([x, y, z]); } A.biege(p); }
const wandS = { wr: (p, w) => { w.hinten.visible = p.z > -2.40; w.vorn.visible = p.z < 1.31; w.links.visible = p.x > -1.90; w.rechts.visible = p.x < 1.90; wr.schrank.visible = p.z < 1.31; }, sk: () => {}, vf: () => {} };
const SCHIRME = (t) => { const s = SCHNEE(t) ? 'c7s' : 'c7', gelb = t > D('UHR512-.1'), lauf = t > D('LAUF') && t < D('HALT') ? 'c3s' : gelb ? 'c3g' : 'c3', L = ['c0', 'c1', 'c2', lauf, 'c4', 'c5', 'c6', s]; L.forEach((n, i) => zeig(i, n)); const n9 = !NEUNAN(t) || !AN(t) ? 'aus' : t > D('NEUER') && t >= D('UHR512') ? (Math.floor(t * 3.2) % 2 ? 'nj1' : 'nj2') : t < D('E2') ? 'n6' : SIEBEN(t) ? (t > D('E10') && t < D('E11') && Math.floor(t * 2) % 5 === 1 ? 'n7s' : 'n7') : t > D('WINKT+1.2') && t < D('GONG') ? (Math.floor(t * (t > D('WINKT2') ? 5 : 3.2)) % 2 ? 'n6w1' : 'n6w2') : 'n6'; zeig(8, n9); };
function zustand(ort, t, fn) {
  const T = ORT[ort], an_ = AN(t);
  if (ort === 'wr') { SCHIRME(t); schrank(T.innen, t, 1); T.licht(an_); T.w.hemi.intensity = an_ ? 1.05 : .42; T.w.hemi.color.set(an_ ? '#cfc6b2' : '#6f8ad0'); T.w.hemi.groundColor.set(an_ ? '#38342f' : '#141a2c'); T.blau.intensity = an_ ? 1.1 : 3.0; T.warm9.intensity = NEUNAN(t) && an_ ? 1.5 : 0; const sp = SPALT(t); T.auf(fn.auf ?? sp); T.tuer.g.rotation.y = PI / 2 - TUERZEIT(t); T.stuhl.position.set(...STUHL(t)); T.stuhl.rotation.y = STUHLW(t); T.motte.visible = t > D('GEHT') && t < D('NEUER') && !fn.ohneMotte; T.motte.position.set(.24, .014, .88); T.schnee.q.visible = SCHNEE(t); T.schrankL.intensity = fn.schrankL ?? .25; T.schl.visible = t > D('SCHLUESSEL-.1') && t < D('LAUF') || t > D('TUERZU') && t < D('RENN'); T.schl.rotation.x = SCHLD(t); T.lade.visible = true; if (!LOSE.funk.visible) leg(funk, v(...FUNKP), dq(-.10, 0, 0)); }
  if (ort === 'sk') { schrank(T.innen, t); const sch = fn.schatten ? .5 - .5 * Math.exp(-Math.pow((fn.u01 - .5) / .22, 2)) * -1 : 0, a = an_ * (1 - .8 * (fn.schatten ? Math.exp(-Math.pow((fn.u01 - .5) / .24, 2)) : 0)); void sch; T.streif.intensity = 30 * a; T.fuell.intensity = 1.0 * Math.max(.05, a); T.w.hemi.intensity = .80 * Math.max(.06, a); }
  if (ort === 'vf') { const sn = SCHNEE(t) && !fn.nachher; T.schneeB.visible = sn; T.schnee.q.visible = sn; T.lauf(TREPPE(t)); T.kegel.intensity = 0; }
}
const STUHL = (t) => t > D('R10') && t < D('NEUER') ? [0, 0, -1.02 - .06 * (1 - zw(t, 'STUHL', 'STUHLe'))] : t < D('RUNDE') || t > D('E11-.06') && t < D('NEUER') ? [.10, 0, -1.12] : [0, 0, -1.10], STUHLW = (t) => t > D('E3-.1') && t < D('E11-.06') ? (toni.hd ?? 180) * GR : t > D('R10') && t < D('NEUER') ? PI : PI + .35;
const SCHLD = (t) => -PI * (zw(t, 'SCHLUESSEL+.5', 'SCHLUESSEL+1.2') + zw(t, 'TUERZU+1.1', 'TUERZU+1.7') - zw(t, 'AUFSCH+.4', 'AUFSCH+1.0'));
const RAUM = { wr: [-1.8, 1.8, -2.2, 1.25], sk: [-.8, .8, -.5, 1], vf: [-3.8, 3.8, -11, 9.2] }, KEY = { wr: 6.5, sk: 0, vf: 6.5 }, FARBE = { wr: '#ffe2b8', sk: '#ffd9a0', vf: '#cfdcff' };
function hauptlicht(ort, t, fn) { const T = ORT[ort], p = kam.position, z = v(cam.ziel), d = p.clone().sub(z).setY(0), ab = d.length(); d.normalize(); const s = v(d.z, 0, -d.x), sd = fn.seite || 1, R_ = [...RAUM[ort]], m = Math.min(1.15, Math.max(.75, ab)), q = z.clone().addScaledVector(d, m).addScaledVector(s, sd * .62); q.y = ort === 'vf' ? z.y + .95 : Math.min(2.42, z.y + .72); R_[0] = Math.min(R_[0], p.x - .3); R_[1] = Math.max(R_[1], p.x + .3); R_[2] = Math.min(R_[2], p.z - .3); R_[3] = Math.max(R_[3], p.z + .3); q.x = Math.min(R_[1], Math.max(R_[0], q.x)); q.z = Math.min(R_[3], Math.max(R_[2], q.z));
  T.key.position.copy(q); T.key.target.position.copy(z); const dk = ort === 'wr' && !AN(t); T.key.color.set(dk ? '#a9bdf0' : FARBE[ort]); T.key.intensity = KEY[ort] * (dk ? .55 : 1) * (fn.key ?? 1); T.extra.intensity = ort === 'sk' ? 0 : 1.1 * (fn.key ?? 1); T.extra.position.copy(z).addScaledVector(d, -.7).addScaledVector(s, -sd * .8); T.extra.position.y = z.y + .4; }

// ------------------------------------------------------------ Bild zeichnen
const UF = { erz: '#ffffff', toni: '#ffd84a', radke: '#8fe3a8', hanne: '#ff8f86', neuer: '#a9c8ff' }, LK = { film: { name: 'film' }, neun: { name: 'neun', scan: .28, fisch: .22, korn: .07, vig: .85, hell: 1.12, chroma: .0010 }, sw: { name: 'sw', saett: 0, scan: .55, fisch: .45, korn: .12, kontrast: 1.15, hell: 1.35, vig: .9, tint: '#e6eef2' }, nacht: { name: 'nacht', tint: '#cfdcff', kontrast: 1.05 } }; let letzter = '';
function text(z, x, y, gr, farbe, o = {}) { G.font = `800 ${gr}px Mont`; G.textAlign = o.links ? 'left' : 'center'; G.lineJoin = 'round'; G.lineWidth = gr * (o.dick || .24); G.strokeStyle = 'rgba(6,5,8,.96)'; if (o.kontur !== false) G.strokeText(z, x, y); G.fillStyle = farbe; G.fillText(z, x, y); }
const mitteX = {}, FIG = Object.values(SP), leer = () => { FIG.forEach((q) => (q.f.obj.visible = false)); for (const k in LOSE) LOSE[k].visible = false; }, nummer = (t) => { let i = S.length - 1; while (i > 0 && S[i][0] > t + 1e-4) i--; return i; };
// Tonis Jacke: an oder aus, wie eng, wie lang die Aermel
const jackeNetze = toni.f.netze.filter((o) => /^(jacke|kragen)/.test(o.name)), jackeStand = (t, fn) => { const an_ = !(fn.akt === A1), [ku, en] = JACKE(t); for (const o of jackeNetze) { o.visible = an_; const d = o.morphTargetDictionary; if (d) { if (d.eng !== undefined) o.morphTargetInfluences[d.eng] = en; if (d.kurz !== undefined) o.morphTargetInfluences[d.kurz] = ku; } } for (const g of TK) { g.visible = an_; g.eng(Math.min(1, en)); } zit.visible = an_; zit.eng(Math.min(1, en) * (an_ ? 1 : 0)); };
const radkeStand = (t) => { RK.forEach((g, i) => { const b = i === 4 ? (t < D('NEUER') ? (t >= D('AUGENZU+.28') && t < D('AUGENZU+.28') + 4 / 24 ? 1 : 0) : Math.max(0, sin(PI * cl((t - D('BLINZ+.12')) / .62)))) : 0; g.a.zu(b); }); };
const spiel = (fn, t) => { WUNSCH.arm = fn.arm || null; const s = ORT[fn.ort].w.s; for (const k in LOSE) s.add(LOSE[k]); for (const n of fn.akt.wer) { s.add(SP[n].f.obj); SP[n].f.obj.visible = true; } if (fn.akt.wer.includes('toni')) jackeStand(t, fn); if (fn.akt.wer.includes('radke')) radkeStand(t); fn.akt(t); if (window.nach) window.nach(fn, t); for (const n of fn.weg || []) { if (SP[n]) SP[n].f.obj.visible = false; if (n === 'toni') funk.visible = lampe.visible = false; } };
window.drueber = (fn, t) => { if (!fn.zettel || fn.zettel[1] > 10 || fn.zettel[1] - fn.zettel[0] > 6) return; const pr = (y) => { const p = v(ZETT[0], ZETT[1], ZETT[2] + (y / O.ZH - .5) * O.ZT).project(kam); return (.5 - p.y * .5) * H; }, [i0, i1] = fn.zettel, L = O.ZEILEN, a = pr(L[i0][2] - L[i0][3] * .82), b = pr(L[Math.min(i1, 10)][2] + L[i0][3] * .34), k = .46 * cl((t - S[nummer(t)][0]) / .18); for (const [y0, y1, f] of [[0, a, 1], [b, H, 0]]) { const v0 = G.createLinearGradient(0, f ? a - 26 : b, 0, f ? a : b + 26); v0.addColorStop(0, f ? `rgba(14,10,12,${k})` : 'rgba(14,10,12,0)'); v0.addColorStop(1, f ? 'rgba(14,10,12,0)' : `rgba(14,10,12,${k})`); G.fillStyle = v0; G.fillRect(0, y0, W, y1 - y0); } };
window.spieler = { ...SP, a: toni }; window.wr = wr; window.D = D;
const rahmenCam = (fn, t) => { const nr = fn.cam === 9 ? 9 : fn.cam; G.save(); G.strokeStyle = 'rgba(235,240,235,.55)'; G.lineWidth = 5; for (const [x, y, a, b] of [[60, 380, 1, 1], [1020, 380, -1, 1], [60, 1250, 1, -1], [1020, 1250, -1, -1]]) { G.beginPath(); G.moveTo(x + a * 70, y); G.lineTo(x, y); G.lineTo(x, y + b * 70); G.stroke(); } G.restore(); text('CAM ' + nr, 1015 - 90, 200, 52, nr === 9 ? '#ffb06a' : '#e6ece8', { dick: .2 }); if (Math.floor(t * 1.6) % 2) { G.fillStyle = '#e03a30'; G.beginPath(); G.arc(800, 183, 13, 0, 7); G.fill(); } };
const uhr = (t0) => { let z = UHR[0][1]; for (const [a, b] of UHR) if (t0 >= zt(a) - 1e-4) z = b; const vor = t0 >= D('EINGANG') && t0 < D('R0+1.4') ? 'EINE NACHT VORHER' : t0 >= D('NEUER') && t0 < D('NEUER+2.6') ? 'AM SELBEN ABEND' : ''; text(z, 62, 200, 76, '#f4f1e6', { links: 1, dick: .2 }); if (vor) text(vor, 62, 268, 40, '#ffd84a', { links: 1, dick: .22 }); };
window.bildAt = (nr) => {
  const t0 = nr / plan.fps, i = nummer(t0), [a0, fn] = S[i], b0 = S[i + 1]?.[0] ?? plan.dauer; G.fillStyle = '#000'; G.fillRect(0, 0, W, H); const ende = t0 >= D('WINKENDe');
  if (!ende) { const ver = fn.zeit ? zt(fn.zeit) - a0 : 0, t = t0 + ver; cam.t = t; cam.hoch = 95; leer(); fn.u01 = cl((t0 - a0) / (b0 - a0));
    if (!fn.akt.nix && !mitteX[i]) { const m = (a0 + b0) / 2 + ver; spiel(fn, m); mitteX[i] = Object.fromEntries(fn.akt.wer.map((n) => [n, { k: SP[n].kopfW.clone(), h: SP[n].hd }])); leer(); }
    const T = ORT[fn.ort], w = T.w, u = fn.u01; if (fn.ort === 'vf') { vf.kegel.intensity = 0; } zustand(fn.ort, t, fn); spiel(fn, t); if (fn.ort === 'wr') { T.stuhl.position.set(...STUHL(t)); T.stuhl.rotation.y = STUHLW(t); if (!funk.visible && !(fn.weg || []).includes('funk')) leg(funk, v(...FUNKP), dq(-.10, 0, 0)); if (fn.akt.nix && !fn.ohneZ && t > D('E5') && t < D('KNOEPFE')) zettelTisch(t > D('HOCKE+1.4')); } fn.fn(t, u, t0 - a0, mitteX[i]); hauptlicht(fn.ort, t, fn); SCHATTEN.value = fn.boden ?? .17; if (fn.ort === 'wr') wandS.wr(kam.position, T.waende); w.zeit(t); T.schnee?.zeit(t); w.s.traverse((o) => { if (o.isSprite) { o.userData.an ??= 1; } });
    const lk = fn.cam === 9 ? 'neun' : fn.cam ? 'sw' : fn.ort === 'wr' && !AN(t) ? 'nacht' : 'film'; if (lk !== letzter) { ma.look(LK[lk]); letzter = lk; } if (window.ohneBild) return kam; ma.zeichne(w.s, kam, t); G.drawImage(ma.r.domElement, 0, 0, W, H); if (T.waende) for (const g of Object.values(T.waende)) g.visible = true; if (fn.ort === 'wr') wr.schrank.visible = true;
    if (fn.cam) rahmenCam(fn, t0); if (fn.rueck) { G.fillStyle = 'rgba(225,232,240,.14)'; G.fillRect(0, 0, W, H); } if (window.drueber) window.drueber(fn, t0, u); uhr(fn.zeit && fn.rueck ? t : t0); }
  else { const s = t0 - D('WINKENDe'); G.globalAlpha = cl((s - .15) / .35); text('Wem hast du heute', W / 2, 900, 84, '#f3ead8', { kontur: false }); text('deine Größe gesagt?', W / 2, 1010, 84, '#ffd84a', { kontur: false }); G.globalAlpha = 1; }
  { const t = t0, c = plan.unter.find((u) => t >= u.a - .03 && t < u.b); if (c && !ende) { const q = cl((t - c.a + .03) / .1), k = mix(.86, 1, weich(q)); let gr_ = 74; G.font = `800 ${gr_}px Mont`; const wd = G.measureText(c.t).width; let z = [c.t]; if (wd > 900) { const w = c.t.split(' '), m = Math.ceil(w.length / 2); z = [w.slice(0, m).join(' '), w.slice(m).join(' ')].filter(Boolean); const mx = Math.max(...z.map((s) => G.measureText(s).width)); if (mx > 940) gr_ *= 940 / mx; } z.forEach((s, j) => text(s, W / 2, 1440 + (j - (z.length - 1) / 2) * 88, gr_ * k, UF[c.wer] || '#fff')); } }
};
// Einzelbild fuer die Bildschirme: Mitte des Bildes im Format 4:3 (film/schirme-nachtwache.js)
const SB = { c0: ['vf', [0, 2.55, 9.3], [0, .7, 2.5], 52], c1: ['vf', [-2.2, 2.55, .75], [.1, .9, 5.2], 60], c2: ['vf', [3.4, 2.5, 8.8], [.6, .8, 3.0], 56], c3: ['vf', [1.9, 1.95, 1.55], [-.15, -.85, -2.2], 58], c4: ['vf', [3.6, .2, -4.6], [-2.2, -2.5, -9.6], 56], c5: ['vf', [2.4, 2.55, 9.2], [-.8, .9, 4.4], 58], c6: ['vf', [-2.4, .3, -9.8], [.2, -1.5, -2.5], 54], c7: ['vf', [1.7, -.7, -6.4], [0, -2.4, -11.8], 48], n: ['sk', [0, 2.18, .62], [0, 1.24, -.75], 62] };
window.schirmBild = (n) => { const art = n[0] === 'n' ? 'n' : n.slice(0, 2), [o, p, z, f] = SB[art], T = ORT[o], t = { n7: 'E4', n7s: 'E4', n6: 'E13', n6w1: 'WINKT2+.12', n6w2: 'WINKT2+.40', nj1: 'WINKEND+.4', nj2: 'WINKEND+.95', c3s: 'ABSTEIG-1', c3g: 'UHR512+.5', c7s: 'E13' }[n] || 'E3', tt = D(t); leer(); cam.t = 0; const fn = { akt: LEER[o], u01: n === 'n7s' ? .5 : 0, schatten: n === 'n7s' }; zustand(o, tt, fn); if (window.nach) window.nach({ ort: o, akt: fn.akt }, tt); T.schnee?.zeit(tt); cam.hoch = 0; cam(p, z, 2 * Math.atan(Math.tan(f / 2 * GR) * 1920 / 810) / GR, 0); if (o === 'vf') { hauptlicht(o, tt, { key: 1.1 }); } T.w.zeit(tt); ma.look(o === 'sk' ? { name: 'nb', hell: 1.15, saett: 1.15, linie: 2.6, vig: .5 } : { name: 'sb', saett: 0, hell: 1.7, kontrast: 1.1, vig: .4, linie: 2.6, tint: '#e2ebf0' }); letzter = ''; ma.zeichne(T.w.s, kam, 0); const c = document.createElement('canvas'); c.width = 720; c.height = 540; const g = c.getContext('2d'); g.drawImage(ma.r.domElement, 0, 555, 1080, 810, 0, 0, 720, 540); return c.toDataURL('image/jpeg', .9).slice(23); };
window.probe = (nr) => { const t = nr / plan.fps, i = nummer(t), fn = S[i][1]; if (!fn || fn.akt.nix || t >= D('WINKENDe')) return [i]; const tt = fn.zeit ? zt(fn.zeit) + t - S[i][0] : t; cam.t = tt; leer(); spiel(fn, tt); return [i, Object.entries(SP).filter(([, q]) => q.f.obj.visible), null, null]; };
window.HA = HA; window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23);
window.schnitte = S.map((s) => s[0]); window.szenen = S.map((s) => [s[0], s[1].ort, s[1].name]); window.bereit = true;
