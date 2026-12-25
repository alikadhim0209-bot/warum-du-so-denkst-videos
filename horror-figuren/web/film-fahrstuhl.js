// "Drei Personen" – Aufzug steckt fest, die Notrufzentrale zaehlt drei Personen. Alle Zeiten kommen aus plan.json.
// Blickrichtungen: Tueren bei z=+.75, Spiegel bei z=-.75, Tableau an der Wand x=+.80. Ben steht rechts (x+), Wolff links (x-).
import * as M from '/maschine.js'; import { SpiegelMaschine } from '/spiegel-maschine.js'; import { Spieler, SICHT, woerter, umStab, v, ns, cl, zug } from '/bewegung.js'; import { kabine, leitstelle, tasche, schirm, metallLicht, TAB, SP } from '/ort-fahrstuhl.js';
const { THREE } = M, W = 1080, H = 1920, PI = Math.PI, sin = Math.sin, cos = Math.cos, V3 = THREE.Vector3;
const weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, zw = (t, a, b) => weich((t - a) / (b - a)), V = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
await document.fonts.load('800 60px Mont'); const plan = await (await fetch('/plan.json')).json(), Zl = plan.zeilen, WER = { B: 'ben', W: 'wolff', N: 'notruf' }; const wer = (k) => WER[k[0]] && /^[BWN]\d/.test(k) ? WER[k[0]] : null;
const D = (k, d = 0) => Zl[k].a + d, B = (k, d = 0) => Zl[k].b + d, w0 = (k, i, d = 0) => Zl[k].w[i].a + d;
const ma = new SpiegelMaschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }), kam = new THREE.PerspectiveCamera(36, W / H, .04, 40), kSp = new THREE.PerspectiveCamera(36, W / H, .04, 40), G = document.getElementById('o').getContext('2d');

// ------------------------------------------------------------ Figuren
const scheitelZu = (f) => { for (const o of f.netze) { if (!o.name.startsWith('haare')) continue; const g = o.geometry, P = g.attributes.position, I = g.index ? [...g.index.array] : [...Array(P.count).keys()], K = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 2e4)).join(), E = new Map(); let mx = -9; for (let i = 0; i < P.count; i++) mx = Math.max(mx, P.getY(i)); for (let i = 0; i < I.length; i += 3) for (let q = 0; q < 3; q++) { const a = I[i + q], b = I[i + (q + 1) % 3], r = K(b) + '|' + K(a); if (E.has(r)) E.delete(r); else E.set(K(a) + '|' + K(b), [a, b]); }
  const R = [...E.values()].filter(([a, b]) => P.getY(a) > mx - .02 && P.getY(b) > mx - .02 && K(a) !== K(b)); if (R.length < 3) continue; const n = P.count, G2 = new THREE.BufferGeometry(); for (const [k, at] of Object.entries(g.attributes)) { const w = at.itemSize, arr = new at.array.constructor((n + 1) * w); for (let i = 0; i < n; i++) for (let q = 0; q < w; q++) arr[i * w + q] = at.array[at.isInterleavedBufferAttribute ? i * at.data.stride + at.offset + q : i * w + q]; for (let q = 0; q < w; q++) { const m = /skin|color|uv/.test(k) ? arr[R[0][0] * w + q] : R.reduce((s, [a]) => s + arr[a * w + q], 0) / R.length; arr[n * w + q] = m + (k === 'position' && q === 1 ? .001 : 0); } G2.setAttribute(k, new THREE.BufferAttribute(arr, w, at.normalized)); } G2.setIndex([...I, ...R.flatMap(([a, b]) => [b, a, n])]); o.geometry = G2; } };
const lad = async (n, nm, zu) => { const f = await M.ladeFigur('/modelle/' + n + '.glb'); f.nm = nm; f.obj.visible = false; if (zu) scheitelZu(f); return f; };
const [fB, fW, fD] = await Promise.all([lad('fa-ben', 'ben'), lad('fa-wolff', 'wolff', 1), lad('fa-dritter', 'dritter')]), FIG = [fB, fW, fD];
const rede = (w) => woerter({ zeilen: Object.fromEntries(Object.entries(Zl).filter(([k]) => wer(k) === w).map(([k, z]) => [k, { ...z, wer: w }])) }, w);
const b = new Spieler(fB, { tempo: .85, atem: .30, blinzeln: 3.1, kopf: .62, unruhe: .9, nick: .9 }, rede('ben')), w = new Spieler(fW, { tempo: 1.0, atem: .26, blinzeln: 4.2, kopf: .66, unruhe: .7, nick: .8 }, rede('wolff')), d = new Spieler(fD, { tempo: 1.6, atem: .10, blinzeln: 1e6, kopf: .6, unruhe: .25, breit: .10 }, []);
const kab = kabine(ma), zen = leitstelle(), ta = tasche(), sc = schirm(); kab.s.add(fB.obj, fW.obj, fD.obj, ta, sc); const REQ = [ta, sc];

// ------------------------------------------------------------ Spiel
const NOT = v(TAB.not), SPR = v(.79, 1.655, TAB.z), ANZ = v(.79, 1.78, TAB.z), zuB = () => b.kopfW, zuW = () => w.kopfW, vorB = v(.35, 1.62, 3), vorW = v(-.3, 1.50, 3);
const REV = D('DREH'), DUN = D('DUNKEL'), END = D('ENDE');
const ortK = (K) => (t) => { let x = K[0][1]; for (let i = 1; i < K.length; i++) { const u = (t - K[i][0]) / (K[i][2] || .9); if (u <= 0) break; x = V(x, K[i][1], u >= 1 ? 1 : zug(u, 0)); } return x; };
const ortB = ortK([[0, [.30, .02, 12]], [D('DRUCK', -.25), [.30, .06, 62], .7], [B('B1', .1), [.31, .04, 28], .9], [D('STUTZ', -.1), [.31, .04, -14], .8], [D('B2', -.1), [.31, .04, 30], .7], [D('W1', .5), [.32, .03, -38], .8], [D('B4', -.4), [.33, .03, -52], .7], [D('STARR', -.1), [.42, .03, -46], .7], [D('N3', .3), [.42, .03, 14], .9], [D('DREH', .35), [.30, .10, 180], 2.1]]);
const ortW = ortK([[0, [-.30, .02, -4]], [D('W0', -.2), [-.30, .02, 38], .8], [D('STUTZ', -.1), [-.30, .02, 48], .8], [D('B2', .1), [-.30, .02, 34], .8], [D('W1', -.3), [-.30, .02, 46], .8], [D('B4', .2), [-.31, .02, 40], .8], [D('STARR', -.05), [-.42, .02, 46], .7], [D('N3', .4), [-.42, .02, 10], .9], [D('DREH', .55), [-.30, .10, -180], 2.2]]);
// Hand mit ausgestrecktem Zeigefinger genau auf einen Punkt
const spitze = (q, s) => { const H_ = q.hand[s], h = q.w0[s + 'Hand'], a = q.w0[s + 'HandIndex3'].clone().sub(q.w0[s + 'HandIndex2']), p = q.w0[s + 'HandIndex3'].clone().addScaledVector(a, .95).sub(h); return [p.dot(H_.F), p.dot(H_.D)]; };
const tippAn = (ziel, F, N) => (t, s, q) => { const [f, dd] = ((q._sp ||= {})[s] ||= spitze(q, s)), f0 = v(F).normalize(), n0 = v(N); n0.addScaledVector(f0, -n0.dot(f0)).normalize(); const H_ = q.hand[s], hd = new V3().crossVectors(H_.F, H_.N).dot(H_.D) > 0 ? 1 : -1, d0 = new V3().crossVectors(f0, n0).multiplyScalar(hd), z = typeof ziel === 'function' ? ziel(t) : v(ziel); return { p: z.addScaledVector(f0, -f).addScaledVector(d0, -dd), F: f0, N: n0, pol: q.rd(s === 'Left' ? .7 : -.7, -1, -.2), fi: 'zeigen', fw: 1, fest: true }; };
// Kuppe des Zeigefingers aus der Haut messen und den Griffpunkt so lange nachstellen, bis sie den Punkt trifft
const kuppe = (q, s, F) => { const L = q.handhaut(s).filter((h) => h[2] === 'Index' && h[3] === 3).map((h) => q.hautpunkt(h)); const m = Math.max(...L.map((p) => p.dot(F))); const o = new V3(); let n = 0; for (const p of L) if (p.dot(F) > m - .004) { o.add(p); n++; } o.divideScalar(n); return o.addScaledVector(F, m - o.dot(F)); };
const DR = D('DRUCK', .62), LOS = D('DRUCK', 1.45), knopf = (t) => .0045 * (zw(t, DR, DR + .10) - zw(t, LOS, LOS + .12));
const KOR = v(0, 0, 0), amKnopf = tippAn((t) => v(KOR).add(v(NOT.x - .001 - .05 * (1 - zw(t, DR - .18, DR)) - .05 * zw(t, LOS, LOS + .2) + knopf(t), NOT.y, NOT.z)), [1, .10, .10], [0, -1, .15]);
// Tasche am haengenden rechten Arm; zum Herausziehen hebt sie die Tasche vor den Bauch
const HEB = D('W3', -.35), ZIE = D('SCHIRM', .05), WEG = D('W4', 1.2);
const armUnten = (t, s, q) => { const a = q.k[s + 'Arm'].getWorldPosition(new V3()), L = q.hand[s].A + q.hand[s].U; return umStab(a.add(q.rd(-.055, -(L * .965 + .06), .035)), q.rd(0, 0, 1), q.rd(1, 0, 0), q.rd(-.4, -.3, -1))(t, s, q); };
const armHoch = (t, s, q) => umStab(q.vorn(-.03, -.135, .30), q.rd(1, 0, .05), q.rd(0, .1, -1), q.rd(-1, -.5, -.1))(t, s, q);
const zugH = (t) => .30 * (zug((t - ZIE) / .95, .02) - zug((t - WEG) / .9, 0)), GR = v(.034, -.135, .012);   // Griffmitte des Schirms in der Tasche
const amSchirm = (t, s, q) => { const o = q.vorn(-.03, -.135, .30).add(q.rd(GR.x, GR.y + zugH(t), GR.z)); return umStab(o, [0, 1, 0], q.rd(-.25, 0, -1), q.rd(1, -.7, .1))(t, s, q); };
const EB = [[0, 'genervt', .5], [D('RUCK', 1.0), 'schreck', .55, .15], [D('RUCK', 2.0), 'genervt', .8], [D('B1', -.1), 'ruhig', .8], [w0('N1', 3, .1), 'verwirrt', .8], [D('B2', -.1), 'genervt', .7], [w0('N2', 3), 'verwirrt', .6], [D('W2', .8), 'nervoes', .7], [D('B4', -.1), 'misstrauen', .9], [w0('W4', 2), 'verwirrt', .7], [D('B5', -.1), 'angst', .5], [D('STARR'), 'misstrauen', .9], [D('N4', .8), 'nervoes', .8], [D('B6', -.1), 'angst', .5], [D('DREH', 1.7), 'angst', .7], [D('B8', -.35), 'schreck', .75, .3], [D('B9', -.1), 'angst', .95], [D('HAND', .8), 'panik', .7]];
const EW = [[0, 'ruhig'], [D('RUCK', 1.0), 'schreck', .5, .15], [D('RUCK', 2.0), 'genervt', .6], [D('N0'), 'ruhig'], [w0('N1', 3, .15), 'verwirrt', .7], [D('W1', -.1), 'misstrauen', .5], [D('W2', -.1), 'nervoes', .7], [D('W2', 1.4), 'angst', .5], [D('W3', -.1), 'genervt', .5], [w0('W4', 2, -.1), 'misstrauen', .8], [D('STARR'), 'angst', .6], [D('N4', .8), 'nervoes', .7], [D('DREH', 1.7), 'angst', .7], [D('W5', -.1), 'angst', .7], [D('W6', -.3), 'schreck', .7, .3], [D('W7', -.1), 'angst', 1], [D('HAND', .8), 'panik', .8]];
const SPI = v(0, 1.55, -2.0), selbstB = v(.30, 1.60, -1.65), selbstW = v(-.30, 1.52, -1.65), manS = v(0, 1.80, -2.0);
const BB = [[0, vorB], [D('RUCK', 1.05), v(.1, 2.3, .4)], [D('RUCK', 2.3), ANZ], [w0('B0', 2), zuW], [D('W0', .5), NOT], [D('N0', -.2), SPR], [w0('N1', 3, .2), ANZ], [D('STUTZ', .3), zuW], [D('B2', -.1), SPR], [w0('N2', 3), ANZ], [D('W1', .3), zuW], [D('B4', .35), () => ta.position.clone().add(v(0, -.3, 0))], [D('W4', .2), zuW], [D('N3', .1), SPR], [D('B6', .2), zuW], [D('N5'), SPR], [D('DREH', .5), v(.9, 1.6, -.4)], [D('DREH', 1.5), selbstB], [D('B8', -.4), manS], [D('B9', .1), v(-.30, 1.52, -1.65)], [B('B9', .5), zuW], [B('B9', 1.8), v(-.30, 1.52, -1.65)], [D('W5'), manS], [D('HAND', .4), v(-.2, 1.5, -1.8)]];
const BW = [[0, vorW], [D('RUCK', 1.05), v(-.1, 2.3, .4)], [D('RUCK', 2.4), ANZ], [D('W0', -.1), zuB], [w0('W0', 3), NOT], [D('N0'), SPR], [D('STUTZ', .1), zuB], [D('N2'), SPR], [D('W1', -.1), zuB], [D('W2', .9), v(-.1, 1.35, .9)], [D('W2', 2.2), zuB], [HEB, () => ta.position.clone().add(v(0, -.2, 0))], [D('SCHIRM', .7), zuB], [D('N3', .1), SPR], [D('N5'), SPR], [D('DREH', .6), v(-.9, 1.5, -.4)], [D('DREH', 1.7), selbstW], [D('B8', .3), zuB], [B('B9', .3), v(-.30, 1.52, -1.65)], [D('W6', -.4), manS], [D('W7', .1), selbstB], [B('W7', .5), selbstW]];
const winkt = (t, s, q) => ({ p: q.kopfP(.17 + .035 * sin(t * 9.5), -.10, .30), F: q.rd(.10 + .30 * sin(t * 9.5 - .5), 1, .05), N: q.rd(0, .05, 1), pol: q.rd(.7, -1, -.2), fi: 'gespreizt' });
const winkW = D('LEER', .75), winkE = D('LEER', 2.35);
function spiel(t) {
  if (t >= END) return schluss(t); if (!spiel.eicht && !spiel.fertig) { spiel.eicht = 1; const t0 = DR + .3, F = v(1, .10, .10).normalize(); for (let i = 0; i < 5; i++) { spiel(t0); const e = v(NOT.x + .0035, NOT.y, NOT.z).sub(kuppe(b, 'Right', F)); KOR.add(e); if (e.length() < .0004) break; } spiel.eicht = 0; spiel.fertig = 1; }
  const z = t > D('RUCK', 1.0) && t < D('RUCK', 1.9) ? 1.6 : t > REV + 3 ? 1.1 : t > D('N3') ? .4 : 0, rk = Math.exp(-Math.max(0, t - D('RUCK', 1.0)) * 5) * (t > D('RUCK', 1.0) ? 1 : 0), rum = [[0, [0, 0, 0, 0, 0, 0]], [D('RUCK', 1.0), [7, 3, 5, .012, -.035, 0], .16], [D('RUCK', 1.35), [-2, -2, -2, 0, 0, 0], .4], [D('RUCK', 2.0), [0, 0, 0, 0, 0, 0], .5], [D('B4', -.1), [5, 0, 0, 0, 0, 0], .5], [D('STARR'), [-6, 0, 0, 0, 0, 0], .5], [D('N3', .2), [0, 0, 0, 0, 0, 0], .7], [D('B7'), [4, 0, 0, 0, 0, -.02], .8], [D('HAND', .9), [-3, 0, 0, 0, -.01, 0], .4]];
  for (let i = 0; i < 2; i++) { b.koerper(t, { ort: ortB(t), emo: EB, blick: BB, rumpf: rum, zittern: z, stand: [.02, -.04] }); w.koerper(t, { ort: ortW(t), emo: EW, blick: BW, rumpf: rum.map(([a, r, q]) => [a, r.map((x, j) => (j === 1 || j === 2 ? -x : x)), q]), zittern: z, stand: [-.03, .02] }); }
  b.gegen = [w]; w.gegen = [b]; kab.s.updateMatrixWorld(true);
  b.arme(t, [[0, 'haengen'], [D('HAND', .7), 'haengen']], [[0, 'haengen'], [D('RUCK', 1.05), 'ruhig', .5], [D('RUCK', 2.1), 'haengen'], [w0('B0', 0, -.1), 'offen'], [B('B0', .2), 'haengen'], [D('DRUCK', .05), amKnopf, .55], [LOS + .3, 'haengen'], [D('B2', .1), ['zeigen', { x: .16, y: .06, z: .42 }]], [B('B2', .2), 'haengen'], [D('W2', .4), 'haengen'], [D('B4', .3), ['zeigen', { x: .12, y: -.10, z: .42 }]], [B('B4', .35), 'haengen'], [D('B5', -.1), 'abwehr'], [D('STARR', .9), 'haengen'], [D('B8', -.1), 'brust']]);
  w.arme(t, [[0, 'haengen'], [D('W0', .15), ['zeigen', { x: .10, y: .04, z: .44 }]], [B('W0', .25), 'haengen'], [D('W1', -.1), 'brust'], [D('W1', 1.3), 'offen'], [D('B3'), 'haengen'], [D('W2', .3), 'zahl'], [B('W2', .5), 'haengen'], [ZIE - .75, amSchirm, .7], [WEG + .95, 'haengen', .7], [D('B8', .8), 'brust'], [winkW - .5, winkt, .55], [winkE, 'brust', .7], [D('W6'), 'mund', .7]], [[0, armUnten], [HEB, armHoch, .8], [WEG + 1.0, armUnten, .9]]);
  // Tasche und Schirm haengen an den Haenden
  const h = w.inHand('Right', .085, .030), T1 = zug((t - HEB) / .8, 0) - zug((t - WEG - 1.0) / .9, 0), x = h.D.clone().setY(0).normalize(), vo = w.rd(0, 0, 1), vr = w.rd(1, 0, .05).normalize(), ri = vo.clone().lerp(vr, cl(T1)).normalize(); if (x.dot(ri) < 0) x.negate(); x.lerp(ri, .6).normalize(); const y = v(0, 1, 0), zz = new V3().crossVectors(x, y).normalize(), pend = .05 * sin(t * 2.1) * Math.exp(-Math.abs(cl(T1) - .5) * 0) * .5 + .12 * sin((t - D('RUCK', 1)) * 7) * rk; ta.visible = t < DUN + .1; ta.position.copy(h.p); ta.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, zz)).multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 0, 1), pend * .5)); ta.updateMatrixWorld(true);
  sc.visible = ta.visible; const hs = t > ZIE - .05 && t < WEG + .95 ? w.inHand('Left', .085, .030) : null, ein = v(GR).applyMatrix4(ta.matrixWorld); sc.position.copy(ein); sc.quaternion.copy(ta.quaternion); if (hs) { const k = zw(t, ZIE - .05, ZIE + .06) * (1 - zw(t, WEG + .85, WEG + .95)); sc.position.lerp(hs.p, k); }
  // Der Dritte: nur im Spiegel. Steht hinter den beiden, Kopf neigt sich langsam, Finger tasten
  const na = zug((t - D('HAND', -.1)) / 1.5, 0), od = [mix(0, -.17, na), mix(.50, .42, na), 180]; for (let i = 0; i < 2; i++) d.koerper(t, { ort: od, emo: [[0, 'ruhig', 0]], blick: [[0, v(0, 1.7, -2)]], neig: [[0, 0], [D('MANN', .15), 13, 1.1], [D('LEER', 1.0), -9, 1.4], [D('W6', .2), 15, .9], [D('HAND'), -16, 1.2]], rumpf: [[0, [6, 0, 0, 0, 0, 0]], [D('HAND', .1), [13, 0, 0, 0, 0, 0], 1.4]], starr: () => true }); d.gegen = [];
  d.arme(t, [[0, 'haengen'], [D('HAND', .15), aufSchulter, 1.35]], [[0, 'haengen']]);
}
// lange Hand legt sich von hinten auf Wolffs Schulter
const aufSchulter = (t, s, q) => { const a = w.k.LeftArm.getWorldPosition(new V3()), n = w.k.Neck.getWorldPosition(new V3()), m = a.lerp(n, .42); m.y += SULT.y; return { p: m.clone().add(w.rd(SULT.x, SULT.p, -.105)), F: w.rd(0, -.10, 1), N: v(0, -1, 0).add(w.rd(0, 0, -.12)), pol: v(0, -.6, 1), fi: { f: [[14, 34, 22], [16, 36, 24], [18, 36, 24], [20, 34, 22]], d: [-6, 12, 0], s: 6 }, fw: 1 }; }, SULT = { x: 0, y: .07, p: 0 };
// Schluss: er steht allein da, die beiden sind im Spiegel und schlagen gegen das Glas
function schluss(t) { const u = t - END, aus = (q, x, s, ph, sg) => { const sl = (i) => { const z = ((u * 1.55 + ph + i * .5) % 1 + 1) % 1; return z < .22 ? 1 - z / .22 : z < .5 ? 0 : (z - .5) / .5; }, hd = (i) => (tt, sd, p) => { const sgn = sd === 'Left' ? 1 : -1, k = weich(sl(i)), hoch = s.y; return { p: v(x - sgn * .155, hoch - .085 + .02 * k, -.75 + .020 + .13 * k), F: v(0, 1, -.06 - .35 * k), N: v(0, .02, -1), pol: v(-sgn * .9, -1, .3), fi: { f: [[2, 4, 3], [2, 4, 3], [2, 4, 3], [2, 5, 4]], d: [-14, 4], s: 8 }, fw: 1 }; }; for (let i = 0; i < 2; i++) q.koerper(t, { ort: [x, s.z, 180], emo: [[0, 'panik', 1], [END + 1.3, 'schrei', .9, .3], [END + 2.6, 'flehen', 1], [END + 3.9, 'schrei', .8, .3]], blick: [[0, v(x * .4, 1.6, -3)], [END + 2.6, v(x * .2, 1.75, -1.3)]], zittern: 1.4, rumpf: [[0, [6, 0, 0, 0, 0, 0]]] }); q.gegen = []; q.arme(t, [[0, hd(0)]], [[0, hd(1)]]); };
  aus(b, .47, { y: 1.50, z: -.40 }, 0, 1); aus(w, -.46, { y: 1.42, z: -.40 }, .27, -1);
  for (let i = 0; i < 2; i++) d.koerper(t, { ort: [0, .02, 0], emo: [[0, 'ruhig', 0]], blick: [[0, v(0, 1.7, 3)]], neig: [[0, 0], [END + 1.9, 14, 1.0]], rumpf: [[0, [5, 0, 0, 0, 0, 0]]], starr: () => true }); d.arme(t, [[0, 'haengen']], [[0, 'haengen']]);
  ta.visible = sc.visible = true; ta.position.set(-.46, .10, .28); ta.rotation.set(PI / 2 - .06, .0, .5); sc.position.set(.10, .030, .46); sc.rotation.set(0, .5, PI / 2 - .02); }
const finger = (t) => { const I = d.f.netze; for (const o of I) { const Dn = o.morphTargetDictionary; if (!Dn) continue; for (let i = 0; i < 10; i++) if (Dn['griff' + i] !== undefined) { const schub = Math.max(0, ns(t * 1.15 + i * 3.7, i)) * .8 + .25 * Math.max(0, ns(t * 2.6, i + 30)); o.morphTargetInfluences[Dn['griff' + i]] = cl(schub); } } };
const gesichter = (t) => { b.gesicht(t); w.gesicht(t); d.gesicht(t); finger(t); };

// ------------------------------------------------------------ Kamera
function cam(p, z, fov = 40, wackel = 1) { const t = cam.t, j = (s) => ns(t * .55, s) * .006 * wackel, rk = t > D('RUCK', 1) ? Math.exp(-(t - D('RUCK', 1)) * 4.2) : 0, r = (s) => ns(t * 17, s) * .035 * rk; const z0 = v(z); kam.fov = fov; kam.position.set(p[0] + j(1) + r(11), p[1] + j(2) + r(12) - .02 * rk, p[2] + j(3)); kam.up.set(0, 1, 0); kam.lookAt(z0.x + j(4) + r(13), z0.y + j(5) + r(14), z0.z); kam.updateProjectionMatrix(); kam.updateMatrixWorld(true); }
// Nahaufnahme: Kamera im Abstand a vom Kopf, Winkel grad gegen die Blickrichtung +z (0 = von der Tuer aus gerade), hoch = Kamerahoehe ueber den Augen, tief = Bildmitte unter den Augen
const nah = (kopf, grad, a, hoch, tief, fov = 36, x = 0, wk = 1) => { const r = grad * PI / 180, z = [kopf.x + x * cos(r), kopf.y - tief, kopf.z - x * sin(r)]; cam([kopf.x + sin(r) * a + x * cos(r), kopf.y + hoch, kopf.z + cos(r) * a - x * sin(r)], z, fov, wk); };
const SCH = [], A = (a, fn, o = {}) => { fn.o = { ort: 'kab', sp: 'bw', real: 'bw', ...o }; SCH.push([a, fn]); };
A(0, (t, u, q, X) => cam(V([.02, 1.60, 2.55], [.02, 1.58, 2.30], u), [0, 1.36, 0], 44), { blitz: 1 });
A(D('RUCK', 1.95), (t, u) => cam(V([.33, 1.72, .30], [.40, 1.73, .33], u), [.80, 1.74, .405], 36, .5), { real: '' });
A(D('B0', -.12), (t, u, q, X) => nah(X.b, 14, mix(.98, .90, u), .02, .10, 40, -.03));
A(D('W0', -.12), (t, u, q, X) => nah(X.w, 34, mix(1.0, .92, u), .03, .11, 40, .03));
A(D('DRUCK', .12), (t, u) => cam(V([.40, 1.36, .74], [.47, 1.33, .70], u), [.795, 1.235, .45], 34, .6), { nurHand: 1 });
A(D('N0', -.12), (t, u, q, X) => cam(V([.66, 1.62, 1.62], [.62, 1.61, 1.50], u), [.015, 1.44, .02], 45));
A(D('B1', -.12), (t, u, q, X) => nah(X.b, 40, mix(.92, .86, u), .01, .09, 38));
A(D('N1', -.12), (t, u) => cam(V([.02, .40, 1.10], [.01, .385, .98], weich(u)), [0, .345, 0], 42, .4), { ort: 'zen', uy: 1690, bild: { n: 3, kg: 211, zeit: '23:41', blink: 1 } });
A(D('STUTZ', -.05), (t, u, q, X) => cam(V([.02, 1.60, 2.45], [.01, 1.59, 2.30], u), [.0, 1.40, 0], 39));
A(D('B2', -.12), (t, u, q, X) => nah(X.b, 34, mix(.94, .88, u), .01, .09, 38));
A(D('N2', -.12), (t, u, q, X) => nah(X.w, 30, mix(1.02, .96, u), .0, .09, 38));
A(w0('N2', 3, -.15), (t, u) => cam(V([.30, 1.76, .31], [.38, 1.77, .34], u), [.80, 1.765, .402], 34, .4), { real: '', uy: 1560 });
A(D('W1', -.12), (t, u, q, X) => nah(X.w, 26, mix(.96, .88, u), .0, .09, 38));
A(D('B3', -.12), (t, u, q, X) => nah(X.b, -22, mix(.94, .90, u), .01, .09, 38));
A(D('W2', -.12), (t, u, q, X) => nah(X.w, 30, mix(.98, .74, weich(u)), .0, mix(.10, .06, u), 38), { summe: 1 });
A(D('STILL', .02), (t, u, q, X) => nah(X.b, -26, mix(.82, .74, u), .0, .05, 38));
A(D('B4', -.02), (t, u, q, X) => nah(X.b, -30, mix(.96, .92, u), .01, .09, 38));
A(w0('B4', 3, -.05), (t, u) => { const p = ta.position; cam([p.x + .42, p.y - .16, p.z + .92], [p.x + .02, p.y - .30, p.z], 38, .6); });
A(D('W3', -.14), (t, u, q, X) => cam(V([.10, 1.40, 1.36], [.06, 1.36, 1.22], u), [-.24, 1.26, .08], 40));
A(w0('W4', 2, -.12), (t, u, q, X) => nah(X.w, 34, mix(.98, .86, u), .0, .09, 38));
A(D('B5', -.12), (t, u, q, X) => nah(X.b, -26, mix(.94, .84, u), .01, .09, 38));
A(D('STARR', -.02), (t, u, q, X) => cam(V([.0, 1.62, 2.40], [.0, 1.61, 2.55], u), [.0, 1.40, 0], 44));
A(D('N3', -.1), (t, u) => cam(V([.34, 1.62, .52], [.40, 1.63, .50], u), [.80, 1.665, .40], 30, .5), { real: '' });
A(w0('N4', 0, -.1), (t, u, q, X) => cam(V([.02, 1.60, 2.50], [.01, 1.62, 2.05], weich(u)), [.0, 1.48, -.1], 42));
A(D('B6', -.12), (t, u, q, X) => nah(X.b, 18, mix(.90, .78, u), .02, .06, 38, -.05));
A(D('N5', -.12), (t, u, q, X) => nah(X.w, 12, mix(.92, .82, u), .01, .07, 38));
A(D('N6', -.12), (t, u, q, X) => nah(X.b, 16, mix(.90, .84, u), .01, .07, 38));
A(D('N7', -.10), (t, u, q, X) => cam(V([.0, 1.60, 2.30], [.0, 1.60, 2.15], u), [0, 1.46, 0], 42));
A(D('DREH', .30), (t, u) => cam(V([0, 1.60, -2.35], [0, 1.58, -2.05], u), [0, 1.42, .1], 40), { sp: '' });
A(D('B7', -.16), (t, u, q, X) => cam(V([-.12, 1.68, .97], [-.11, 1.68, .93], u), v(-.12, 1.68, .95).add(v(sin(.27) * 2, -.22, -cos(.27) * 2)), 32, .7), { sp: 'bd', im: 1 });
A(D('B8', -.40), (t, u, q, X) => { const k = weich(u * 1.7), w_ = mix(.27, .11, k); cam(V([-.11, 1.68, .93], [-.10, 1.69, 1.12], k), v(-.11, 1.68, .95).add(v(sin(w_) * 2, mix(-.22, -.12, k), -cos(w_) * 2)), mix(32, 37, k), .7); }, { sp: 'bd', im: 1 });
A(D('MANN', .05), (t, u, q, X) => cam(V([.02, 1.70, .20], [.0, 1.74, -.05], weich(u)), [.0, 1.76, -2.0], 26, .5), { sp: 'bd', im: 1, real: '' });
A(D('B9', -.15), (t, u, q, X) => cam(V([-.06, 1.68, 1.86], [-.08, 1.67, 1.72], weich(u)), [-.05, 1.50, -.75], 45, .6), { sp: 'bd', im: 1 });
A(D('W5', -.16), (t, u, q, X) => cam(V([.12, 1.60, .97], [.11, 1.60, .93], u), v(.12, 1.60, .95).add(v(-sin(.27) * 2, -.20, -cos(.27) * 2)), 32, .7), { sp: 'wd', im: 1 });
A(D('W6', -.36), (t, u, q, X) => { const k = weich(u * 1.7), w_ = mix(.27, .11, k); cam(V([.11, 1.60, .93], [.10, 1.63, 1.12], k), v(.11, mix(1.60, 1.63, k), .95).add(v(-sin(w_) * 2, mix(-.20, -.06, k), -cos(w_) * 2)), mix(32, 38, k), .7); }, { sp: 'wd', im: 1 });
A(D('W7', -.15), (t, u, q, X) => cam(V([.05, 1.68, 1.86], [.06, 1.67, 1.76], weich(u)), [.04, 1.50, -.75], 45, .6), { sp: 'wd', im: 1 });
A(D('HAND', -.02), (t, u, q, X) => cam(V([.14, 1.64, .98], [.10, 1.60, .72], weich(u)), V([-.16, 1.54, -1.2], [-.22, 1.48, -1.2], weich(u)), 38, .7), { sp: 'wd', im: 1 });
A(D('DUNKEL'), (t, u) => cam(V([.30, 1.72, .28], [.34, 1.73, .30], u), [.80, 1.74, .405], 40, .5), { real: '', sp: '' });
A(D('N10', -.15), (t, u) => cam(V([.02, .40, 1.10], [.0, .385, .92], weich(u)), [0, .345, 0], 42, .4), { ort: 'zen', uy: 1690, bild: { n: 1, kg: 71, zeit: '23:44', rot: 1 } });
A(END, (t, u, q, X) => cam(V([.0, 2.02, 2.36], [.0, 1.98, 2.22], u), [0, 1.42, 0], 44, .6), { real: 'd', sp: 'bw', im: 1 });
A(END + 2.15, (t, u, q, X) => cam(V([-.30, 1.62, .60], [.26, 1.62, .60], weich(u)), V([-.42, 1.44, -1.2], [.42, 1.50, -1.2], weich(u)), 40, .6), { real: '', sp: 'bw', im: 1 });
A(END + 4.05, (t, u, q, X) => cam(V([.0, 1.98, 1.95], [.0, 1.90, 1.55], weich(u)), V([0, 1.55, 0], [0, 1.66, 0], weich(u)), 42, .6), { real: 'd', sp: 'bw', im: 1 });
const SCHWARZ = B('ENDE'); SCH.push([SCHWARZ, null]); SCH.sort((x, y) => x[0] - y[0]);

// ------------------------------------------------------------ Licht: 1 = normal, 0 = aus
const flack = (t) => { const r = D('RUCK', 1.0); if (t >= r && t < r + .92) { const u = t - r; return u < .06 ? 1.25 : u < .17 ? .08 : u < .30 ? .9 : u < .52 ? .10 : u < .62 ? 1 : u < .72 ? .25 : 1; } if (t > DUN - .42 && t < DUN + .06) return ns(t * 19, 5) > -.15 ? 1 : .35; if (t >= DUN && t < END) return 0; if (t >= END && t < END + .55) { const u = t - END; return u < .10 ? .9 : u < .20 ? .12 : u < .30 ? 1 : u < .40 ? .4 : 1; } return 1 - .035 * Math.max(0, ns(t * 6, 3)); };
const LOOK = { kontrast: 1.05, vig: .55, linie: 2.5, korn: .024 };
function licht(t, o) { const k = flack(t), h = o.im && t < END ? 1 : 0, l = kab.l; kab.hemi.intensity = mix(.10, 1.30, k); l.vorn.intensity = (h ? 2.2 : 9) * k; l.hint.intensity = (h ? 8.2 : t >= END ? 5.5 : .9) * k; l.kant.intensity = .9 * k; kab.leuchten.forEach((m) => m.color.copy(m.userData.f0).multiplyScalar(1.35 * Math.max(k, .03))); metallLicht(mix(.10, 1, k)); l.anz.intensity = mix(1.3, .15, k); l.not.intensity = k < .2 ? .5 : 0; const an = k < .2 ? .75 : 1; kab.anzM.color.setScalar(an); kab.anzTM.color.setScalar(an); ma.sF.uniforms.uL.value = mix(.05, 1, k);
  const ruf = t > DR && t < END; kab.not.rm.color.copy(kab.not.rm.userData.f0).multiplyScalar(ruf ? 1.5 : .35); kab.not.kopf.position.z = -knopf(t); const spr = Object.entries(Zl).some(([kk, z]) => /^N\d/.test(kk) && t > z.a - .1 && t < z.b + .15); kab.sprech.color.copy(kab.sprech.userData.f0).multiplyScalar(spr ? 1.7 : ruf ? .5 : .12);
  const r = D('RUCK', 1.0), z = t < r ? { etage: t < r - .35 ? '2' : '3', pfeil: 1, zeile: 'AUFWÄRTS' } : t < D('N2', -.1) ? { etage: '– –', zeile: 'STÖRUNG', warn: 1 } : t < DUN ? { etage: '– –', zeile: 'LAST 211 kg', warn: 1 } : t < D('DUNKEL', 1.7) ? { etage: '– –', zeile: ' ' } : { etage: t < D('N8', .4) ? '3' : t < D('N9') ? '2' : '1', pfeil: -1, zeile: 'ABWÄRTS' }; kab.anz.mal(z); kab.anzT.mal({ ...z, zeile: z.zeile }); }

// ------------------------------------------------------------ Bild zeichnen
const UF = { ben: '#ffd23c', wolff: '#7ff0e4', notruf: '#ffffff' };
function text(z, y, gr, farbe, o = {}) { G.font = `800 ${gr}px Mont`; G.textAlign = o.links ? 'left' : 'center'; G.lineJoin = 'round'; G.lineWidth = gr * .24; G.strokeStyle = 'rgba(6,5,8,.96)'; if (o.kontur !== false) G.strokeText(z, o.x ?? W / 2, y); G.fillStyle = farbe; G.fillText(z, o.x ?? W / 2, y); }
const mitte = {}, aus = () => { FIG.forEach((x) => (x.obj.visible = false)); REQ.forEach((x) => (x.visible = false)); }, wo = (t) => { let i = SCH.length - 1; while (i > 0 && SCH[i][0] > t + 1e-4) i--; return i; };
const FK = { b: fB, w: fW, d: fD }; const zeige = (s) => { for (const k in FK) FK[k].obj.visible = s.includes(k); };
window.spieler = { a: b, w, d }; window.kab = kab; window.dbg = { kam, ma, ta, sc };
window.probe = (nr) => { const t = nr / plan.fps, i = wo(t), fn = SCH[i][1]; if (!fn || fn.o.ort !== 'kab') return [i]; cam.t = t; aus(); spiel(t); zeige('bwd'); kab.s.updateMatrixWorld(true); return [i, Object.entries(window.spieler).filter(([k]) => (fn.o.real + fn.o.sp).includes({ a: 'b', w: 'w', d: 'd' }[k])), null]; };
const nurHand = (an) => { for (const o of fB.netze) if (/^haare|^kopf/.test(o.name)) o.visible = !an; };
window.bildAt = (nr) => {
  const t = nr / plan.fps; cam.t = t; const i = wo(t), [a, fn] = SCH[i], e = SCH[i + 1]?.[0] ?? plan.dauer; G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
  if (fn) { const o = fn.o, u = cl((t - a) / (e - a)); if (ma.aktuell?.linie !== LOOK.linie || !ma.gelookt) { ma.look(LOOK); ma.gelookt = 1; }
    if (o.ort === 'zen') { const zz = { ...o.bild }; if (zz.blink) zz.blink = Math.floor(t * 3) % 2; zen.mal(zz); fn(t, u, t - a); const n = ma.netz; ma.netz = null; SICHT.kamera = null; ma.zeichne(zen.s, kam, t); ma.netz = n; }
    else { if (!mitte[i]) { cam.t = (a + e) / 2; spiel(cam.t); mitte[i] = { b: b.kopfW.clone(), w: w.kopfW.clone(), d: d.kopfW.clone() }; cam.t = t; } aus(); spiel(t); const reqV = REQ.map((x) => x.visible); fn(t, u, t - a, mitte[i]); licht(t, o);
      kSp.position.copy(kam.position); kSp.position.z = -1.5 - kam.position.z; kSp.updateMatrixWorld(true); SICHT.kamera = o.im && t < END ? kSp : kam; gesichter(t); if (t >= END) { SICHT.kamera = kSp; b.gesicht(t); w.gesicht(t); }
      const g = kab.G, p = kam.position; let sp = o.sp; if (o.blitz && flack(t) < .5 && t > D('RUCK', 1.25)) sp = 'bwd'; const imS = t < END;
      ma.zeichne(kab.s, kam, t, { vor: () => { for (const k in g) g[k].visible = true; g.rueck.visible = false; zeige(sp); REQ.forEach((x, k) => (x.visible = reqV[k] && (sp.includes('w') || !imS))); }, nach: () => { g.rueck.visible = p.z > -.74; g.vorn.visible = p.z < .74; g.links.visible = p.x > -.79; g.rechts.visible = p.x < .79; zeige(o.real); REQ.forEach((x, k) => (x.visible = reqV[k] && (o.real.includes('w') || o.nurHand || !imS))); } }); }
    G.drawImage(ma.r.domElement, 0, 0, W, H);
    if (o.summe) { const k = w0('W2', 0), teil = [['211 kg', k - .02, '#ffffff'], ['– 60  Wolff', k + .30, '#7ff0e4'], ['– 80  Ben', k + .62, '#ffd23c'], ['= 71 kg  ???', w0('W2', 2, -.05), '#ff4a3c']]; teil.forEach(([s, z, f], j) => { const q = cl((t - z) / .16); if (q > 0) { G.globalAlpha = q; text(s, 250 + j * 88, 72 * mix(.8, 1, weich(q)), f, { links: 1, x: 80 }); G.globalAlpha = 1; } }); } }
  else { const q = t - SCHWARZ; if (q > .35) { G.globalAlpha = cl((q - .35) / .3); text('Wer steigt jetzt', 900, 88, '#f3ead8', { kontur: false }); text('aus dem Aufzug?', 1010, 88, '#e0333a', { kontur: false }); G.globalAlpha = 1; } }
  const c = plan.unter.find((x) => t >= x.a - .03 && t < x.b); if (c && fn) { const p = cl((t - c.a + .03) / .1), k = mix(.86, 1, weich(p)); let gr = 74; G.font = `800 ${gr}px Mont`; let z = [c.t]; if (G.measureText(c.t).width > 900) { const q = c.t.split(' '), m = Math.ceil(q.length / 2); z = [q.slice(0, m).join(' '), q.slice(m).join(' ')].filter(Boolean); const mx = Math.max(...z.map((x) => G.measureText(x).width)); if (mx > 940) gr *= 940 / mx; } z.forEach((x, j) => text(x, (fn.o.uy || 1470) + (j - (z.length - 1) / 2) * 88, gr * k, UF[c.wer] || '#fff')); }
};
window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23);
window.schnitte = SCH.map((q) => q[0]); window.szenen = SCH.map((q) => [q[0], q[1] ? q[1].o.ort : 'schwarz']); window.bereit = true;
