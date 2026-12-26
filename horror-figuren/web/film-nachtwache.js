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
const RK = [.315, .52, .73, .95, 1.17].map((d, i) => { const y = radke.auge0 - d, kn = d < .6 ? 'Spine2' : d < .8 ? 'Spine1' : d < 1 ? 'Spine' : 'Hips'; return anheften(radke, kn, -.010, y, (w, g) => { g.a = O.knopfauge(w, g, 0, 0, .004, .0235, { nass: false, seed: 4 + i, nurZu: 1 }); }, .002, /^(leiste|kleidung)/); });
const funk = gr(O.funk), lampe = gr(O.taschenlampe), zettel = O.blatt(wr.w, 'oben'), schnipsel = O.blatt(wr.w, 'unten'), handjacke = new THREE.Group(), handkittel = new THREE.Group(), tasche = new THREE.Group(), bund = gr((w, g) => { O.schluessel(w, w.gruppe(0, 0, .012, 0, g)); w.ring(.017, .0014, 0, -.018, -.028, MT.chrom(), { in: g, ry: PI / 2 }); for (const a of [-.5, .45]) { const q = w.gruppe(0, -.036, -.030, 0, g); q.rotation.set(PI / 2 + a, 0, a * .4); O.schluessel(w, q, MT.stahl()); } w.q(.004, .040, .024, 0, -.088, -.030, O.stoff('#b5342a', { gl: 30, sp: .15, k: .6 }), { in: g }); });
O.buegel(wr.w, handjacke, .19); handjacke.m = O.jacke(wr.w, handjacke); handjacke.m.zit.visible = false; handjacke.et = wr.w.q(.050, .026, .002, 0, -.052, -.030, O.stoff('#ffffff', { map: etLeer, gl: 4, sp: .01, k: .5 }), { in: handjacke, r: 0, rx: -.12 });
O.buegel(wr.w, handkittel, .22); O.mantel(wr.w, handkittel, { m: TUCH.kittel(), lang: 1.0, b: .245, weite: .30, tief: .075, tiefU: .11, kragen: .09, knoepfe: 4, kF: '#d9d6ca', seed: 51, falten: .06 });
{ const w = wr.w, m = O.stoff('#a8512f', { tx: 'stoff', sk: .14, bump: .4, gl: 8, sp: .03, k: .9 }), d = O.stoff('#5f2b1a', { tx: 'stoff', sk: .1, k: .7 }); w.q(.36, .26, .13, 0, -.60, 0, m, { in: tasche, r: .035, seg: 3 }); w.q(.365, .06, .135, 0, -.605, 0, d, { in: tasche, r: .02 }); w.q(.20, .13, .02, 0, -.55, .066, d, { in: tasche, r: .008 }); w.st([[-.10, -.36, .05], [-.09, -.18, .02], [0, 0, 0], [.09, -.18, .02], [.10, -.36, .05]], .008, d, { in: tasche, n: 34 }); w.st([[-.10, -.36, -.05], [-.09, -.18, -.02], [0, 0, 0], [.09, -.18, -.02], [.10, -.36, -.05]], .008, d, { in: tasche, n: 34 }); w.st([[-.15, -.348, 0], [.15, -.348, 0]], .004, MT.chrom(), { in: tasche }); }
const LOSE = { funk, lampe, zettel, schnipsel, handjacke, handkittel, tasche, bund, klappe }; for (const k in LOSE) LOSE[k].userData.figur = true;
// Zuhoeren mit geschlossenen Lippen: solange Radke, Hanne, der neue Mann, der Funk oder die Durchsage spricht, geht Tonis Mund weich zu (Brauen und Augen behalten die Angst)
{ const HOER = Object.values(plan.zeilen).filter((z) => ['radke', 'funk', 'hanne', 'durchsage', 'neuer'].includes(z.wer)).map((z) => [z.a, z.b]), REDE = Object.values(plan.zeilen).filter((z) => z.wer === 'toni').map((z) => [z.a, z.b]), da = (L, t, r) => L.reduce((m, [a, b]) => Math.max(m, Math.min(weich((t - a + r) / r), weich((b + r - t) / r))), 0);
  const schnittVor = (t) => { let c = -9; for (const q of window.schnitte || []) { if (q <= t + 1e-3) c = q; else break; } return c; };
  const gs = toni.gesicht, mk = toni.f.mimik; toni.gesicht = function (t, o) { this.tj = t; return gs.call(this, t, o); };
  toni.f.mimik = function (m) { const t = toni.tj || 0, k = da(HOER, t, .22) * (1 - da(REDE, t, .12)); if (k > 0) { for (const q of ['kiefer', 'offen', 'schrei', 'spalt', 'zaehne', 'unterlippe', 'stuelp', 'oberlippe_l', 'oberlippe_r', 'angst']) if (m[q]) m[q] *= 1 - k * (q === 'angst' ? .85 : 1); m.press = Math.max(m.press || 0, .30 * k); } // Augen offen: Lider hoechstens leicht gesenkt, kein Lidschlag im eigenen Satz, gleich nach einem Schnitt oder waehrend die Jacke sie festhaelt
    { const c0 = schnittVor(t), wach = da(REDE, t, .15) > 0 || t - c0 < .5 || (t > D('E39') && t < D('SCHLUEF')) || (t > D('E23') && t < D('TUERZU')) || (t > D('E16#4') && t < D('T15')) || (t > D('RENN+2.0') && t < D('RENN+4')); for (const s of ['_l', '_r']) { const l = m['lid' + s] || 0, schlag = wach ? 0 : cl((l - .42) / .5); m['lid' + s] = Math.max(Math.min(l, .42) * .22, schlag); m['kneif' + s] = (m['kneif' + s] || 0) * .35; m['auf' + s] = Math.max(m['auf' + s] || 0, .30) * (1 - schlag * .6); } }
    window.mTest = m; return mk.call(this, m); }; }
const MITTE = (() => { const P = toni.f.netze.find((o) => o.name === 'kleidung1').geometry.attributes.position; let a = 9, b = 0; for (let j = 0; j < P.count; j++) if (P.getY(j) < .05 && P.getZ(j) > .06) { const x = Math.abs(P.getX(j)); a = Math.min(a, x); b = Math.max(b, x); } return ((a + b) / 2).toFixed(4); })();
// Turnschuhe: glatte weisse Sohle, Rest gelb (statt zackiger weisser Flecken), Linie an der Sohlenkante, weisse Schnuersenkel
for (const o of toni.f.netze.filter((o) => /^kleidung[12]$/.test(o.name))) { o.userData.gid = 90210; const m = o.material = o.material.clone(), alt = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = function (sh, re) { alt.call(this, sh, re); sh.vertexShader = 'varying vec3 vRuhe;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvRuhe = position;'); sh.fragmentShader = 'varying vec3 vRuhe;\n' + sh.fragmentShader.replace('#include <color_fragment>', `
    { float h = .021 + .010 * smoothstep(.02, -.06, vRuhe.z); vec3 weiss = vec3(.9216, .8796, .7605), gelb = vec3(.888, .546, .0065); vec3 f = vRuhe.y < h ? weiss : gelb; if (abs(vRuhe.y - h) < .0014) f = vec3(.02);
      float mx = abs(abs(vRuhe.x) - MITTE); if (vRuhe.y > .045 && vRuhe.z > .045 && vRuhe.z < .115 && mx < .024) { float s = abs(fract((vRuhe.z - .045) / .0175) - .5) * .0175; if (s < .0040) f = weiss; else if (s < .0054) f = vec3(.02); }
      diffuseColor.rgb = f; }`.replace('MITTE', MITTE)); }; m.customProgramCacheKey = () => key + 'schuh'; m.needsUpdate = true; }
// Schatten auf Figuren nie ganz schwarz: Untergrenze aus der eigenen Farbe
const SCHATTEN = { value: .1 }, HAUT = { value: .1 }; // HAUT: Schatten im Gesicht der Hauptfigur im dunklen Haus weicher, sonst sieht er wie ein Bart aus
 for (const q of Object.values(SP)) for (const o of q.f.netze) for (const m of [].concat(o.material)) { if (!m.isMeshToonMaterial || m.userData.boden) continue; m.userData.boden = 1; const haut = q === toni && /^(kopf|koerper|mund|stoppel)/.test(o.name), alt = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = function (sh, re) { alt.call(this, sh, re); sh.uniforms.uBoden = haut ? HAUT : SCHATTEN; sh.fragmentShader = 'uniform float uBoden;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = max(outgoingLight, diffuseColor.rgb * uBoden' + (haut ? ' * mix(vec3(1.), vec3(1.0, .93, 1.15), step(.5, uBoden))' : '') + ');\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => key + 'boden' + (haut ? 'haut' : ''); m.needsUpdate = true; }

// ------------------------------------------------------------ Zustaende ueber die Zeit
const spr = (t, L) => { let x = L[0]; for (const l of L) if (t >= D(l[0]) - 1e-4) x = l; return x[1]; };   // Stufen [[Zeit, Wert], ...]
const UHR = [[0, '5:12'], ['EINGANG', '21:58'], ['E2', '22:20'], ['GRIFF-.05', '22:41'], ['E9-.1', '0:00'], ['E10-.05', '1:00'], ['E10#3', '2:00'], ['E10#6', '4:00'], ['E11-.05', '5:00'], ['LUECKE', '5:01'], ['E15-.1', '5:12'], ['GONG', '5:20'], ['TREPPE', '5:28'], ['E19-.1', '5:36'], ['E24-.1', '5:40'], ['POCH', '5:41'], ['KLOPF', '5:42'], ['R10-.1', '5:48'], ['KNOEPFE', '5:52'], ['GONG3', '5:56'], ['HALT', '5:59'], ['SCHLUEF-.05', '6:00'], ['NEUER', '21:58'], ['UHR512', '5:12']];
// Jacke: [Aermel hochgerutscht 0..1, Rumpf eng 0..1]
const JACKE = (t) => { const a = t > D('T3-.36') && t < D('T3#4') ? [.62, 0] : t > D('FUNKAN-.1') && t < D('E9-.1') ? [.85, 0] : spr(t, [[0, [0, 0]], ['E2', [.12, 0]], ['ZAEHL-.1', [.40, 0]], ['E9-.1', [.46, .25]], ['E10#3', [.70, .5]], ['E10#6', [.84, .7]], ['E11-.05', [1, .85]], ['ETIKETT', [1, 1]], ['HALT', [1, 1]]]), n = zw(t, 'E39', 'E40e'); return [a[0] * (1 - n), a[1]]; };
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
  schalterL: hand((t) => { const p = wr.lampe.localToWorld(v(.045, .036, .034)), dr = Math.max(...['KLICK+.45', 'KLICK2+.35', 'KLICK2+1.05', 'KLICK2+1.75'].map((z) => Math.exp(-Math.pow((t - D(z)) / .09, 2)))); return p.add(v(-.004, .012 * (1 - dr) - .019, -.004)); }, [-.30, -.55, -.78], [-.1, -.8, .55], [1, -.6, .8], 'zeigen'),
  tuerH: (t, s, q) => { const e = s === 'Left' ? 1 : -1; return { p: q.brust(e * .24, -.22, -.135), F: q.dir(e * .30, -1, -.02), N: q.dir(0, -.02, -1), pol: q.dir(e, -.3, .4), fi: 'flach', fest: true }; },
  boden: hand(() => v(-.24, .008, -.06), [.1, -.5, 1], [0, -1, 0], [1, .2, -.5], 'flach'), nimmS: hand(() => SCHN.clone().add(v(0, .006, 0)), [.15, -.75, .65], [.0, -.65, -.75], [-1, -.1, -.4], 'zange'),
  deckt: hand((t) => v(.03, TI + .010, -1.790).add(v(.10, .05, .05).multiplyScalar(1 - zw(t, 'R11e-.1', 'R11e+.35'))), [-.25, -.06, -1], [0, -1, 0], [1, -.1, .6], 'flach'), kanteL: hand(() => v(-.34, TI + .002, -1.615), [.20, -.25, -1], [0, -1, .15], [1, -.2, 1], 'flach'), kanteR: hand(() => v(.34, TI + .002, -1.615), [-.20, -.25, -1], [0, -1, .15], [-1, -.2, 1], 'flach'),
  schlF: (t, s, q) => umStab(q.brust(-.13, -.17, .30 + .10 * zw(t, 'E38', 'E38e')), q.dir(.05, .02, 1), q.dir(.85, .25, 0), q.dir(-.7, -1, -.3))(t, s, q), fussel: hand((t) => { const k = toni.k.RightArm.getWorldPosition(v(0, 0, 0)).add(FAHR); return k.add(v(.03 - .05 * zw(t, 'KOMMT+2.2', 'KOMMT+2.9'), .072 + .012 * cos((t - D('KOMMT')) * 6), .02)); }, [-.05, -.35, -1], [0, -1, .3], [-1, -.5, .6], 'zeigen'),
  stuhl: (t, s, q) => { const e = s === 'Left' ? 1 : -1; return { p: v(-e * .15, 1.01, -.70), F: v(e * .1, -.3, -1), N: v(0, -1, .2), pol: q.dir(e, -.6, -.3), fi: 'locker', fest: true }; },
};
const SCHN = v(.10, .004, .34), FAHR = v(0, 0, 0), kit9 = (t) => { const k = zw(t, 'E1#2', 'E1#8'), P = [[1.955, 1.30, -1.60], [1.955, 1.46, -1.86], [1.955, 1.62, -1.70], [1.955, 1.66, -1.66]], u = Math.min(2.999, k * 3), i = Math.floor(u); return V(P[i], P[i + 1], weich(u - i)).reduce((a, x, j) => a.setComponent(j, x), v(0, 0, 0)); };
const BL = { neun: v(.43, .90, -2.0), schirme: v(-.1, 1.25, -2.05), zettel: v(...ZETT), schrank: v(0, 1.3, 1.4), tuer: v(-2, 1.3, .04), radkeK: () => radke.zk || v(0, 1.9, 0), kragen: () => toni.kopfP(.06, -.22, .10), funk: () => toni.mundP(-.03, -.08, .1), laut: v(.75, 2.25, -2.2), lampe: v(-.66, .80, -1.82), boden: v(-.5, .1, .2), schnip: SCHN, plan: v(2, 1.55, -1.7), ferne: v(0, 1.2, 9), unten: v(0, -2.4, -9), puppL: v(-1.4, 1.4, 4), puppR: v(1.4, 1.4, 5.4), eingang: v(0, UNT() + 1.2, -11.6) }; function UNT() { return O.UNTEN; }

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
  toni: { pos: '0 -1.80,.04,90; EINGANG+1.9>R0+1.5 -.62,-.10,116/.62', emo: '0 nervoes:.4; R0+1.6 freude:.6; T0 freude:.8; R1 ruhig; R1#4 erstaunt:.3; T1 freude:.35; AUGENZU ruhig; R2 verwirrt:.5', blick: '0 radkeK', rumpf: '0 3; T0 5', L: '0 haengen', R: '0 haengen; T0 offen:.6; T0e haengen:.7' } }, (t) => { tascheAn(); if (t > D('R1') - .01) handkleid(handjacke, radke); });
const A2 = akt('wr', 'A2', {
  radke: { pos: '0 .74,.40,-122; T3e-.55>T3e+.55 .24,.88,-146/.30; GEHT-.1>GEHT+1.2 -1.40,.34,-88/.84; R7-.2 -1.40,.34,112', emo: '0 freude:.6; R3 freude:.7; T3 ruhig; R4 freude:.55; T4 ruhig; R5 traurig:.4; R5#9 freude:.6; T5 ruhig; R6 freude:.5; R6#6 freude:.8; R7 freude:.9', blick: '0 toni; GEHT tuer; R7-.2 toni', rumpf: '0 0; R3 3; R5 2', L: '0 haengen', R: '0 haengen' },
  toni: { pos: '0 -.60,-.35,60; FLACKER -.60,-.35,40; GEHT -.60,-.35,-20', emo: '0 freude:1; T2 lachen:.5; R3 freude:.6; T3 freude:.7; T3#3 hoffnung:.4; R4 erstaunt:.4; T4 verwirrt:.4; R5 nachdenklich:.5; R5#9 verwirrt:.6; FLACKER ruhig; FLACKER+.7 erstaunt:.6; T5 verwirrt:.6; R6 misstrauen:.4; R6#6 nervoes:.4; R7 nervoes:.5', blick: '0 radkeK; T2 kragen; T2#4 radkeK; T3 kragen; T3#3 radkeK; T3#7 schrank; R4 radkeK; FLACKER+.55 neun; T5#3 radkeK; R6 radkeK', rumpf: '0 4; T3 6', L: '0 schuettel; T3-.2 haengen:.4; T5 haengen', R: '0 schuettel; T3-.35 tippZ:.35; T3#3 haengen:.5; T3#7 offen:.5; R4 haengen; T5#2 offen:.5; T5e haengen' } }, () => {});
// Bild 3: Runde
const A3 = akt('vf', 'A3', { toni: { pos: '0 .10,8.6,180; E2-.4>E2+6.2 .10,2.30,180/.62; RUNDE .10,2.30,180', emo: '0 nervoes:.5; E2#4 angst:.35; E2#9 nervoes:.6; RUNDE erleichtert:.3', blick: '0 ferne; E2-.1 0,1.0,-2; E2+1.6 puppL; E2+2.6 0,1.0,-2; E2+3.6 puppR; E2+4.4 unten', rumpf: '0 3', L: '0 haengen', R: '0 lampe' } }, () => lampeHand());
const SITZ = .515, sitzt = (o) => ({ sitz: '0 ' + SITZ, knie: '0 .42', ...o });
const A4 = akt('wr', 'A4', { toni: sitzt({ pos: '0 0,-1.10,180; FUNKSTILL+.95 0,-1.10,181; ~FUNKSTILL+1.0 0,-1.10,270; ~FUNKSTILL+1.55 0,-1.10,352', emo: '0 erstaunt:.6; E3#6 verwirrt:.6; E4 erstaunt:.5; T6 verwirrt:.8; GRIFF erstaunt:.5; H4 misstrauen:.5; T7 spott:.8; ZAEHL konzentriert:.6; T8 konzentriert:.6; T8#2 spott:.4; E7 ekel:.5; FUNKAN ruhig; T9 verwirrt:.6; FUNKSTILL ruhig; FUNKSTILL+.85 schreck:.6:.15; E8 angst:.6', blick: '0 neun; E3#5 schirme; E3#8 neun; GRIFF .1,1.0,-1.3; E5 zettel; T7 zettel; T7#1 laut; ZAEHL neun; FUNKAN neun; FUNKSTILL+.9 schrank', rumpf: '0 13; GRIFF 8; E5 16; T7 7; ZAEHL 15; E7 12; FUNKAN 8; FUNKSTILL+1 2', L: '0 kanteL; FUNKSTILL+.95 knie:.3', R: '0 kanteR; GRIFF-.1 taschI:.5; E5+.3 kanteR; ZAEHL-.05 zaehl:.4; E7 kanteR; FUNKAN-.1 funk:.6' }) }, (t) => { if (t > D('E5')) zettelTisch(); if (t > D('FUNKAN+.1')) funkHand(); });
const A5 = akt('wr', 'A5', { toni: sitzt({ pos: '0 0,-1.10,180; E11-.1 -1.60,.05,95; E11>E11+1.9 -.30,-.42,164/.55', sitz: '0 ' + SITZ + '; E11-.1 0', emo: '0 muede:.4; E10 muede:.7; E10#6 muede:1; E11 muede:.7; T10 konzentriert:.6; T10#2 verwirrt:.8; T10#2+.9 angst:.6; LEER1 schreck:.7:.3', blick: '0 neun; E9#3 2,1.5,-.3; E10-.05 neun; E11 neun', rumpf: '0 13; E10#3 19; E10#6 26,0,8; E11-.1 4; T10 12', L: '0 kanteL; E11-.1 haengen', R: '0 kanteR; E10#6 wange:.01; E11-.1 haengen; T10-.3 zeigen:.5; T10#2+.8 brust:.5' }) }, () => zettelTisch());

// ------------------------------------------------------------ Kamera
// Kein Kopf am Bildrand angeschnitten: gemessener hoechster Scheitelpunkt je Einstellung (1 = Bildrand); erst schieben, den Rest mit etwas mehr Abstand
const RAND = {'AUGENZU': 1.04, 'JACKEAN+.85': .95, 'FLACKER': .98, 'E3#6': .98, 'T6-.1': 1.03, 'T7-.1': .99, 'FUNKAN': 1.0, 'T9#4': 1.01, 'E10#8': .98, 'T10-.15': .96, 'T10#2+.75': 1.10, 'T11-.1': .98, 'T12#4': 1.07, 'F1': 1.08, 'F2': 1.04, 'T14-.05': 1.01, 'T14+.75': 1.02, 'F3+.2': 1.02, 'E16#4': .98, 'E17-.05': 1.33, 'E17#12': .98, 'KNOPF': 1.22, 'T16-.05': 1.04, 'F4': 1.16, 'E18#13': 1.01, 'T17-.05': 1.10, 'T17#5': 1.07, 'F5+.25': 1.12, 'T18': 1.06, 'T19#3': 1.09, 'F7': 1.08, 'T20+.1': 1.08, 'F8': 1.02, 'E25+.45': 1.0, 'E27#6': 1.02, 'T22-.1': .99, 'E30#3': 1.35, 'R10-.1': 1.10, 'HOCKE-.1': 1.04, 'T24-.05': 1.13, 'R12-.3': .95, 'T25-.1': 1.01, 'R13#4': 1.02, 'E39-.05': .96, 'T26-.1': .96, 'KOMMT-.05': 1.01, 'R14-.05': 1.21, 'R15#7': 1.05};
const cam = (q, z, fov, wack = 1) => { const t = cam.t, zuviel = Math.max(0, (cam.rand || 0) - .93), runter = Math.min(zuviel, .11); kam.fov = runter < zuviel ? 2 * Math.atan(Math.tan(fov * GR / 2) * (cam.rand - runter) / .93) / GR : fov; kam.position.set(q[0] + ns(t * .6, 21) * .008 * wack, q[1] + ns(t * .5, 22) * .008 * wack, q[2]); kam.up.set(ns(t * .3, 23) * .006 * wack, 1, 0); kam.lookAt(...z); kam.setViewOffset(W, H, 0, (cam.hoch ?? 95) - runter * 960, W, H); kam.updateProjectionMatrix(); cam.ziel = z; };
const S = [], E_ = (z, a, fn, o = {}) => S.push([zt(z), { ort: a.ort, akt: a, fn, name: String(z), ...o }]);
// nah an einer Figur: Winkel gegen ihre Blickrichtung, Abstand; o: x,y Ziel neben/ueber den Augen, h Kamerahoehe dazu
const N = (z, a, n, yaw, d, o = {}) => E_(z, a, (t, u, s, X) => { cam.hoch = o.hoch ?? 95; const q = SP[n], h = o.folge ? q.zk : X[n].k, g = (o.folge ? q.hd : X[n].h), y = [].concat(yaw), e = [].concat(d), w = (g + mix(y[0], y[1] ?? y[0], u)) * GR, r = mix(e[0], e[1] ?? e[0], u), ox = (o.x || 0), zx = h.x + cos(g * GR) * ox, zz = h.z - sin(g * GR) * ox; cam([zx + sin(w) * r, h.y + (o.y ?? -.05) + (o.h || 0), zz + cos(w) * r], [zx, h.y + (o.y ?? -.05), zz], o.fov || 37, o.w); }, { wer: n, ...o });
const P = (z, a, p, c, fov, o = {}) => E_(z, a, (t, u) => { cam.hoch = o.hoch ?? 40; const k = o.linear ? u : weich(u), A = Array.isArray(p[0]) ? V(p[0], p[1], k) : p, C = Array.isArray(c[0]) ? V(c[0], c[1], k) : c, f = Array.isArray(fov) ? mix(fov[0], fov[1], k) : fov; cam(A, C, f, o.w ?? .6); }, o);
// Kamera neun, bildfuellend; o.nah [x,y,z,fov] = Ausschnitt
const K9 = (z, o = {}) => { const g = [[0, 2.18, .80], [0, 1.20, -.75], 92], a = o.von || g, b = o.bis || a; E_(z, LEER.sk, (t, u) => { cam.hoch = o.hoch ?? 60; const k = weich(u); cam(V(a[0], b[0], k), V(a[1], b[1], k), mix(a[2], b[2], k), 0); }, { cam: 9, ...o }); };
const KA = (z, nr, p, c, fov, o = {}) => P(z, LEER.vf, p, c, fov, { cam: nr, w: 0, ...o });

// ============================================================ TEIL 1
K9(0, { bis: [[.16, 2.02, .66], [.34, 1.42, -.75], 82] }); K9('E0#6', { von: [[.46, 1.78, .52], [.68, 1.56, -.70], 68], bis: [[.48, 1.76, .44], [.68, 1.56, -.70], 63] });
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
P('E10#3', A5, UEB[0], UEB[1], UEB[2], { key: .8, w: .1 }); E_('E10+2.9', A5, () => { cam.hoch = 20; const p = toni.k.LeftHand.getWorldPosition(v(0, 0, 0)); cam([p.x + .12, p.y + .26, p.z - .20], [p.x + .01, p.y, p.z + .02], 46, .3); }, { key: .8 });
P('E10#6', A5, UEB[0], UEB[1], UEB[2], { key: .8, w: .1 }); N('E10#8', A5, 'toni', [-40, -34], [.70, .66], { y: -.06, fov: 46 });
P('E11-.05', A5, [[1.62, 1.50, -1.62], [1.52, 1.48, -1.50]], [[-.72, 1.10, .20], [-.35, 1.12, .20]], 62, { key: .85 });
P('E11+2.3', A5, [[.62, 1.25, -.42], [.66, 1.25, -.10]], [.0, 1.15, 1.4], 50, { key: .75, weg: ['toni'] });
N('T10-.15', A5, 'toni', [20, 14], [.92, .84], { y: -.06 });
K9('T10#1', { von: [[.10, 1.95, .60], [.12, 1.30, -.75], 82], bis: [[.14, 1.92, .54], [.18, 1.32, -.75], 78] });
N('T10#2+.75', A5, 'toni', [-14, -10], [.76, .66], { y: -.04 });
K9('LEER1+.35', { von: [[.22, 1.80, .55], [.30, 1.45, -.75], 70] });
K9('E12', { von: [[.22, 1.80, .55], [.30, 1.45, -.75], 70], bis: [[.30, 1.75, .30], [.44, 1.62, -.72], 56] });
K9('BUEGEL', { von: [[.38, 1.78, .02], [.45, 1.78, -.72], 40], bis: [[.38, 1.78, -.04], [.45, 1.78, -.72], 36] });

// ============================================================ TEIL 2
// Schuhe auf der Rolltreppe: sechs schwarze Paare (und spaeter das gelbe)
const PAAR = Array.from({ length: 7 }, (_, i) => { const g = new THREE.Group(); const p = O.schuhpaar(vf.w, g, i === 6 ? 'turn' : 'arbeit'); g.p = p; LOSE['paar' + i] = g; return g; }), FU = PAAR[0].p.fuss.map((f) => f.position.z);
const HL = 1.15 + 3.2 / O.STEIG + 1.02;   // hier endet die Treppe unten
// Fuesse gehen allein: d = Weg in Metern seit dem Absteigen
const fuesse = (g, d) => { const L = .36, n = d / L; g.p.fuss.forEach((f, i) => { const x = n / 2 + i / 2, b = Math.floor(x), u = x - b, sw = u < .45 ? 0 : weich((u - .45) / .55), hub = u < .45 ? 0 : sin(PI * (u - .45) / .55); f.position.z = d > 0 ? ((b + sw) * 2 * L - i * L - d) : 0; f.position.y = d > 0 ? .085 * hub : 0; f.rotation.x = d > 0 ? .55 * hub * (u < .72 ? 1 : -.45) : 0; }); };
// Fenster: [von, bis, erste Hoehe auf der Treppe, Stufenabstand, Richtung der Folge]
const FENSTER = [['TREPPE-1', 'ZEILE', 1.6, 2], ['E19', 'E21-.05', .75, 1], ['E21-.05', 'E24', 7.45, 1], ['E36-.4', 'E36#13', 1.4, 1, 1], ['E36#13', 'SCHLUEF', 'fahrt', 1, 1], ['UHR512-1', 'WINKENDe', 1.6, 2]];
const schuhe = (t) => { const F = FENSTER.find((f) => t >= D(f[0]) && t < D(f[1])); if (!F) return; const t0 = D(F[0]), r = F[2] === 'fahrt' ? hF(t0) : Math.round((F[2] - (TREPPE(t0) % O.STUFE)) / O.STUFE) * O.STUFE + (TREPPE(t0) % O.STUFE), gelb = t > D('UHR512-1'); for (let j = 0; j < (gelb ? 7 : 6); j++) { const g = PAAR[j], n = F[4] ? (j < 3 ? 3 - j : 2 - j) : -(gelb ? [0, 2, 3, 4, 5, 6, 1][j] : j) * F[3], h = r + n * O.STUFE + TREPPE(t) - TREPPE(t0); g.visible = h > .35 && !(t > D('HALT+.4') && F[4] && n < 0); if (!g.visible) continue; if (h < HL) { const hh = Math.min(h, HL + .3), [y, z] = O.stufeP(hh); g.position.set(0, y + .001, z); g.rotation.set(0, PI, 0); fuesse(g, 0); } else { const max = 3.15 - Math.floor(j / 2) * .42, d = Math.min(max, (h - HL) / .50 * .78), [, z] = O.stufeP(HL), dr = zw(t, 'DREHT+.75', 'DREHT+1.35'); g.position.set((j % 2 ? .22 : -.22) * weich(d / 1.5), O.UNTEN + .001, z - d); g.rotation.set(0, PI + dr * PI * (j % 2 ? -1 : 1) * .97, 0); fuesse(g, d >= max ? 0 : d); } } };
// Radke auf links gedreht: steht frei auf dem Saum, ohne Kopf
const wende = new THREE.Group(); wende.m = O.mantel(vf.w, wende, { m: TUCH.futterM(), lang: 1.62, b: .215, weite: .34, tief: .125, tiefU: .20, stepp: 'karo', kragen: .05, kHoch: .10, taschen: false, leiste: false, ohneAermel: 1, seed: 23, falten: .06 }); LOSE.wende = wende; vf.w.ao(0, 0, 1.0, .9, .6, { in: wende, y: -1.615 });
const WP = [-.62, 4.35], wendeStell = (t) => { const da = t > D('E22') && t < D('LAUF2') || t > D('E13+1.9') && t < D('T11'); if (!da) return; wende.visible = true; const frueh = t < D('T11'); wende.position.set(frueh ? .95 : WP[0], 1.625, frueh ? 4.2 : WP[1]); wende.rotation.y = frueh ? 2.6 : mix(2.0, 3.02, zw(t, 'E23#6', 'DREHT+.6')); wende.m.atme?.(.5 + .5 * sin(t * 2.2)); };
const streicher = new THREE.Group(); { const m = TUCH.wolle(); for (let k = 0; k < 5; k++) wr.w.q(.055, .62, .02, k * .05, -.31 + .02 * sin(k * 2), .004 * sin(k * 3), m, { in: streicher, r: .009, seg: 2 }); } LOSE.streicher = streicher;
window.nach = (fn, t) => { if (fn.ort === 'vf') { schuhe(t); wendeStell(t); } if (fn.ort === 'wr' && t > D('STREICH-.1') && t < D('POCH')) { const k = zw(t, 'STREICH+.1', 'STREICH+1.35'); streicher.visible = true; streicher.position.set(mix(.55, -.45, k), 1.42 + .06 * sin(k * 9), 1.447); streicher.rotation.z = .25 * sin(k * 7); } if (window.nach3) window.nach3(fn, t); };
const TA = (t) => TUERZEIT(t);
Object.assign(HA, {
  lehne: (t, s, q) => { const p = wr.stuhl.localToWorld(v(s === 'Left' ? -.06 : .06, 1.012, -.235)); return { p: p.add(q.dir(0, .012, -.085)), F: q.dir(-.15, -.18, 1), N: v(0, -1, .05), pol: q.dir(1, -.7, -.5), fi: 'locker', fest: true }; },
  tuerS: (t, s, q) => { const e = s === 'Left' ? 1 : -1; return { p: v(-1.965 + Math.sin(TA(t)) * (.46 - e * .20), 1.24, .50 - Math.cos(TA(t)) * (.46 - e * .20)).add(v(.055, 0, 0)), F: v(-.05, 1, 0), N: v(-1, .05, 0), pol: v(.2, -1, e * .7), fi: 'flach', fest: true }; },
});
const A6 = akt('wr', 'A6', { toni: { pos: '0 -.52,-1.02,158; SCHLUESSEL-.05 -1.46,-.19,-92', emo: '0 angst:.5; T11 nervoes:.8; F0+.3 erleichtert:.5; E14 verwirrt:.5; T12 nervoes:.9; F1 angst:.5; T13 angst:.6; F2 angst:.7; F2#4 nervoes:.8; SCHLUESSEL entschlossen:.6', blick: '0 neun; T11#2 funk; F0 neun; T12 neun; T13 neun; F2#4 tuer; SCHLUESSEL -1.98,1.0,-.35', rumpf: '0 7; F2#4 3; SCHLUESSEL-.05 11', L: '0 haengen; F2 brust', R: '0 funk; SCHLUESSEL-.05 schluss' } }, (t) => { zettelTisch(); if (t < D('SCHLUESSEL-.06')) funkHand(); });
const A7 = akt('wr', 'A7', { toni: { pos: '0 .16,-.62,178; T14-.1>T14+.65 .26,-.36,176/.3/180; GONG .26,-.36,176; E17 -.30,-.72,170; E18 -.30,-.72,176', emo: '0 angst:.6; T14 schreck:.9:.15; F3 angst:.9; WINKT2 panik:.5; D0 erstaunt:.8; E16 verwirrt:.8; E16#6 angst:.8; T15 angst; ETIKETT erstaunt:.8; E17 schreck:.5; E17#5 schmerz:.7; KNOPF schmerz:.9; T16 angst:.9; F4 nervoes:.7; F4#4 hoffnung:.4', blick: '0 neun; D0 laut; E16 schirme; T15 laut; ETIKETT-.1 kragen; T16 funk; T16#2 laut; F4 funk', rumpf: '0 5; T14 -3:.3; D0 2; E16 4; E17 9', L: '0 haengen; T14+.4 lehne:.5; GONG haengen; E17 brust', R: '0 haengen; T14 abwehr:.25; F3-.1 funk:.6; GONG brust; E17-.05 knopfZ:.01; T16-.35 funk:.4' } }, (t) => { zettelTisch(); if (t > D('F3-.1') && t < D('GONG') || t > D('T16-.3')) funkHand(); });
const A8 = akt('wr', 'A8', { toni: { pos: '0 -.30,-.98,172; E19-.05 -1.46,-.19,-92', emo: '0 angst:.6; T17 verwirrt:.7; LEER2 nervoes; F5 schreck:.5:.3; T18 verwirrt:.8; F6 misstrauen:.6; T19 nervoes:.7; F7 misstrauen:.8; GONG2 schreck:.8:.2; D1 angst; D1#4 panik:.7; E19 entschlossen', blick: '0 schirme; ZEILE zettel; T17 zettel; T17#4 funk; F5 funk; T18 zettel; F6 funk; T19 zettel; F7 funk; GONG2 laut; E19 -1.98,1.0,-.35', rumpf: '0 7; GONG2 0; E19 11', L: '0 haengen; GONG2 brust:.4; E19 brust', R: '0 funk; E19-.05 schluss' } }, (t) => { zettelTisch(); if (t < D('E19-.06')) funkHand(); });
const A9 = akt('vf', 'A9', { toni: { pos: '0 0,9.4,180; LAUF-.15>LAUF+1.45 0,.05,180/rm; LAUF+2.45 0,1.45,180; E22-.1>E22+.8 0,1.16,180; ~E22#8+.1 .02,1.18,270; ~E22#8+.6 .02,1.18,350; E24#6 .10,.3,4; E24#6+.001>E24#6+1.50 .55,8.75,3/rm', emo: '0 entschlossen; LAUF schmerz:.8; E20 erstaunt; E20#5 angst:.6; E21 angst:.8; E22 entschlossen:.4; E22#6 schreck:.5:.2; KEGEL angst; E23 angst; E23#8 schreck:.9:.3; DREHT panik:.8; E24 panik; E24#6 panik', blick: '0 0,1.2,-3; E20-.3 0,-.4,-2; E21 0,-3,-8; E22 0,0,.3; E22#8 -1,1.4,4; KEGEL puppL; KEGEL+1.1 puppR; E23 -.62,1.4,4.35; DREHT -.62,1.4,4.35; E24 0,-2.6,-8; E24#4 -.62,1.4,4.35; E24#6 .6,1.3,12', rumpf: '0 0; LAUF+2 4; E22 6; E22#8 0; KEGEL 0,18; KEGEL+1.0 0,-24:.8; KEGEL+2.0 0,8:.7; E23 0,10; E24 -3', L: '0 haengen; E20 brust; E22 haengen; E22#8 abwehr:.4; E24#6 haengen', R: '0 lampe' } }, () => lampeHand());
const A10 = akt('wr', 'A10', { toni: { pos: '0 -1.38,.02,-90; TUERZU+.95 -1.46,-.19,-92; TUERZU+1.75 -1.79,.04,90', emo: '0 panik:.9; TUERZU+1.7 panik; T20 panik; F8 angst:.8; F8#3 verwirrt:.7', blick: '0 -2,1.4,.04; TUERZU+.95 -1.98,1.0,-.35; TUERZU+1.75 0,1.4,0; T20 funk; F8 funk; F8#3 schrank', rumpf: '0 9; TUERZU+.95 11; TUERZU+1.75 -2', L: '0 tuerS; TUERZU+.95 brust; TUERZU+1.745 tuerH:.03', R: '0 tuerS; TUERZU+.95 schluss; TUERZU+1.745 tuerH:.03; T20-.66 funk:.62' } }, (t) => { zettelTisch(); if (t > D('T20-.62')) funkHand(); });
const A11 = akt('wr', 'A11', { toni: { pos: '0 -.50,-1.45,190; E26-.05 -.18,-.42,176; ~STREICH+.55 -.18,-.42,262; ~STREICH+1.05 -.18,-.42,330', emo: '0 angst:.8; E25#8 verwirrt:.6; KLICK2 konzentriert:.7; KLICK2+1.8 erstaunt:.8; T21 schreck:.7:.5; E26 angst; E26#6 angst:1; E26#11 panik:.8; STREICH panik', blick: '0 lampe; E25#7 neun; KLICK2 neun; T21 neun; E26 neun; E26#13 -.3,1.4,-1.2; STREICH+.5 schrank', rumpf: '0 31; T21 9; E26 2; STREICH -2', L: '0 schalterL; T21 brust:.5; E26 bauch', R: '0 haengen; E26 brust' } }, () => zettelTisch());

K9('LUECKE', { von: [[.36, 1.80, .10], [.44, 1.74, -.72], 44], bis: [[.30, 1.80, .34], [.38, 1.55, -.75], 58] });
KA('E13+1.95', 1, [[0, 2.5, 9.2], [0, 2.5, 9.0]], [.1, 1.0, 3.2], 50, { key: .9 });
N('T11-.1', A6, 'toni', [44, 38], [.92, .88], { y: -.12, fov: 42 });
E_('F0', A6, () => { cam.hoch = 20; const p = funk.position; cam([p.x + .26, p.y + .08, p.z - .40], [p.x, p.y + .05, p.z], 44, .3); }, { key: .9 });
P('E14-.05', A6, [[.60, 1.62, -1.72], [.50, 1.62, -1.70]], [[-.60, 1.28, -.95], [-.58, 1.28, -.95]], 54, { key: .85 });
K9('T12#1', { von: [[.10, 1.95, .60], [.14, 1.35, -.75], 80] });
N('T12#4', A6, 'toni', [-26, -20], [.92, .88], { y: -.10 });
N('F1', A6, 'toni', [30, 24], [.84, .80], { y: -.08 });
N('F2', A6, 'toni', [-14, -10], [1.05, .96], { y: -.12 });
P('F2#4', A6, [[.55, 1.55, .85], [.40, 1.55, .70]], [-.75, 1.20, -1.1], 56, { key: .8 });
E_('SCHLUESSEL', A6, () => { cam.hoch = 0; const p = wr.schloss; cam([p.x + .34, p.y + .10, p.z - .26], [p.x + .04, p.y - .01, p.z + .01], 44, .4); }, { key: .9 });
P('SCHLUESSEL+1.25', LEER.wr, [[.15, 1.40, -.35], [.10, 1.40, -.10]], [0, 1.20, 1.4], 48, { key: .5, ohneZ: 1 });
// Der rote Mantel
const ENDE = () => { const g = sk.innen.platz[3].m; g.updateWorldMatrix(true, false); return g.localToWorld(g.aermel[1].ende[0].clone()); };
K9('E15-.1', { von: [[.02, 1.95, .80], [.02, 1.34, -.75], 80], bis: [[.0, 1.92, .66], [.02, 1.40, -.72], 74] });
K9('E15#7', { von: [[-.10, 1.86, .52], [.06, 1.56, -.60], 66], bis: [[-.10, 1.84, .46], [.06, 1.57, -.60], 62] });
P('WINKT', A7, [[-.62, 1.62, .55], [-.50, 1.60, .42]], [.28, 1.08, -1.9], 48, { key: .75 });
N('T14-.05', A7, 'toni', [12, 8], [1.15, 1.02], { y: -.16 });
P('T14+.75', A7, [[1.35, 1.52, -1.35], [1.28, 1.50, -1.25]], [.12, 1.05, -.55], 58, { key: .9 });
N('F3+.2', A7, 'toni', [-22, -16], [.92, .84], { y: -.08 });
E_('WINKT2-.8', LEER.sk, (t, u) => { cam.hoch = 60; const e = v(.10, 1.62, -.30); cam([e.x - .26, e.y + .16, e.z + mix(.92, .80, weich(u))], e.toArray(), 48, 0); }, { cam: 9 });
// Die Durchsage
KA('GONG', 5, [2.5, -.9, -6.8], [-2.4, -2.45, -9.6], 40, { key: 1.2 }); KA('GONG+1.0', 4, [1.7, 1.95, 1.75], [-.1, -.8, -2.4], 58, { key: 1.2 }); KA('GONG+1.95', 2, [[-1.4, 2.3, .9], [-1.3, 2.3, 1.0]], [.6, 1.1, 5.0], 52, { key: 1.2 });
P('D0-.05', LEER.wr, [[.12, 1.72, -.95], [.20, 1.80, -.88]], [.55, 2.60, -.55], 42, { key: 1.3, hoch: 60 });
N('D0#5', A7, 'toni', [-18, -12], [1.02, .92], { y: -.04, h: -.14 });
KA('E16-.05', 8, [1.5, -.9, -7.4], [0, -2.0, -11.6], 50, { key: 1.2 });
N('E16#4', A7, 'toni', [22, 16], [.92, .84], { y: -.07 });
N('T15-.1', A7, 'toni', [-14, -10], [.82, .76], { y: -.04, h: -.08 });
E_('ETIKETT', A7, (t, u) => { cam.hoch = 0; const p = klappe.position, d = toni.dir(-.05, .16, 1).normalize(), k = mix(.235, .20, weich(u)); cam([p.x + d.x * k, p.y + d.y * k, p.z + d.z * k], [p.x, p.y - .012, p.z], 44, .25); }, { key: .8, klappe: 1, arm: { R: 'kragenZ' } });
N('E17-.05', A7, 'toni', [20, 14], [1.0, .94], { y: -.20, h: .02 });
E_('E17#6', A7, () => { cam.hoch = 0; const p = TK[0].getWorldPosition(v(0, 0, 0)), d = toni.dir(.30, .10, 1).normalize(); cam([p.x + d.x * .34, p.y + d.y * .34 + .02, p.z + d.z * .34], [p.x, p.y, p.z], 42, .4); }, { key: .9 });
P('E17#12', A7, [[.62, 1.42, .62], [.55, 1.42, .50]], [-.28, 1.02, -.72], 52, { key: .85 });
N('KNOPF', A7, 'toni', [-24, -20], [.86, .82], { y: -.12 });
N('T16-.05', A7, 'toni', [16, 12], [.96, .90], { y: -.12 });
N('F4', A7, 'toni', [-30, -24], [.90, .84], { y: -.10 });
// Welcher Zettel?
KA('TREPPE', 4, [[1.45, 1.75, 1.45], [1.40, 1.72, 1.40]], [-.12, -.72, -2.2], 56, { key: 1.25 });
KA('E18+2.4', 4, [[-.9, 1.25, .2], [-.85, 1.2, .1]], [.05, -.9, -2.6], 50, { key: 1.3 });
N('E18#13', A8, 'toni', [14, 10], [.98, .92], { y: -.10 });
ZN('ZEILE-.05', 7, 8, .42); N('T17-.05', A8, 'toni', [-18, -12], [.98, .90], { y: -.12 });
N('T17#5', A8, 'toni', [24, 20], [.84, .80], { y: -.08 });
K9('LEER2', { von: [[.36, 1.80, .10], [.44, 1.74, -.72], 44], hoch: 40 }); E_('LEER2+1.0', A8, () => { cam.hoch = 20; const p = funk.position; cam([p.x + .22, p.y + .05, p.z - .36], [p.x, p.y + .04, p.z], 44, .2); }, { key: .8 });
N('F5+.25', A8, 'toni', [10, 6], [.80, .72], { y: -.06 }); N('T18', A8, 'toni', [-24, -20], [.94, .88], { y: -.10 }); E_('F6', A8, () => { cam.hoch = 20; const p = funk.position; cam([p.x - .24, p.y + .08, p.z - .38], [p.x, p.y + .05, p.z], 44, .3); }, { key: .9 });
ZN('T19-.05', 9, 10, [.40, .37], { y: -.012 }); N('T19#3', A8, 'toni', [18, 14], [.90, .86], { y: -.10 }); N('F7', A8, 'toni', [-20, -10], [.94, .80], { y: -.08 });
P('GONG2', LEER.wr, [[.92, 1.86, -.92], [.86, 1.90, -.86]], [.55, 2.60, -.55], 38, { key: 1.3, hoch: 60 }); N('D1', A8, 'toni', [-10, -6], [.98, .84], { y: -.05, h: -.12 });
// Sechs Paar Schuhe
E_('E19-.1', A8, () => { cam.hoch = 20; const p = wr.schloss; cam([p.x + .62, p.y + .30, p.z - .62], [p.x + .20, p.y + .07, p.z + .02], 52, 1); }, { key: .9 });
P('LAUF-.1', A9, [[.42, 1.30, 3.2], [.40, 1.30, -1.7]], [[.02, 1.18, 9.4], [.02, 1.18, .6]], 44, { key: 1, linear: 1, renn: 1 });
E_('LAUF+1.35', A9, () => { cam.hoch = 0; const z = toni.zk.z; cam([.98, .40, z - .85], [0, .50, z + .02], 62, 1); }, { zeit: 'LAUF+.30', key: 1, renn: 1 });
P('E20-.1', A9, [[.04, 1.78, 1.60], [.03, 1.66, 1.30]], [[0, -.25, -1.5], [0, -.55, -1.9]], 52, { key: 1, weg: ['toni'] });
P('E20+1.5', LEER.vf, [[.34, .62, -.35], [.32, .20, -1.0]], [[-.02, -.85, -2.1], [-.02, -1.35, -2.95]], 50, { key: 1.1 });
P('E21-.05', LEER.vf, [[.62, -2.62, -9.5], [.55, -2.66, -9.9]], [[-.02, -2.98, -7.2], [-.04, -3.02, -8.1]], 46, { key: 1.1 });
P('ABSTEIG-.1', LEER.vf, [[.75, -2.72, -7.5], [.62, -2.70, -7.9]], [[-.05, -2.95, -9.2], [-.05, -2.85, -10.4]], 50, { key: 1.1 });
E_('E22-.1', A9, () => { cam.hoch = 0; cam([.62, .30, .42], [.02, .10, .95], 44, .5); }, { key: 1.1 }); N('E22#5', A9, 'toni', [-18, -12], [1.0, .94], { y: -.08, folge: 1 });
E_('KEGEL', LEER.vf, (t, u, s) => { cam.hoch = 40; const K = [3, 5, 7].map((k) => { const p = vf.puppen[k].position; return [p.x, 1.62, p.z]; }), a = weich((s - .62) / .32), b = weich((s - 1.55) / .32); cam([-.25, 1.60, 1.75 + .25 * u], V(V(K[0], K[1], a), K[2], b), 34, 1); }, { key: .5, kegel: 1 });
P('E23-.05', LEER.vf, [[.05, 1.52, 1.45], [-.05, 1.50, 1.75]], [WP[0], 1.02, WP[1]], 46, { key: .6, kegel: .34 });
N('E23#6', A9, 'toni', [14, 8], [.98, .86], { y: -.06 });
P('E23#9', LEER.vf, [[-.10, 1.45, 2.55], [-.20, 1.42, 2.9]], [WP[0], 1.22, WP[1]], 48, { key: .6, kegel: .22 });
P('DREHT-.05', LEER.vf, [[.25, 1.30, 3.05], [.18, 1.28, 3.12]], [WP[0], 1.36, WP[1]], 42, { key: .6, kegel: .2 });
P('DREHT+.72', LEER.vf, [[.10, -1.35, -8.5], [.08, -1.50, -8.8]], [0, -3.1, -10.6], 48, { key: 1.2 });
P('E24-.1', A9, [[1.35, 1.95, -.65], [1.25, 1.90, -.55]], [[-.05, .92, 2.4], [-.05, 1.0, 2.6]], 56, { key: 1 });
N('E24#4', A9, 'toni', [-10, -8], [.95, .90], { y: -.06 });
P('E24#6', A9, [[.05, 1.35, 4.2], [.10, 1.35, 9.6]], [[.05, 1.12, .4], [.50, 1.12, 7.5]], 46, { key: 1, linear: 1, renn: 1 });
E_('LAUF2-.1', A9, () => { cam.hoch = 0; const z = toni.zk.z; cam([-.62, .42, z + .85], [.35, .52, z - .05], 60, 1); }, { zeit: 'E24#6-0.022', key: 1, renn: 1 });
// Direkt hinter dir
P('TUERZU', A10, [[-.25, 1.62, 1.05], [-.35, 1.60, .95]], [-1.72, 1.22, .0], 54, { key: .9 });
E_('TUERZU+.95', A10, () => { cam.hoch = 0; const p = wr.schloss; cam([p.x + .34, p.y + .12, p.z + .28], [p.x + .04, p.y - .01, p.z], 44, .6); }, { key: .9 });
P('TUERZU+1.75', A10, [[-.42, 1.50, -.35], [-.55, 1.50, -.28]], [-1.76, 1.22, .04], 54, { key: 1 });
N('T20+.1', A10, 'toni', [-16, -10], [1.0, .90], { y: -.12 }); N('F8', A10, 'toni', [22, 16], [.92, .86], { y: -.09 });
const SCHALT = () => { cam.hoch = 0; const p = wr.lampe.localToWorld(v(.045, .040, .034)); cam([p.x + .30, p.y + .24, p.z + .02], [p.x - .01, p.y + .045, p.z + .01], 44, .3); };
E_('KLICK-.1', A11, SCHALT, { key: .9 });
N('E25+.45', A11, 'toni', [24, 18], [.62, .60], { y: -.04, fov: 46, key: 1 }); P('E25#7', A11, [[.10, 1.22, -1.24], [.16, 1.18, -1.32]], [.43, .92, -2.0], 46, { key: .7 });
E_('KLICK2', A11, SCHALT, { key: .9 }); K9('KLICK2+.65', { von: [[.10, 1.95, .60], [.14, 1.35, -.75], 80] }); E_('KLICK2+1.35', A11, SCHALT, { key: .9 }); K9('KLICK2+1.72', { von: [[.10, 1.95, .60], [.14, 1.35, -.75], 80], hoch: 60 }); P('KLICK2+2.1', A11, [.12, 1.20, -1.30], [.43, .92, -2.0], 46, { key: .7 });
N('T21-.1', A11, 'toni', [-22, -14], [.66, .62], { y: -.03, fov: 46 });
E_('E26-.1', A11, (t, u) => { cam.hoch = 60; const h = toni.zk, a = mix(200, 318, weich(u)) * GR, r = mix(1.05, 1.18, u); cam([h.x - sin(a) * r * .95, 1.52, h.z + cos(a) * r - .10], [h.x + .02, 1.40, h.z], 50, .6); }, { key: .8, orbit: 1 });
P('E26#7', LEER.wr, [[.80, .50, .25], [.45, .42, .62]], [[1.95, .10, 1.10], [.92, .12, 1.40]], 46, { key: 1.1, ohneZ: 1, hoch: 0 });
P('E26#13', A11, [[-.62, 1.56, -1.62], [-.56, 1.54, -1.45]], [.02, 1.28, 1.2], 54, { key: .75 });
P('STREICH-.1', LEER.wr, [[.12, 1.45, .15], [.08, 1.44, .42]], [.02, 1.36, 1.4], 46, { key: .55, schrankL: 1.6 });

// ============================================================ TEIL 3
// Roter Aermel flach durch die Lamellen, laesst das Papier fallen
const rotA = new THREE.Group(); rotA.a = new Aermel_(wr.w, rotA); LOSE.rotA = rotA;
function Aermel_(w, g) { return new O.Aermel(w, g, TUCH.wolle(), { r0: .075, r1: .066, mans: TUCH.wolle(), flach: .16 }); }
const HAAR = new THREE.Group(); { const r = O.zufall(8), m = licht('#f2b0a4'); for (let k = 0; k < 170; k++) { const x = (r() - .5) * .15, l = .006 + r() * .006, z = r() * .30; const h = new THREE.Mesh(new THREE.CylinderGeometry(.00022, .00045, l, 4), m); h.position.set(x, l / 2, z); h.rotation.set((r() - .5) * .5, 0, (r() - .5) * .5); h.userData.r = [h.rotation.x, l]; HAAR.add(h); } } LOSE.haar = HAAR;
const RAUS = (t) => zw(t, 'E28-.25', 'E28+1.7') * (1 - Math.pow(cl((t - D('KLOPF+.55')) / .45), 2));
const papierFall = (t) => { const s = t - D('E29#6'), u = cl(s / 2.0); return { u, p: v(mix(.02, SCHN.x, weich(u)) + .09 * sin(u * 9) * (1 - u) * cl(u * 6), mix(1.078, .006, Math.pow(u, 1.15)), mix(.84, SCHN.z, u) + .05 * sin(u * 8) * (1 - u)), q: dq(-PI / 2 + .55 * sin(u * 10) * (1 - u), .5 * u, .5 * cos(u * 9) * (1 - u)) }; };
// ------------------------------------------------------------ der offene Radke
const HUT = O.stoff('#c9a294', { tx: 'putz', sk: .22, bump: .5, gl: 60, sp: .22, env: .03, k: .8 }), LIPPE = O.stoff('#a9625c', { tx: 'putz', sk: .12, bump: .4, gl: 80, sp: .34, env: .04, k: .8 }), ADER = O.stoff('#8d6670', { gl: 60, sp: .1, k: .5 }), offen = new THREE.Group(); LOSE.offen = offen;
const schlaf = await Promise.all(['schlaf1', 'schlaf2'].map((n) => M.ladeFigur('/modelle/nw-' + n + '.glb')));
{ const w = vf.w, g = offen, LO = TUCH.loden ? TUCH.loden() : TUCH.blau(), FU_ = TUCH.futterM(); void LO;
  // Rueckwand (Futter innen) und zwei aufgeklappte Vorderteile: Schalen aus demselben Gitter, aussen Loden, innen Haut
  const schale = (a0, a1, r0, r1, m, vor, eltern) => { const n = 40, k = 60, P_ = []; for (let j = 0; j < k; j++) { const u = j / (k - 1), y = -.03 - u * 1.62, r = mix(r0, r1, Math.pow(u, .8)) * (1 + .03 * sin(u * 21)); for (let i = 0; i <= n; i++) { const q = i / n, a = mix(a0, a1, q), f = 1 + .035 * sin(a * 9 + u * 3) * u, bu = vor * (.012 + .010 * Math.abs(sin(q * PI * 5 + (j % 12 < 6 ? 0 : .5)) * sin(u * PI * 12))); P_.push([sin(a) * (r * f - bu), y, cos(a) * (r * f * .62 - bu)]); } } const me = new THREE.Mesh(O.netz(P_, n + 1, k, false, [5, 9]), m); me.castShadow = me.receiveShadow = true; me.userData.lose = true; eltern.add(me); return me; };
  const doppel = (m) => { const q = m.clone(); q.side = THREE.DoubleSide; q.userData = m.userData; q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; return q; }, FI_ = doppel(FU_), LA = doppel(LO);
  g.hinten = schale(PI * .42, PI * 1.58, .25, .40, FI_, 1, g); schale(PI * .42, PI * 1.58, .262, .415, LA, 0, g);
  g.klappen = [-1, 1].map((s) => { const q = new THREE.Group(); q.position.set(s * .24, 0, .035); g.add(q); const b = new THREE.Group(); b.position.set(-s * .24, 0, -.035); q.add(b); schale(s * PI * .42, 0, .25, .40, FI_, 1, b); schale(s * PI * .42, 0, .262, .415, LA, 0, b); q.s = s; return q; });
  // Taschen mit weichen Lippen: links drei, rechts drei, Mitte die siebte
  g.taschen = []; const T_ = [[-.62, -.40], [-.62, -.74], [-.62, -1.08], [.62, -.40], [.62, -.74], [.62, -1.08], [0, -.60]]; T_.forEach(([a, y], i) => { const q = new THREE.Group(), aa = PI + a * 1.15; q.position.set(sin(aa) * .27, y, cos(aa) * .165); q.rotation.y = aa + PI; g.add(q); q.position.addScaledVector(v(0, 0, 1).applyAxisAngle(v(0, 1, 0), aa + PI), .018); { const pg = new THREE.SphereGeometry(1, 72, 60), p = pg.attributes.position, e = i * 1.7; for (let n = 0; n < p.count; n++) { let x = p.getX(n), y2 = p.getY(n), z2 = p.getZ(n); const ob = cl((y2 + .3) / 1.3), falte = .10 * sin(x * 15 + sin(y2 * 4 + e) * 1.4) * ob + .05 * sin(y2 * 13 + x * 4 + e) + .06 * sin(x * 5 + e) * sin(y2 * 6); const f = 1 + falte * .7; p.setXYZ(n, x * .084 * (1 + .10 * sin(y2 * 3 + e)) * (.94 + .06 * f), y2 * .102 * (1 + .06 * sin(x * 4 + e)), z2 * .034 * f); } pg.computeVertexNormals(); const me = new THREE.Mesh(pg, HUT); me.position.set(0, -.085, 0); me.castShadow = me.receiveShadow = true; me.userData.lose = true; q.add(me); q.sack = me; const zr = O.zufall(i + 40); for (let n = 0; n < 5; n++) { const x0 = (zr() - .5) * .10, d = (zr() - .5) * .05, zf = (x, y) => .036 * Math.sqrt(Math.max(.04, 1 - Math.pow(x / .088, 2) - Math.pow((y + .085) / .104, 2))) + .001; w.st([0, 1, 2, 3, 4].map((h) => { const y = -.045 - h * .024, x = x0 + d * h / 4 + .008 * sin(h * 2.3 + n + e); return [x, y, zf(x, y)]; }), .0008, ADER, { in: q, n: 18, rund: 5 }); } } q.o = [w.st([[-.078, 0, .010], [-.045, .012, .030], [0, .015, .036], [.045, .012, .030], [.078, 0, .010]], .0115, LIPPE, { in: q, n: 26 }), w.st([[-.078, 0, .010], [-.045, -.018, .040], [0, -.024, .050], [.045, -.018, .040], [.078, 0, .010]], .0135, LIPPE, { in: q, n: 26 })]; const innen = w.kugel(1, 0, -.002, .020, licht('#1c070a'), { in: q, sk: [.070, .012, .018] }); void innen;
    if (i < 6) { const f = schlaf[i % 2], k = new THREE.Group(); f.obj.updateMatrixWorld(true); const nz = f.netze.filter((o) => /^(kopf|haare|tusche|stoppel)/.test(o.name)), au = f.auge0 || 1.6; nz.forEach((o) => { const gm = o.geometry.clone(); gm.deleteAttribute('skinIndex'); gm.deleteAttribute('skinWeight'); gm.morphAttributes = {}; const p = gm.attributes.position, mo = o.geometry.morphAttributes.position, D_ = o.morphTargetDictionary; void au; if (mo && D_) for (const [nm, k0] of [['lid_l', .8], ['lid_r', .8], ['b_innen_l', .5], ['b_innen_r', .5], [i % 3 === 1 ? 'offen' : 'spalt', .3], ['traurig', .5]]) { const a = mo[D_[nm]]; if (!a || !k0) continue; const rel = o.geometry.morphTargetsRelative; for (let n = 0; n < p.count; n++) p.setXYZ(n, p.getX(n) + k0 * (a.getX(n) - (rel ? 0 : o.geometry.attributes.position.getX(n))), p.getY(n) + k0 * (a.getY(n) - (rel ? 0 : o.geometry.attributes.position.getY(n))), p.getZ(n) + k0 * (a.getZ(n) - (rel ? 0 : o.geometry.attributes.position.getZ(n)))); } { const av = f.netze.find((x) => x.name === 'augen').geometry.attributes.position; for (const s of [-1, 1]) { let a = [9, -9, 9, -9]; for (let n = 0; n < av.count; n++) { const x = av.getX(n), y = av.getY(n); if (x * s > 0) a = [Math.min(a[0], x), Math.max(a[1], x), Math.min(a[2], y), Math.max(a[3], y)]; } const ex = (a[0] + a[1]) / 2, ey = (a[2] + a[3]) / 2 - .002, rx = (a[1] - a[0]) / 2, ry = (a[3] - a[2]) / 2 * .85; for (let n = 0; n < p.count; n++) { const dx = Math.abs(p.getX(n) - ex) / rx, dy = (p.getY(n) - ey) / ry, d = Math.abs(dy); if (dx > 1.7 || d > 3 || p.getZ(n) < .02) continue; const w = 1 - weich((dx - 1.1) / .6), q2 = d < 1 ? d * .05 : .05 + (d - 1) / 2 * 2.95; p.setY(n, ey + Math.sign(dy) * ry * mix(d, q2, w) - .003 * w * (1 - Math.min(1, dx)) ); } } }
 gm.computeBoundingBox(); const me = new THREE.Mesh(gm, o.material); me.userData.lose = true; k.add(me); k.n = (k.n || []); k.n.push(me); }); const bx = new THREE.Box3().setFromObject(k.n[0]), c = bx.getCenter(v(0, 0, 0)), h = bx.max.y - bx.min.y; const wellen = O.zufall(i + 5)() * 6; k.n.forEach((me) => { const p = me.geometry.attributes.position; for (let n = 0; n < p.count; n++) { let x = (p.getX(n) - c.x) / h, y2 = (p.getY(n) - c.y) / h, z = (p.getZ(n) - c.z) / h; z = z * .30 + .035 * sin(x * 11 + wellen) + .030 * sin(y2 * 13 + x * 5 + wellen); x += .05 * sin(y2 * 7 + wellen); y2 *= .92; p.setXYZ(n, x * .165, y2 * .175, z * .165); } me.geometry.computeVertexNormals(); }); k.position.set(0, .052, .016); k.rotation.set(.10, 0, (i % 3 - 1) * .13); q.add(k); q.k = k; } g.taschen.push(q); });
  // Feuchte Saeume, einzelne lange Haare
  const r = O.zufall(12), ha = O.stoff('#4b3430', { k: .2 }); for (let k = 0; k < 26; k++) { const a = PI + (r() - .5) * 1.7, y = -.25 - r() * 1.1, x = sin(a) * .26, z = cos(a) * .155; w.st([[x, y, z], [x * .92, y - .02, z + .03], [x * .9 + (r() - .5) * .05, y - .09, z + .035], [x * .9 + (r() - .5) * .08, y - .17, z + .015]], .0007, ha, { in: g, n: 14, rund: 4 }); }
  // Knochenhaken im leeren Kragen
  g.haken = new THREE.Group(); g.add(g.haken);
  w.st([[0, -.02, -.10], [0, .10, -.10], [0, .19, -.09], [0, .235, -.05], [0, .215, -.005], [0, .165, .0]], .0125, O.stoff('#d8c79a', { tx: 'putz', sk: .3, gl: 50, sp: .22, k: .8 }), { in: g.haken, n: 40 }); w.kugel(.021, 0, -.01, -.10, O.stoff('#d8c79a', { gl: 50, sp: .2, k: .8 }), { in: g.haken });
  // Kragenring, leer
  { const P_ = []; for (let j = 0; j < 6; j++) { const u = j / 5; for (let i = 0; i <= 36; i++) { const a = mix(PI * .22, PI * 1.78, i / 36); P_.push([sin(a) * (.115 + .035 * u), -.05 + .115 * u, cos(a) * (.095 + .035 * u) - .02]); } } const me = new THREE.Mesh(O.netz(P_, 37, 6, false, [3, 1]), LA); me.castShadow = true; me.userData.lose = true; g.add(me); }
  // haengende Aermel und Schultern
  for (const s of [-1, 1]) { const A = new O.Aermel(w, g, LO, { r0: .088, r1: .070, flach: .55 }); A.biege([[s * .17, -.08, -.02], [s * .262, -.17, -.02], [s * .295, -.40, -.01], [s * .300, -.62, .01], [s * .292, -.84, .03]]); g['a' + s] = A; }
  // fuenf Knopfaugen an der rechten Kante, Knopfloecher gegenueber
  g.augen = [0, 1, 2, 3, 4].map((i) => { const q = new THREE.Group(); q.position.set(.235, -.13 - i * .22, .165 + i * .012); g.klappen[1].children[0].add(q); q.position.set(.030, -.13 - i * .22, .170 + i * .0125); q.a = O.knopfauge(w, q, 0, 0, .012, .026, { nass: true, seed: 4 + i }); return q; });
}
// Kopf als Kapuze: Radkes Kopf klappt nach hinten; benutzt die Koepfe des Modells als eigenes Netz
const kapuze = new THREE.Group(); { const n = radke.f.netze.filter((o) => /^(kopf|haare|tusche)/.test(o.name)), hy = radke.auge0 - .24; n.forEach((o) => { const gm = o.geometry.clone(); gm.deleteAttribute('skinIndex'); gm.deleteAttribute('skinWeight'); gm.morphAttributes = {}; gm.translate(0, -hy, 0); const p = gm.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), z = p.getZ(i); p.setZ(i, z * mix(1, .50, cl(y / .3)) + .02 * sin(y * 28)); } gm.computeVertexNormals(); const me = new THREE.Mesh(gm, o.material); me.userData.lose = true; kapuze.add(me); }); offen.add(kapuze); }
const offenStell = (t, x, z, grad) => { const k = zw(t, 'KNOEPFE+.2', 'KNOEPFE+1.0') * 0 + zw(t, 'E34#3', 'E34#3+2.4'), kf = zw(t, 'E34#8', 'E34#8+1.3'); offen.visible = true; offen.position.set(x, 1.72, z); offen.rotation.y = grad * GR; offen.klappen.forEach((q) => { q.rotation.y = q.s * (1.95 * k + .05 * sin(t * 1.7 + q.s) * k); }); kapuze.position.set(0, -.02, -.05 - .04 * kf); kapuze.rotation.x = -2.35 * kf; offen.haken.visible = kf > .25; offen.haken.position.y = -.20 * (1 - cl((kf - .25) / .6)); offen.augen.forEach((q, i) => q.a.zu(Math.max(0, sin((t - i * .13) * 2.3) - .92) * 12)); offen.taschen.forEach((q, i) => { const s = i === 6 ? .5 + .5 * sin(t * 5.2) : .10 * sin(t * 2 + i * 2); q.o[0].position.y = .004 + .016 * Math.max(0, s); q.o[1].position.y = -.004 - .018 * Math.max(0, s); if (q.k) { q.k.position.y = .052 + .004 * sin(t * 1.6 + i); q.k.rotation.x = .10 + .03 * sin(t * 1.3 + i * 2); } }); offen.hinten.scale.set(1 + .010 * sin(t * 2.1), 1, 1 + .014 * sin(t * 2.1)); };
// ------------------------------------------------------------ Mitfahren auf der Treppe
const hF = (t) => { const e = 6.8, T1 = TREPPE(D('HALT+.4')); return Math.round((e - T1) / O.STUFE) * O.STUFE + TREPPE(t); }, stelle = (h) => { const [y, z] = O.stufeP(h); return v(0, y, z); };
const FT = (t) => stelle(hF(t)), radkeN = (t) => { const x = mix(6, 1, cl((t - D('KOMMT-.1')) / 2.2)), k = Math.floor(x), u = x - k; return k + weich(cl((u - .25) / .5)); }, FR = (t) => stelle(hF(t) - O.STUFE * radkeN(t)).add(v(0, .001, 0));
const schieb = (q, s) => { q.f.obj.position.add(s); q.f.obj.updateMatrixWorld(true); for (const n of ['zk', 'kopfW']) if (q[n]?.isVector3) q[n] = q[n].clone().add(s); };
HA.fusselR = hand((t) => { const u = zw(t, 'KOMMT+2.35', 'KOMMT+2.95'); return toni.k.RightArm.getWorldPosition(v(0, 0, 0)).sub(toni.schub ? v(0, 0, 0) : v(0, 0, 0)).add(FT(t)).sub(FR(t)).add(v(.055 - .07 * u, .080 + .020 * sin(u * PI), .015)); }, [-.05, -.45, -1], [0, -1, .3], [-1, -.5, .6], 'zeigen');
HA.bodenL = hand(() => v(.44, .008, .14), [-.1, -.45, 1], [0, -1, 0], [1, .2, -.5], 'flach'); HA.knieR = 'knie';
HA.kanteH = (t, s, q) => { const e = s === 'Left' ? 1 : -1; return { p: v(e * .30, TI + .004, -1.60), F: v(e * .25, -.25, -1), N: v(0, -1, .1), pol: v(e, .1, .3), fi: 'flach', fest: true }; };
const bundHand = () => { const h = toni.inHand('Right', .085, .034), z = toni.dir(.05, .02, 1); leg(bund, h.p.addScaledVector(z, .030), lageZ(z, v(0, 1, 0))); };

const A12 = akt('wr', 'A12', { toni: { pos: '0 -.42,-.72,14; KLOPF+.25 -.42,-.72,16; ~KLOPF+.3 -.42,-.72,-60; R8 -.42,-.72,-62', emo: '0 panik:.9; E28 angst:1; E28#8 ekel:.7; E29 ekel:.8; E29#4 verwirrt:.7; KLOPF schreck:.8:.2; R8 hoffnung:.5; T22 erleichtert:.9', blick: '0 schrank; E28 0,1.10,1.0; E29#4 0,.6,.7; KLOPF+.2 tuer', rumpf: '0 -4; E28 -6; KLOPF+.3 2', L: '0 bauch', R: '0 brust' } }, () => zettelTisch());
const AS = akt('wr', 'AS', { toni: { pos: '0 -1.46,-.19,-92', emo: '0 erleichtert:.7', blick: '0 -1.98,1.0,-.35', rumpf: '0 11', L: '0 brust', R: '0 schluss' } }, () => zettelTisch());
const A13 = akt('wr', 'A13', { toni: { pos: '0 -.30,-.72,-58', emo: '0 angst:.9; R9 verwirrt:.6; R9#6 misstrauen:.6; SCHULTER misstrauen:.8', blick: '0 radkeK; T23#3 schrank; R9 radkeK; SCHULTER -1.4,1.55,.05', rumpf: '0 3', L: '0 haengen; T23+.25 zeigen:.4; R9 haengen:.6', R: '0 bauch' }, radke: { pos: '0 -1.42,.10,122', emo: '0 freude:.6; R9 freude:.45; R9#2 freude:.7; R9e falsch:.7; E30 freude:.7', blick: '0 toni; R9#4 neun; R9e+.05 toni', rumpf: '0 0', L: '0 haengen', R: '0 haengen' } }, () => { zettelTisch(); leg(schnipsel, SCHN.clone().add(v(0, .002, 0)), dq(-PI / 2, .5, 0)); });
const A14 = akt('wr', 'A14', { toni: { pos: '0 -.75,-.55,70; HOCKE-.1 .22,-.10,-4; H5 -.02,-1.24,180', sitz: '0 0; HOCKE-.1 .34; E31#7 0', knie: '0 .16', emo: '0 misstrauen:.6; HOCKE konzentriert:.6; HOCKE+1.2 erstaunt:.7; H5 angst:.9; E32 schreck:.6', blick: '0 radkeK; HOCKE schnip; H5 zettel', rumpf: '0 3; HOCKE-.1 34; H5 14', L: '0 haengen; HOCKE-.1 bodenL; H5 kanteL', R: '0 haengen; HOCKE-.1 knieR; H5 kanteR' }, radke: { pos: '0 0,-.36,180; HOCKE-.1 1.30,-.75,-60; H5 .30,-.40,190', emo: '0 freude:.7', blick: '0 toni', rumpf: '0 5; HOCKE-.1 0', L: '0 stuhl; HOCKE-.1 haengen', R: '0 stuhl; HOCKE-.1 haengen' } }, (t) => { zettelTisch(t > D('E31#7-.05')); if (t < D('E31#7-.05')) { leg(schnipsel, SCHN.clone().add(v(0, .002, 0)), dq(-PI / 2, .5, 0)); } });
const A14b = akt('wr', 'A14b', { toni: { pos: '0 -.04,-1.25,178', emo: '0 panik:.8; R11 schreck:.8:.2; T24 falsch:.4; T24+.5 angst:.8; R12 panik:.7', blick: '0 zettel; R11+.35 .9,1.4,-1.0; T24 zettel; R12 .9,1.5,-.9', rumpf: '0 14; R11 8; T24 7', L: '0 kanteL', R: '0 kanteR; R11e-.15 deckt:.3' }, radke: { pos: '0 .22,-.72,186', emo: '0 freude:.6; R12 ruhig; R12#2 freude:.8', blick: '0 zettel; T24 toni', rumpf: '0 6; T24 3', L: '0 haengen', R: '0 haengen' } }, () => zettelTisch(true));
const A15 = akt('wr', 'A15', { toni: { pos: '0 -.10,-1.33,8', emo: '0 angst:1; E34 panik; E35 ekel:.9; T25 angst:1; R13 angst:1; GONG3 schreck:.7:.2; FEST hoffnung:.5', blick: '0 .20,1.5,-.2; E34#6 .2,1.8,.1; E35 .2,1.1,-.1; GONG3 laut; D2 .15,1.2,1.0', rumpf: '0 -8; T25 -10', L: '0 kanteH', R: '0 kanteH' } }, () => zettelTisch(true));
const A15r = akt('wr', 'A15r', { radke: { pos: '0 .20,-.22,190', emo: '0 freude:.7', blick: '0 -.10,1.5,-1.3', rumpf: '0 0', L: '0 haengen', R: '0 haengen' } }, () => zettelTisch(true));
const A16 = akt('vf', 'A16', { toni: { pos: '0 0,9.4,180; RENN-.15>RENN+1.45 0,.05,180/rm; RENN+1.95 0,2.0,180; RENN+2.0>RENN+2.85 0,1.15,180', emo: '0 panik:.9; E36 entschlossen:.6; E36#7 hoffnung:.5', blick: '0 0,1.2,-3; E36-.4 0,-.3,-1.6', rumpf: '0 0; E36 6', L: '0 haengen', R: '0 schlF' } }, () => bundHand());
const A16t = akt('vf', 'A16t', { toni: { pos: '0 0,.86,180; STEIG-1.0>STEIG+.25 0,0,180', emo: '0 entschlossen:.6; E37 nervoes:.5; E37#8 traurig:.4; E37#13 hoffnung:.7; E38 hoffnung:.8; HALT erstaunt:.6; E39 verwirrt:.7; E39#4 angst:.9; NAHT panik:.8; T26 panik:1; KOMMT panik:.8; R14 angst:1', blick: '0 0,.2,-3; E37 0,1.0,-6; E38 0,.9,-6; E39 -.35,1.0,-.4; NAHT 0,1.1,-.35; T26 0,1.2,-3; KOMMT 0,1.3,-4; KOMMT+1.6 -.5,1.45,-.3; R14 0,1.3,-4', rumpf: '0 4; E37 1; HALT -2; E39 0', L: '0 haengen', R: '0 schlF; E39+.1 haengen:2.2' }, radke: { pos: '0 0,0,180', emo: '0 freude:.7; R14 freude:.9', blick: '0 -.1,1.5,-1', rumpf: '0 0; KOMMT+2.1 6', L: '0 haengen', R: '0 haengen; KOMMT+2.05 fusselR:.35; R14+.3 haengen:.8' } }, (t) => { schieb(toni, FT(t)); schieb(radke, FR(t)); if (t < D('E40#3')) bundHand(); });
const A16s = Object.assign((t) => { A16t(t); radke.f.obj.visible = false; }, { ort: 'vf', wer: ['toni'] }); A16s.wer = ['toni', 'radke'];
const A18 = akt('wr', 'A18', { radke: { pos: '0 .78,-.78,-62', emo: '0 freude:.7; R15#7 freude:.45; N0 ruhig; BLINZ freude:.5; R16#1 freude:.9', blick: '0 -1.4,1.65,.04', rumpf: '0 0; R15#7 4; BLINZ -2; R16 3', L: '0 traegt', R: '0 haengen' }, neuer: { pos: '0 -1.22,.10,112', emo: '0 freude:.5; N0 freude:.7', blick: '0 radkeK', rumpf: '0 0', L: '0 haengen', R: '0 haengen' } }, () => handkleid(handkittel, radke));
const A19 = akt('wr', 'A19', { kittel: { pos: '0 .02,-.86,180', emo: '0 konzentriert:.5; A0 erstaunt:.6', blick: '0 neun; A0-.2 laut', rumpf: '0 6; A0-.2 -2', L: '0 haengen', R: '0 haengen' } });

// ------------------------------------------------------------ Extras je Bild
const HALT6 = ['#d8a32a', '#a98a5c', '#6b4327', '#a81f24', '#6d6f72', '#1c1d22'].map((f, i) => { const g = new THREE.Group(), m = i === 3 ? TUCH.wolle() : O.stoff(f, { tx: 'stoff', sk: .12, gl: 14, sp: .05, k: .9 }); g.a = new O.Aermel(wr.w, g, m, { r0: .075, r1: .062, flach: .34, mans: m }); LOSE['halt' + i] = g; return g; });
window.nach3 = (fn, t) => {
  if (fn.ort === 'vf' && t > D('SCHLUEF') && t < D('NEUER')) { for (const p of PAAR) p.visible = false; if (t < D('E41')) { const u = cl((t - D('SCHLUEF')) / .36), s = t - D('SCHLUEF') - .36, b = s > 0 && s < .22 ? .05 * sin(s / .22 * PI) : 0; bund.visible = true; bund.position.set(-.18, mix(O.UNTEN + .85, O.UNTEN + .018, u * u) + b, -8.62); bund.quaternion.copy(dq(mix(-.2, 0, u), mix(.4, 1.9, u) + (s > 0 ? .25 * cl(s * 3) : 0), PI / 2 * u)); } else { const g = PAAR[6]; g.visible = true; g.position.set(0, O.UNTEN + .001, O.GT + 1.15); g.rotation.set(0, PI, 0); fuesse(g, 0); } }
  if (fn.ort !== 'wr') return;
  if (t > D('E28-.3') && t < D('KLOPF+1.1')) { const k = RAUS(t), y = 1.115; rotA.visible = k > .01; const z1 = mix(1.46, .84, k), dr = .02 * sin(t * 3.1); rotA.a.biege([[.02, y, 1.62], [.02, y, 1.50], [.02, y, 1.36], [.02 + dr * .3, y - .004, mix(1.44, 1.22, k)], [.02 + dr * .6, y - .012 * k, mix(1.45, 1.04, k)], [.02 + dr, y - .040 * k, z1]], [1, 0, 0]); HAAR.visible = t > D('E29-.1') && t < D('KLOPF'); const st = zw(t, 'E29+.1', 'E29+1.1'); HAAR.position.set(.02, y + .0125, .92); HAAR.rotation.x = .05; for (const h of HAAR.children) { h.rotation.x = mix(1.35, h.userData.r[0], st); h.position.y = h.userData.r[1] / 2 * mix(.25, 1, st); } }
  if (t > D('E29') && t < D('T23')) { const f = papierFall(t); leg(schnipsel, f.p, f.q); }
  if (t > D('E34-.05') && t < D('RENN') && !fn.ohneOffen) { const fest = t > D('D2'); offenStell(t, fest ? .06 : .20, fest ? .86 : -.22, 190); if (fest) { const h = zw(t, 'D2+.25', 'D2+.75'); offen.klappen.forEach((q) => { q.rotation.y = q.s * mix(1.95, .30, h) + .04 * sin(t * 19 + q.s); }); offen.rotation.z = .03 * sin(t * 13) * h; HALT6.forEach((g, i) => { const s = i % 2 ? 1 : -1, y = 1.44 - Math.floor(i / 2) * .20 - (i % 2) * .09, r = .39 + .012 * i, x0 = s * (.30 + .10 * Math.floor(i / 2)), k = h; g.visible = k > .02; const Z0 = .86, end = mix(.2, 1, k), P_ = [[x0, 1.50 - Math.floor(i / 2) * .04, 1.60], [.06 + s * (r + .05), y + .10, 1.24], [.06 + s * r, y + .02, Z0 + .02], [.06 + s * r * .86, y, Z0 - .22], [.06 + s * r * .30, y - .01, Z0 - .335], [.06 - s * r * .30, y - .03, Z0 - .330]]; const Q_ = P_.map((p, n) => V(P_[Math.min(n, 1)], p, n < 2 ? 1 : end)); g.a.biege(Q_, [0, 1, 0]); }); } }
};
const KOPF_ = () => v(.20, 1.72, -.22), LOCH = (i) => RK[i].getWorldPosition(v(0, 0, 0));

// 12 Der Aermel
P('POCH', LEER.wr, [[0, 1.30, -.72], [0, 1.30, -.62]], [0, 1.24, 1.4], 58, { key: .7, poch: 1 });
P('E27+.3', A12, [[-1.28, 1.52, -1.55], [-1.16, 1.50, -1.45]], [.0, 1.22, .55], 56, { key: .75 });
N('E27#6', A12, 'toni', [-18, -12], [.92, .84], { y: -.08 });
P('E28-.1', LEER.wr, [[-.62, 1.42, .34], [-.52, 1.36, .40]], [.02, 1.14, 1.20], 50, { key: .8 });
P('E28#8', LEER.wr, [[.42, 1.22, .40], [.32, 1.19, .46]], [.02, 1.09, .92], 44, { key: .85 });
P('E29-.1', LEER.wr, [[.17, 1.19, .93], [.15, 1.175, .95]], [.03, 1.118, 1.07], 34, { key: .85, hoch: 0 });
P('E29+1.35', LEER.wr, [[-.52, 1.24, .02], [-.46, 1.02, -.10]], [[.03, 1.02, .86], [.07, .42, .58]], 58, { key: .85 });
P('SEGEL+.1', LEER.wr, [[-.10, .50, -.02], [-.04, .42, .06]], [.10, .03, .37], 42, { key: .9 });
// 13 Radke kommt
N('KLOPF', A12, 'toni', [22, 16], [.98, .92], { y: -.09 });
P('KLOPF+.5', LEER.wr, [[-.55, 1.40, .05], [-.50, 1.38, .20]], [.03, 1.14, 1.30], 48, { key: .75 });
P('R8', LEER.wr, [[-.62, 1.46, .52], [-.82, 1.42, .42]], [-1.96, 1.16, -.08], 56, { key: .8 });
N('T22-.1', A12, 'toni', [-16, -10], [.90, .82], { y: -.07 });
E_('AUFSCH', AS, () => { cam.hoch = 0; const p = wr.schloss; cam([p.x + .52, p.y + .26, p.z - .56], [p.x + .15, p.y + .05, p.z + .02], 50, .5); }, { key: .9 });
P('T23-.1', A13, [[1.10, 1.58, .42], [1.0, 1.56, .36]], [-.86, 1.32, -.30], 60, { key: .9 });
N('R9', A13, 'radke', [-20, -14], [1.24, 1.12], { y: -.06, h: -.06, hoch: 40 });
N('R9#5', A13, 'radke', [16, 10], [1.14, 1.02], { y: -.05, h: -.05, hoch: 40 });
E_('SCHULTER', A13, (t, u) => { cam.hoch = 40; const h = radke.k.LeftArm.getWorldPosition(v(0, 0, 0)), d = radke.dir(.35, .32, 1).normalize(), r = mix(.84, .68, weich(u)); cam([h.x + d.x * r, h.y + d.y * r, h.z + d.z * r], [h.x, h.y + .01, h.z], 44, .3); }, { key: 1 });
KA('E30-.05', 8, [[1.3, -.95, -7.6], [1.1, -1.0, -8.0]], [0, -2.1, -11.8], 48, { key: 1.2 });
E_('E30#3', A13, (t, u) => { cam.hoch = 60; const h = radke.zk, d = radke.dir(-.42, .10, 1).normalize(), r = mix(.98, .84, weich(u)); cam([h.x + d.x * r, h.y - .06, h.z + d.z * r], [h.x, h.y - .20, h.z], 44, .4); }, { key: 1 });
P('E30#10', LEER.vf, [[-.95, -1.35, -15.4], [-.80, -1.45, -15.1]], [.05, -2.85, -12.0], 54, { key: 1.1, hoch: 0 });
// 14 Die andere Haelfte
P('R10-.1', A14, [[1.42, 1.50, -1.72], [1.32, 1.48, -1.62]], [.0, 1.16, -.45], 60, { key: .9 });
N('R10#3', A14, 'radke', [14, 8], [1.22, 1.10], { y: -.06, h: -.06, hoch: 40 });
P('HOCKE-.1', A14, [[-1.15, .95, .95], [-1.05, .88, .92]], [.02, .42, .06], 54, { key: 1 });
P('E31-.05', A14, [[-.34, .52, .66], [-.10, .40, .62]], [[.13, .05, .28], [.22, .03, .42]], 46, { key: 1 });
E_('E31#7-.05', LEER.wr, (t, u) => { cam.hoch = 0; const a = v(...ZETT); cam([a.x, a.y + mix(.50, .45, weich(u)), a.z + .11], [a.x, a.y, a.z + .02], 44, .2); }, { key: .62 });
const ZG = (z, dx, dz, h, o = {}) => E_(z, LEER.wr, (t, u) => { cam.hoch = 0; const a = v(...ZETT), H_ = mix(h[0], h[1], weich(u)); cam([a.x + dx, a.y + H_, a.z + dz + H_ * .16], [a.x + dx, a.y, a.z + dz], 44, .15); }, { key: .62, ...o });
ZG('H5-.1', .010, .075, [.37, .345]); ZG('H5#7', .024, .105, [.29, .27]);
N('E32', A2, 'radke', [-22, -20], [1.39, 1.36], { y: -.07, h: -.10, hoch: 40, zeit: 'R4+.2', rueck: 1 }); K9('E32+.95', { zeit: 'E4+.3', rueck: 1, von: [[.10, 1.95, .60], [.14, 1.35, -.75], 82] });
K9('E32#6', { zeit: 'E13+.6', rueck: 1, von: [[.10, 1.95, .60], [.14, 1.35, -.75], 82] }); E_('E32#10', A6, () => { cam.hoch = 20; const p = funk.position; cam([p.x + .26, p.y + .08, p.z - .40], [p.x, p.y + .05, p.z], 44, .3); }, { zeit: 'F0+.1', rueck: 1, key: .9 }); P('E32#10+.85', LEER.wr, [[.62, .24, .28], [.56, .20, .36]], [.24, .02, .86], 40, { zeit: 'KUGEL+.3', rueck: 1, key: 1 });
P('FLACH-.05', A14b, [[-.46, 1.58, -2.12], [-.40, 1.57, -2.06]], [.12, 1.52, -.72], 66, { key: .85 });
P('R11#3', A14b, [[-.24, 1.22, -1.98], [-.20, 1.20, -1.96]], [.02, .77, -1.76], 46, { key: .8 });
N('T24-.05', A14b, 'toni', [-24, -20], [.72, .68], { y: -.05 });
P('R12-.3', A14b, [[-.74, 1.70, -1.80], [-.66, 1.70, -1.70]], [.16, 1.70, -.74], 46, { key: .85 });
// 15 Kein Mann im Mantel
E_('KNOEPFE', A15r, (t, u) => { cam.hoch = 0; const p = LOCH(0), d = radke.dir(.10, -.04, 1).normalize(), r = mix(.17, .13, weich(u)); cam([p.x + d.x * r, p.y + d.y * r, p.z + d.z * r], p.toArray(), 40, .15); }, { key: .8, blinz: 1 });
E_('E33#3', A15r, (t, u) => { cam.hoch = 0; const p = LOCH(1), d = radke.dir(.55, .02, 1).normalize(), r = mix(.86, .74, weich(u)); cam([p.x + d.x * r, p.y + .02, p.z + d.z * r], [p.x, p.y - .08, p.z], 46, .3); }, { key: .8, blinz: 1 });
E_('E33#8', A15r, (t, u) => { cam.hoch = 0; const p = LOCH(2), d = radke.dir(-.12, .05, 1).normalize(), r = mix(.12, .095, weich(u)); cam([p.x + d.x * r, p.y + d.y * r, p.z + d.z * r], p.toArray(), 40, .1); }, { key: .6, blinz: 1 });
P('E34-.05', LEER.wr, [[-.72, 1.46, -1.42], [-.62, 1.44, -1.32]], [.20, 1.20, -.22], 52, { key: .85 });
P('E34#7', LEER.wr, [[1.10, 1.95, -.98], [1.02, 1.98, -.86]], [.18, 1.62, -.18], 50, { key: .8 });
P('E34#12', LEER.wr, [[-.10, 1.78, -1.30], [-.02, 1.84, -1.12]], [.20, 1.40, -.14], 46, { key: .8 });
P('KLAPP', LEER.wr, [[.12, 1.60, -.82], [.14, 1.50, -.76]], [[.20, 1.42, -.05], [.20, 1.30, -.05]], 46, { key: .85, hoch: 0 });
P('E35#4', LEER.wr, [[-.06, 1.30, -.66], [-.02, 1.20, -.62]], [[.38, 1.28, -.10], [.38, 1.12, -.10]], 38, { key: .85, hoch: 0 });
P('E35#7', LEER.wr, [[.42, 1.20, -.62], [.40, .98, -.62]], [[.02, 1.22, -.10], [.02, .90, -.10]], 38, { key: .85, hoch: 0 });
P('E35#13', LEER.wr, [[.18, 1.16, -.54], [.18, 1.14, -.46]], [.20, 1.08, -.06], 36, { key: .85, hoch: 0 });
N('T25-.1', A15, 'toni', [-16, -10], [.90, .82], { y: -.07 });
P('R13', LEER.wr, [[-.22, 1.62, -1.32], [-.14, 1.62, -1.16]], [.20, 1.46, -.18], 48, { key: .85 });
N('R13#4', A15, 'toni', [18, 14], [.78, .72], { y: -.05 });
P('GONG3', LEER.wr, [[.12, 1.72, -.95], [.20, 1.80, -.88]], [.55, 2.60, -.55], 38, { key: 1.4, hoch: 60, ohneOffen: 1 });
P('D2-.05', LEER.wr, [[-1.15, 1.52, -1.20], [-1.0, 1.50, -1.05]], [.04, 1.12, .95], 54, { key: .95 });
P('FEST', LEER.wr, [[.62, 1.40, -.42], [.52, 1.38, -.30]], [.05, 1.22, .85], 46, { key: .95 });
// 16 Die Rolltreppe
P('RENN-.05', A16, [[-.42, 1.32, 3.6], [-.40, 1.30, -1.5]], [[.0, 1.18, 9.4], [0, 1.16, .8]], 44, { key: 1, linear: 1, renn: 1 });
E_('RENN+1.25', A16, () => { cam.hoch = 0; const z = toni.zk.z; cam([-.98, .40, z - .85], [0, .50, z + .02], 62, 1); }, { zeit: 'RENN+.202', key: 1, renn: 1 });
P('RENN+2.0', A16, [[.70, 1.55, -.62], [.62, 1.55, -.52]], [0, 1.26, 1.3], 50, { key: 1 });
P('E36-.05', LEER.vf, [[.06, 1.72, 1.55], [.04, 1.48, 1.15]], [[0, -.10, -1.1], [0, -.35, -1.3]], 50, { key: 1.1 });
const freiH = (t) => Math.round((1.4 - (TREPPE(D('E36-.4')) % O.STUFE)) / O.STUFE) * O.STUFE + (TREPPE(D('E36-.4')) % O.STUFE) + TREPPE(t) - TREPPE(D('E36-.4'));
E_('E36#5', LEER.vf, (t, u) => { cam.hoch = 0; const p = stelle(freiH(t)); cam([.50, p.y + 1.02 - .22 * u, p.z + .72], [0, p.y - .05, p.z - .12], 52, .4); }, { key: 1.15 });
E_('E36#13', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([.60, 1.52 + p.y, p.z - 1.35], [0, 1.18 + p.y, p.z + .35], 50, .6); }, { key: 1 });
E_('STEIG-.45', A16s, (t, u) => { cam.hoch = 0; const p = FT(t); cam([.52, p.y + .42, p.z - .72], [0, p.y + .10, p.z + .02], 48, .4); }, { key: 1.15 });
E_('E37-.1', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([.30, 1.52 + p.y, p.z - mix(1.75, 1.60, u)], [0, 1.10 + p.y, p.z], 50, .5); }, { key: 1 });
K9('E37#1', { von: [[-.10, 1.86, .52], [.06, 1.56, -.60], 66], bis: [[-.10, 1.84, .46], [.06, 1.57, -.60], 62] });
P('E37#2', LEER.wr, [[.12, 1.72, -.95], [.16, 1.76, -.90]], [.55, 2.60, -.55], 40, { key: 1.3, hoch: 60 });
KA('E37#4', 4, [[1.45, 1.75, 1.45], [1.40, 1.72, 1.40]], [-.12, -.72, -2.2], 56, { key: 1.25 });
K9('E37#6', { von: [[-.06, 2.00, .70], [-.02, 1.30, -.75], 84], bis: [[0, 1.98, .60], [0, 1.32, -.75], 80] });
E_('E37#12', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([-.42, 1.60 + p.y, p.z - mix(.92, .82, u)], [0, 1.46 + p.y, p.z], 44, .4); }, { key: 1 });
E_('E37#17', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([.62, 1.98 + p.y, p.z + 1.45], [0, mix(.55, .75, u) + p.y, p.z - 3], 54, .5); }, { key: 1 });
E_('E38-.1', A16s, (t, u) => { cam.hoch = 0; const h = toni.brust(-.13, -.17, .34).add(v(0, 0, 0)), p = bund.position; void h; cam([p.x + .20, p.y + .03, p.z - .46], [p.x - .04, p.y + .10, p.z + .10], 50, .4); }, { key: 1 });
E_('E38#4', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([.34, 1.52 + p.y, p.z - mix(.86, .78, u)], [0, 1.46 + p.y, p.z], 44, .4); }, { key: 1 });
// 17 Jetzt sitzt sie
E_('HALT-.1', A16s, (t, u) => { cam.hoch = 0; const p = FT(t); cam([.80, p.y + .36, p.z - .62], [0, p.y + .16, p.z + .05], 48, .5 + 3 * Math.exp(-Math.pow((t - D('HALT+.3')) / .12, 2))); }, { key: 1.1 });
E_('E39-.05', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([-.58, 1.50 + p.y, p.z - mix(1.32, 1.22, u)], [-.04, 1.20 + p.y, p.z], 48, .4); }, { key: 1 });
E_('E39#5', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([-.30, 1.56 + p.y, p.z - mix(.86, .78, u)], [-.02, 1.47 + p.y, p.z], 44, .4); }, { key: 1 });
E_('NAHT', A16s, (t, u) => { cam.hoch = 0; const p = TK[3].getWorldPosition(v(0, 0, 0)), r = mix(.17, .14, weich(u)); cam([p.x + .03, p.y + .02, p.z - r], p.toArray(), 40, .15); }, { key: .9, lid: 1 });
E_('E40-.05', A16s, (t, u) => { cam.hoch = 0; const p = toni.k.LeftArm.getWorldPosition(v(0, 0, 0)); cam([p.x + .22, p.y + .14, p.z - .40], [p.x - .01, p.y - .03, p.z - .02], 42, .3); }, { key: .9 });
E_('E40#4', A16s, (t, u) => { cam.hoch = 0; const p = toni.k.RightHand.getWorldPosition(v(0, 0, 0)); cam([p.x - .30, p.y + .06, p.z - .42], [p.x, p.y - .05, p.z], 44, .3); }, { key: .95 });
E_('T26-.1', A16s, (t, u) => { cam.hoch = 40; const p = FT(t); cam([.22, 1.54 + p.y, p.z - mix(.78, .70, u)], [0, 1.49 + p.y, p.z], 42, .4); }, { key: 1 });
E_('KOMMT-.05', A16t, (t, u) => { cam.hoch = 40; const p = FT(t); cam([.62, 1.42 + p.y, p.z - mix(2.10, 1.75, weich(u))], [-.06, 1.46 + p.y, p.z + .5], 50, .4); }, { key: 1 });
E_('KOMMT+2.0', A16t, (t, u) => { cam.hoch = 0; const p = toni.k.RightArm.getWorldPosition(v(0, 0, 0)); cam([p.x - .30, p.y + .16, p.z - .46], [p.x + .02, p.y + .06, p.z + .02], 46, .3); }, { key: 1 });
E_('LEER4', A16t, (t, u) => { cam.hoch = 40; const p = FT(t); { const h = toni.zk; cam([h.x + .12, h.y - .02, h.z - .72], [h.x, h.y - .03, h.z], 38, .3); }; }, { key: .95 });
E_('R14-.05', A16t, (t, u) => { cam.hoch = 40; const p = FT(t); cam([.34, 1.60 + p.y, p.z - mix(1.18, 1.08, u)], [-.02, 1.62 + p.y, p.z + .3], 50, .3); }, { key: 1 });
P('SCHLUEF', LEER.vf, [[.30, O.UNTEN + .52, -9.35], [.26, O.UNTEN + .46, -9.28]], [-.16, O.UNTEN + .05, -8.62], 46, { key: 1.1, hoch: 0 });
P('E41-.05', LEER.vf, [[.42, O.UNTEN + .75, -9.15], [.32, O.UNTEN + .62, -9.35]], [0, O.UNTEN + .30, -11.2], 50, { key: 1, hoch: 0 });
K9('E41#7', { von: [[.42, 1.86, .55], [.56, 1.40, -.72], 66], bis: [[.44, 1.80, .42], [.60, 1.42, -.72], 58] });
// 18 Der Naechste
P('NEUER', A18, [[-1.84, 1.72, .98], [-1.80, 1.71, .92]], [[.02, 1.30, -.62], [.05, 1.31, -.62]], 62, { key: .95 });
N('R15+.6', A18, 'radke', [22, 16], [1.30, 1.22], { y: -.07, h: -.10, hoch: 40 });
P('R15#7', A18, [[-.42, 1.62, .74], [-.36, 1.62, .66]], [.62, 1.46, -.68], 46, { key: 1 });
P('N0-.05', A18, [[-.70, 1.78, .84], [-.72, 1.77, .78]], [-1.12, 1.70, .06], 38, { key: .9 });
E_('BLINZ-.1', A18, (t, u) => { cam.hoch = 0; const p = LOCH(4), d = radke.dir(-.45, .10, 1).normalize(), r = mix(.26, .20, weich(u)); handkittel.visible = false; cam([p.x + d.x * r, p.y + d.y * r, p.z + d.z * r], p.toArray(), 42, .2); }, { key: .95 });
N('R16', A18, 'radke', [12, 6], [1.16, 1.02], { y: -.05, h: -.06, hoch: 40 });
P('UHR512', A19, [[-.62, 1.78, .55], [-.45, 1.72, .30]], [.16, 1.16, -1.9], 54, { key: .8 });
P('UHR512+1.2', LEER.wr, [[.12, 1.72, -.95], [.20, 1.80, -.88]], [.55, 2.60, -.55], 40, { key: 1.3, hoch: 60 });
P('A0-.1', A19, [[-.75, 1.42, -.05], [-.66, 1.40, -.14]], [.10, 1.62, -1.05], 50, { key: .85 });
KA('A0#3', 4, [[-.9, 1.25, .2], [-.85, 1.2, .1]], [.05, -.9, -2.6], 50, { key: 1.3 });
P('A0#8', A19, [[-.15, 1.42, -.42], [.32, 1.02, -1.45]], [[.22, 1.10, -2.0], [.43, .90, -2.0]], [54, 34], { key: .7, weg: ['kittel'] });
K9('WINKEND', { von: [[.48, 1.76, .44], [.68, 1.56, -.70], 63], bis: [[0, 2.18, .80], [0, 1.20, -.75], 92] });

// ------------------------------------------------------------ Licht und Zustand der Orte
S.sort((a, b) => a[0] - b[0]); { const r = schnitte(S.map((s) => s[0])); if (r.length) console.log('ohne Schnitt: ' + r.join(' | ')); }
const SPALT = (t) => { if (t > D('D2') && t < D('RENN')) return 1.75 * Math.min(1, Math.pow((t - D('D2')) / .22, 1.5)); if (t >= D('POCH') && t < D('E27+.6')) { let k = 0; for (const z of [.12, .52, .92]) { const s = t - D('POCH') - z; if (s > 0) k += Math.exp(-s * 11) * sin(s * 46) ; } return .035 + .05 * k; } if (t >= D('E11-.05') && t < D('KLOPF')) return .13; if (t > D('E40e') && t < D('NEUER')) return 0; return 0; };
const TUERZEIT = (t) => 1.45 * Math.max(zw(t, 'EINGANG+1.6', 'EINGANG+1.95') * (1 - zw(t, 'R0+1.6', 'R0+2.4')), t > D('E19') && t < D('TUERZU+.5') ? zw(t, 'LAUF-.1', 'LAUF') * .40 * (1 - Math.pow(cl((t - D('TUERZU+.05')) / .33), 1.6)) : 0);
// Schrank innen: welche Kleider, wer bewegt sich
function schrank(I, t, imRaum) {
  const nacht2 = t < D('E1') || t > D('SCHLUEF+.9'), rad = SIEBEN(t); I.zahl(rad, nacht2); for (let i = 0; i < 8; i++) { const leerB = i === 6 && !rad || i === 7 && !nacht2; const seit = i === 6 ? (t < D('E1') ? t + 1 : t - D('E11') - 1) : 1e3, stark = i === 6 && !rad && (t < D('E1') || t > D('E11') && t < D('E15')) ? .34 * Math.exp(-Math.max(0, seit) / 16) : 0; I.schwing(i, leerB && stark ? stark * sin(seit * 4.3) : .004 * sin(t * .9 + i)); }
  if (rad) I.platz[6].m.atme?.(.5 + .5 * sin(t * 1.9)); const jk = I.platz[7].m; if (nacht2) { const k = t < D('E1') ? wink(t, D('E0+.25'), 2.9, .60) : wink(t, D('A0+.8'), 9, .62); aermelStellen(jk.aermel[1], k, sin((t < D('E1') ? t : t - D('A0')) * 6.0), 122); }
  const r = I.platz[3].m, w = ROT(t); aermelStellen(r.aermel[1], w[0], w[1], 72); { const e = r.aermel[1].ende; r.zettelchen.visible = t < D('SEGEL-.8'); r.zettelchen.position.copy(e[0]).addScaledVector(e[1], .004); r.zettelchen.quaternion.setFromUnitVectors(v(0, -1, 0), e[1]); } void imRaum;
}
const ROT = (t) => { if (t < D('E15-.05') || t > D('GONG')) return t > D('E37') && t < D('E38') ? [1, sin(t * 7)] : [0, 0]; const z = D('E15-.05'), zuck = t < z + .8 ? .10 * Math.max(0, sin((t - z) * 14)) * cl((t - z) * 4) : 0, k = zw(t, z + .55, z + 1.6), f = t > D('WINKT2') ? 11 : 6.4; return [Math.max(zuck, k), sin((t - z) * f)]; };
// Aermel hebt sich nach vorn (Grad gegen die Mantelbreite) und winkt
function aermelStellen(A, k, w, grad) { const s = A.s, L = A.lang || .56, a = A.start || [s * .19, -.06, 0], fw = grad * GR, n = 8, p = [a]; let x = a[0], y = a[1], z = a[2]; if (k < .002) { if (A.unten) return; A.unten = 1; A.biege(A.haengt); return; } A.unten = 0; for (let i = 1; i <= n; i++) { const q = (i - .5) / n, vor = weich((q - .10) * 6), h1 = mix(-1.46, -.30, k), h2 = mix(-1.46, 1.30, k) + w * .42 * k, h = mix(h1, h2, weich((q - .42) * 4.5)), g = fw * k * vor + .06, seitl = w * .30 * k * weich((q - .45) * 3); x += L / n * (s * cos(h) * cos(g) + seitl * .5); y += L / n * sin(h); z += L / n * cos(h) * sin(g); p.push([x, y, z]); } A.biege(p); }
const klappeStell = () => { leg(klappe, toni.brust(-.055, .165, .175), toni.k.Spine2.getWorldQuaternion(new THREE.Quaternion())); klappe.et.material.map = et38; };
const wandS = { wr: (p, w) => { w.hinten.visible = p.z > -2.40; w.vorn.visible = p.z < 1.31; w.links.visible = p.x > -1.90; w.rechts.visible = p.x < 1.90; wr.schrank.visible = p.z < 1.31; }, sk: () => {}, vf: () => {} };
const SCHIRME = (t) => { const s = SCHNEE(t) ? 'c7s' : 'c7', gelb = t > D('UHR512-.1'), lauf = t > D('LAUF') && t < D('HALT') ? 'c3s' : gelb ? 'c3g' : 'c3', L = ['c0', 'c1', 'c2', lauf, 'c4', 'c5', 'c6', s]; L.forEach((n, i) => zeig(i, n)); const n9 = !NEUNAN(t) || !AN(t) ? 'aus' : t > D('NEUER') && t >= D('UHR512') ? (Math.floor(t * 3.2) % 2 ? 'nj1' : 'nj2') : t < D('E2') ? 'n6' : SIEBEN(t) ? (t > D('E10') && t < D('E11') && Math.floor(t * 2) % 5 === 1 ? 'n7s' : 'n7') : t > D('E15+1.2') && t < D('GONG') ? (Math.floor(t * (t > D('WINKT2') ? 5 : 3.2)) % 2 ? 'n6w1' : 'n6w2') : 'n6'; zeig(8, n9); };
function zustand(ort, t, fn) {
  const T = ORT[ort], an_ = AN(t);
  if (ort === 'wr') { SCHIRME(t); schrank(T.innen, t, 1); T.licht(an_); T.w.hemi.intensity = an_ ? 1.05 : .42; T.w.hemi.color.set(an_ ? '#cfc6b2' : '#6f8ad0'); T.w.hemi.groundColor.set(an_ ? '#38342f' : '#141a2c'); T.blau.intensity = an_ ? 1.1 : 3.0; T.warm9.intensity = NEUNAN(t) && an_ ? 1.5 : 0; const sp = SPALT(t); T.auf(fn.auf ?? sp); T.tuer.g.rotation.y = PI / 2 - TUERZEIT(t); T.stuhl.position.set(...STUHL(t)); T.stuhl.rotation.y = STUHLW(t); T.motte.visible = t > D('GEHT') && t < D('NEUER') && !fn.ohneMotte; T.motte.position.set(.24, .014, .88); T.schnee.q.visible = SCHNEE(t); T.schrankL.intensity = fn.schrankL ?? .25; T.schl.visible = t > D('SCHLUESSEL-.1') && t < D('LAUF') || t > D('TUERZU') && t < D('RENN'); T.schl.rotation.x = SCHLD(t); T.lade.visible = true; if (!LOSE.funk.visible) leg(funk, v(...FUNKP), dq(-.10, 0, 0)); }
  if (ort === 'sk') { schrank(T.innen, t); const sch = fn.schatten ? .5 - .5 * Math.exp(-Math.pow((fn.u01 - .5) / .22, 2)) * -1 : 0, a = an_ * (1 - .8 * (fn.schatten ? Math.exp(-Math.pow((fn.u01 - .5) / .24, 2)) : 0)); void sch; T.streif.intensity = 30 * a; T.fuell.intensity = 1.0 * Math.max(.05, a); T.w.hemi.intensity = .80 * Math.max(.06, a); }
  if (ort === 'vf') { const sn = SCHNEE(t) && !fn.nachher; T.schneeB.visible = sn; T.schnee.q.visible = sn; T.lauf(TREPPE(t)); T.kegel.intensity = 0; if (fn.kegel) T.kegel.intensity = 75 * fn.kegel; }
}
const STUHL = (t) => t > D('R10') && t < D('NEUER') ? (t > D('HOCKE-.1') ? [1.28, 0, -1.05] : [0, 0, -1.02 - .06 * (1 - zw(t, 'STUHL', 'STUHLe'))]) : t < D('RUNDE') || t > D('E11-.06') && t < D('NEUER') ? [.10, 0, -1.12] : [0, 0, -1.10], STUHLW = (t) => t > D('E3-.1') && t < D('E11-.06') ? (toni.hd ?? 180) * GR : t > D('R10') && t < D('NEUER') ? PI : PI + .35;
const SCHLD = (t) => -PI * (zw(t, 'SCHLUESSEL+.5', 'SCHLUESSEL+1.2') + zw(t, 'TUERZU+1.1', 'TUERZU+1.7') - zw(t, 'AUFSCH+.4', 'AUFSCH+1.0') - zw(t, 'E19', 'E19+.6'));
const RAUM = { wr: [-1.8, 1.8, -2.2, 1.25], sk: [-.8, .8, -.5, 1], vf: [-3.8, 3.8, -11, 9.2] }, KEY = { wr: 6.5, sk: 0, vf: 6.5 }, FARBE = { wr: '#ffe2b8', sk: '#ffd9a0', vf: '#cfdcff' };
function hauptlicht(ort, t, fn) { const T = ORT[ort], p = kam.position, z = v(cam.ziel), d = p.clone().sub(z).setY(0), ab = d.length(); d.normalize(); const s = v(d.z, 0, -d.x), sd = fn.seite || 1, R_ = [...RAUM[ort]], m = Math.min(1.15, Math.max(.75, ab)), q = z.clone().addScaledVector(d, m).addScaledVector(s, sd * .62); q.y = ort === 'vf' ? z.y + .95 : Math.min(2.42, z.y + .72); R_[0] = Math.min(R_[0], p.x - .3); R_[1] = Math.max(R_[1], p.x + .3); R_[2] = Math.min(R_[2], p.z - .3); R_[3] = Math.max(R_[3], p.z + .3); q.x = Math.min(R_[1], Math.max(R_[0], q.x)); q.z = Math.min(R_[3], Math.max(R_[2], q.z));
  T.key.position.copy(q); T.key.target.position.copy(z); const dk = ort === 'wr' && !AN(t); T.key.color.set(dk ? '#a9bdf0' : FARBE[ort]); T.key.intensity = KEY[ort] * (dk ? .55 : 1) * (fn.key ?? 1); T.extra.intensity = ort === 'sk' ? 0 : 1.1 * (fn.key ?? 1); T.extra.position.copy(z).addScaledVector(d, -.7).addScaledVector(s, -sd * .8); T.extra.position.y = z.y + .4; }

// ------------------------------------------------------------ Bild zeichnen
const UF = { erz: '#ffffff', toni: '#ffd84a', radke: '#8fe3a8', hanne: '#ff8f86', neuer: '#a9c8ff', funk: '#8fe3a8', durchsage: '#ff8f86', ansage: '#ffd84a' }, LK = { film: { name: 'film' }, neun: { name: 'neun', scan: .28, fisch: .22, korn: .07, vig: .85, hell: 1.12, chroma: .0010 }, sw: { name: 'sw', saett: 0, scan: .55, fisch: .45, korn: .12, kontrast: 1.15, hell: 1.35, vig: .9, tint: '#e6eef2' }, nacht: { name: 'nacht', tint: '#cfdcff', kontrast: 1.05 } }; let letzter = '';
function text(z, x, y, gr, farbe, o = {}) { G.font = `800 ${gr}px Mont`; G.textAlign = o.links ? 'left' : 'center'; G.lineJoin = 'round'; G.lineWidth = gr * (o.dick || .24); G.strokeStyle = 'rgba(6,5,8,.96)'; if (o.kontur !== false) G.strokeText(z, x, y); G.fillStyle = farbe; G.fillText(z, x, y); }
const mitteX = {}, FIG = Object.values(SP), leer = () => { FIG.forEach((q) => (q.f.obj.visible = false)); for (const k in LOSE) LOSE[k].visible = false; }, nummer = (t) => { let i = S.length - 1; while (i > 0 && S[i][0] > t + 1e-4) i--; return i; };
// Tonis Jacke: an oder aus, wie eng, wie lang die Aermel
// Haut und Pulli unter dicht anliegender Kleidung weglassen, damit nichts durchscheint; Schuhschaft endet unter dem Hosensaum
const weglassen = (q, art, fort) => q.f.netze.filter((o) => art.test(o.name) && o.geometry.index && o.isSkinnedMesh).map((o) => { const nm = o.skeleton.bones.map((b) => b.name.replace(/^mixamorig:?/, '')), g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, p = g.attributes.position, ix = g.index, A = []; const weg_ = Array.from({ length: p.count }, (_, i) => { let l = 0, r = 0; for (let k = 0; k < 4; k++) { const n = nm[si.getComponent(i, k)], w = sw.getComponent(i, k); if (/^(Left|Right)(Arm|ForeArm)$/.test(n)) l += w; else if (/^(Spine\d?|Hips|(Left|Right)(Shoulder|UpLeg|Leg))$/.test(n)) r += w; } return fort(o.name, p.getY(i), l, r); }); for (let i = 0; i < ix.count; i += 3) { const x = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (!x.some((n) => weg_[n])) A.push(...x); } return { o, voll: ix, kurz: new THREE.BufferAttribute(new Uint32Array(A), 1) }; });
const PULLI = weglassen(toni, /^(kleidung[03567]|koerper)$/, (n, y, l, r) => (n === 'koerper' ? l > .72 || (r > .6 && y < 1.36) : n === 'kleidung3' ? y < 1.345 : n === 'kleidung0' ? y > .905 : true));
for (const q of [toni, neuer, kittel]) weglassen(q, /^kleidung1$/, (n, y) => y > (q === toni ? .128 : .118)).forEach((x) => x.o.geometry.setIndex(x.kurz));
for (const q of [neuer, kittel]) weglassen(q, /^koerper$/, (n, y, l, r) => l > .72 || (r > .7 && y < 1.55)).forEach((x) => x.o.geometry.setIndex(x.kurz));
weglassen(kittel, /^kleidung[2567]$/, (n, y, l, r) => (n === 'kleidung2' ? y < 1.575 : /[57]/.test(n))).forEach((x) => x.o.geometry.setIndex(x.kurz));
const jackeNetze = toni.f.netze.filter((o) => /^(jacke|kragen)/.test(o.name)), jackeStand = (t, fn) => { const an_ = !(fn.akt === A1), [ku, en] = JACKE(t); for (const p of PULLI) p.o.geometry.setIndex(an_ ? p.kurz : p.voll); for (const o of jackeNetze) { o.visible = an_; const d = o.morphTargetDictionary; if (d) { if (d.eng !== undefined) o.morphTargetInfluences[d.eng] = en; if (d.kurz !== undefined) o.morphTargetInfluences[d.kurz] = ku; } } LID[3].zu(t > D('NAHT-.1') && t < D('E40') ? sin(PI * cl((t - D('NAHT+.2')) / .55)) : 0); for (const g of TK) { g.visible = an_; g.eng(Math.min(1, en)); } zit.visible = an_; zit.eng(Math.min(1, en) * (an_ ? 1 : 0)); };
const radkeStand = (t) => { RK.forEach((g, i) => { const b = t > D('KNOEPFE-.1') && t < D('E34') ? cl(Math.pow(Math.max(0, sin((t - D('KNOEPFE')) * 3.4 - i * .55 + .3)), 14) * 1.2) : i === 4 ? (t < D('NEUER') ? (t >= D('AUGENZU+.28') && t < D('AUGENZU+.28') + 4 / 24 ? 1 : 0) : Math.max(0, sin(PI * cl((t - D('BLINZ+.12')) / .62)))) : 0; g.a.zu(b); g.a.weit?.(t > D('KNOEPFE-.1') && t < D('E34') ? .5 + .5 * sin((t - D('KNOEPFE')) * 4.2 + i) : .5); }); if (LID[3]) 0; };
const spiel = (fn, t) => { WUNSCH.arm = fn.arm || null; const s = ORT[fn.ort].w.s; for (const k in LOSE) s.add(LOSE[k]); for (const n of fn.akt.wer) { s.add(SP[n].f.obj); SP[n].f.obj.visible = true; } if (fn.akt.wer.includes('toni')) jackeStand(t, fn); if (fn.akt.wer.includes('radke')) radkeStand(t); if (fn.klappe) klappeStell(); fn.akt(t); if (fn.akt.wer.includes('toni')) jackeStand(t, fn); if (fn.klappe) klappeStell(); if (window.nach) window.nach(fn, t); for (const n of fn.weg || []) { if (SP[n]) SP[n].f.obj.visible = false; if (n === 'toni') funk.visible = lampe.visible = false; } };
window.drueber = (fn, t) => { if (!fn.zettel || fn.zettel[1] > 10 || fn.zettel[1] - fn.zettel[0] > 6) return; const pr = (y) => { const p = v(ZETT[0], ZETT[1], ZETT[2] + (y / O.ZH - .5) * O.ZT).project(kam); return (.5 - p.y * .5) * H; }, [i0, i1] = fn.zettel, L = O.ZEILEN, a = pr(L[i0][2] - L[i0][3] * .82), b = pr(L[Math.min(i1, 10)][2] + L[i0][3] * .34), k = .46 * cl((t - S[nummer(t)][0]) / .18); for (const [y0, y1, f] of [[0, a, 1], [b, H, 0]]) { const v0 = G.createLinearGradient(0, f ? a - 26 : b, 0, f ? a : b + 26); v0.addColorStop(0, f ? `rgba(14,10,12,${k})` : 'rgba(14,10,12,0)'); v0.addColorStop(1, f ? 'rgba(14,10,12,0)' : `rgba(14,10,12,${k})`); G.fillStyle = v0; G.fillRect(0, y0, W, y1 - y0); } };
window.spieler = { ...SP, a: toni }; window.wr = wr; window.D = D;
const rahmenCam = (fn, t) => { const nr = fn.cam === 9 ? 9 : fn.cam; G.save(); G.strokeStyle = 'rgba(235,240,235,.55)'; G.lineWidth = 5; for (const [x, y, a, b] of [[60, 380, 1, 1], [1020, 380, -1, 1], [60, 1250, 1, -1], [1020, 1250, -1, -1]]) { G.beginPath(); G.moveTo(x + a * 70, y); G.lineTo(x, y); G.lineTo(x, y + b * 70); G.stroke(); } G.restore(); text('CAM ' + nr, 1015 - 90, 200, 52, nr === 9 ? '#ffb06a' : '#e6ece8', { dick: .2 }); if (Math.floor(t * 1.6) % 2) { G.fillStyle = '#e03a30'; G.beginPath(); G.arc(800, 183, 13, 0, 7); G.fill(); } };
const uhr = (t0) => { let z = UHR[0][1]; for (const [a, b] of UHR) if (t0 >= zt(a) - 1e-4) z = b; const vor = t0 >= D('EINGANG') && t0 < D('R0+1.4') ? 'EINE NACHT VORHER' : t0 >= D('NEUER') && t0 < D('NEUER+2.6') ? 'AM SELBEN ABEND' : ''; text(z, 62, 200, 76, '#f4f1e6', { links: 1, dick: .2 }); if (vor) text(vor, 62, 268, 40, '#ffd84a', { links: 1, dick: .22 }); };
window.bildAt = (nr) => {
  const t0 = nr / plan.fps, i = nummer(t0), [a0, fn] = S[i], b0 = S[i + 1]?.[0] ?? plan.dauer; G.fillStyle = '#000'; G.fillRect(0, 0, W, H); const ende = t0 >= D('WINKENDe');
  if (!ende) { const ver = fn.zeit ? zt(fn.zeit) - a0 : 0, t = t0 + ver; cam.t = t; cam.hoch = 95; cam.rand = RAND[fn.name] || 0; leer(); fn.u01 = cl((t0 - a0) / (b0 - a0));
    if (!fn.akt.nix && !mitteX[i]) { const m = (a0 + b0) / 2 + ver; spiel(fn, m); mitteX[i] = Object.fromEntries(fn.akt.wer.map((n) => [n, { k: SP[n].kopfW.clone(), h: SP[n].hd }])); leer(); }
    const T = ORT[fn.ort], w = T.w, u = fn.u01; if (fn.ort === 'vf') { vf.kegel.intensity = 0; } const augen = fn.renn ? 5 : 1; for (let ai = 0; ai < augen; ai++) { const t = t0 + ver + ai / augen * .36 / plan.fps; cam.t = t; if (ai) leer(); zustand(fn.ort, t, fn); spiel(fn, t); if (fn.ort === 'wr') { T.stuhl.position.set(...STUHL(t)); T.stuhl.rotation.y = STUHLW(t); if (!funk.visible && !(fn.weg || []).includes('funk')) leg(funk, v(...FUNKP), dq(-.10, 0, 0)); if (fn.akt.nix && !fn.ohneZ && t > D('E5') && t < D('RENN')) zettelTisch(t > D('HOCKE+1.9')); } fn.fn(t, u, t0 - a0, mitteX[i]); if (fn.kegel) { vf.kegel.position.copy(kam.position).add(v(.10, .30, 0)); vf.kegel.target.position.set(...cam.ziel); } hauptlicht(fn.ort, t, fn); SCHATTEN.value = fn.boden ?? .17; HAUT.value = fn.ort === 'vf' ? Math.max(.62, SCHATTEN.value) : SCHATTEN.value; if (fn.ort === 'wr') wandS.wr(kam.position, T.waende); w.zeit(t); T.schnee?.zeit(t); w.s.traverse((o) => { if (o.isSprite) { o.userData.an ??= 1; } });
    const lk = fn.cam === 9 ? 'neun' : fn.cam ? 'sw' : fn.ort === 'wr' && !AN(t) ? 'nacht' : 'film'; if (lk !== letzter) { ma.look(LK[lk]); letzter = lk; } if (window.ohneBild) return kam; ma.zeichne(w.s, kam, t); G.globalAlpha = 1 / (ai + 1); G.drawImage(ma.r.domElement, 0, 0, W, H); G.globalAlpha = 1; } if (T.waende) for (const g of Object.values(T.waende)) g.visible = true; if (fn.ort === 'wr') wr.schrank.visible = true;
    if (fn.cam) rahmenCam(fn, t0); if (fn.rueck) { G.fillStyle = 'rgba(225,232,240,.14)'; G.fillRect(0, 0, W, H); } if (window.drueber) window.drueber(fn, t0, u); if (!fn.zettel && !(t0 > D('H5') - .2 && t0 < D('E32')) && !(t0 > D('RISS') && t0 < D('T7'))) uhr(fn.zeit && fn.rueck ? t : t0); }
  else { const s = t0 - D('WINKENDe'); G.globalAlpha = cl((s - .15) / .35); text('Wem hast du heute', W / 2, 900, 84, '#f3ead8', { kontur: false }); text('deine Größe gesagt?', W / 2, 1010, 84, '#ffd84a', { kontur: false }); G.globalAlpha = 1; }
  { const t = t0, c = plan.unter.find((u) => t >= u.a - .03 && t < u.b); if (c && !ende) { const q = cl((t - c.a + .03) / .1), k = mix(.86, 1, weich(q)); let gr_ = 74; G.font = `800 ${gr_}px Mont`; const wd = G.measureText(c.t).width; let z = [c.t]; if (wd > 900) { const w = c.t.split(' '), m = Math.ceil(w.length / 2); z = [w.slice(0, m).join(' '), w.slice(m).join(' ')].filter(Boolean); const mx = Math.max(...z.map((s) => G.measureText(s).width)); if (mx > 940) gr_ *= 940 / mx; } z.forEach((s, j) => text(s, W / 2, 1440 + (j - (z.length - 1) / 2) * 88, gr_ * k, UF[c.wer] || '#fff')); } }
};
// Einzelbild fuer die Bildschirme: Mitte des Bildes im Format 4:3 (film/schirme-nachtwache.js)
const SB = { c0: ['vf', [0, 2.55, 9.3], [0, .7, 2.5], 52], c1: ['vf', [-2.2, 2.55, .75], [.1, .9, 5.2], 60], c2: ['vf', [3.4, 2.5, 8.8], [.6, .8, 3.0], 56], c3: ['vf', [1.9, 1.95, 1.55], [-.15, -.85, -2.2], 58], c4: ['vf', [3.6, .2, -4.6], [-2.2, -2.5, -9.6], 56], c5: ['vf', [2.4, 2.55, 9.2], [-.8, .9, 4.4], 58], c6: ['vf', [-2.4, .3, -9.8], [.2, -1.5, -2.5], 54], c7: ['vf', [1.7, -.7, -6.4], [0, -2.4, -11.8], 48], n: ['sk', [0, 2.18, .62], [0, 1.24, -.75], 62] };
window.schirmBild = (n) => { const art = n[0] === 'n' ? 'n' : n.slice(0, 2), [o, p, z, f] = SB[art], T = ORT[o], t = { n7: 'E4', n7s: 'E4', n6: 'E13', n6w1: 'WINKT2+.12', n6w2: 'WINKT2+.40', nj1: 'WINKEND+.4', nj2: 'WINKEND+.95', c3s: 'ABSTEIG-1', c3g: 'UHR512+.5', c7s: 'E13' }[n] || 'E3', tt = D(t); leer(); cam.t = 0; cam.rand = 0; const fn = { akt: LEER[o], u01: n === 'n7s' ? .5 : 0, schatten: n === 'n7s' }; zustand(o, tt, fn); if (window.nach) window.nach({ ort: o, akt: fn.akt }, tt); T.schnee?.zeit(tt); cam.hoch = 0; cam(p, z, 2 * Math.atan(Math.tan(f / 2 * GR) * 1920 / 810) / GR, 0); if (o === 'vf') { hauptlicht(o, tt, { key: 1.1 }); } T.w.zeit(tt); ma.look(o === 'sk' ? { name: 'nb', hell: 1.15, saett: 1.15, linie: 2.6, vig: .5 } : { name: 'sb', saett: 0, hell: 1.7, kontrast: 1.1, vig: .4, linie: 2.6, tint: '#e2ebf0' }); letzter = ''; ma.zeichne(T.w.s, kam, 0); const c = document.createElement('canvas'); c.width = 720; c.height = 540; const g = c.getContext('2d'); g.drawImage(ma.r.domElement, 0, 555, 1080, 810, 0, 0, 720, 540); return c.toDataURL('image/jpeg', .9).slice(23); };
window.probe = (nr) => { const t = nr / plan.fps, i = nummer(t), fn = S[i][1]; if (!fn || fn.akt.nix || t >= D('WINKENDe')) return [i]; const tt = fn.zeit ? zt(fn.zeit) + t - S[i][0] : t; cam.t = tt; leer(); spiel(fn, tt); return [i, Object.entries(SP).filter(([, q]) => q.f.obj.visible), null, null]; };
window.HA = HA; window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23);
window.schnitte = S.map((s) => s[0]); window.greif = null; window.szenen = S.map((s) => [s[0], s[1].ort, s[1].name]); window.wer = S.map((s) => [s[1].akt.wer || [], !!s[1].zettel, !!RAND[s[1].name]]); window.bereit = true;
