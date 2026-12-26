// "Die Besichtigung" – Daniel sieht sich eine Wohnung an. Der stille Mann am Fenster ist der letzte Mieter. Alle Zeiten kommen aus plan.json.
// Fensterwand z=-2, Durchgang z=3, Wohnungstuer z=6, frisch tapezierte Wand x=-2.4 (Umriss z=.55, Nische z=-.8).
import * as M from '/maschine.js'; import { SpiegelMaschine } from '/spiegel-besichtigung.js'; import { Spieler, SICHT, woerter, umStab, v, ns, cl, zug } from '/bewegung.js'; import { tritte } from '/gang.js'; import { wohnung, umriss, RB, UM, NI } from '/ort-besichtigung.js';
const { THREE } = M, W = 1080, H = 1920, PI = Math.PI, sin = Math.sin, cos = Math.cos, V3 = THREE.Vector3, Gr = PI / 180;
const weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, zw = (t, a, b) => weich((t - a) / (b - a)), V = (a, b, t) => a.map((x, i) => mix(x, b[i], t));
await document.fonts.load('800 60px Mont'); const plan = await (await fetch('/plan.json')).json(), Zl = plan.zeilen, wer = (k) => (/^D\d/.test(k) ? 'daniel' : /^V\d/.test(k) ? 'vermieterin' : null);
const D = (k, d = 0) => Zl[k].a + d, B = (k, d = 0) => Zl[k].b + d, w0 = (k, i, d = 0) => Zl[k].w[i].a + d;
const ma = new SpiegelMaschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }), kam = new THREE.PerspectiveCamera(36, W / H, .04, 40), G = document.getElementById('o').getContext('2d');

// ------------------------------------------------------------ Figuren
const lad = async (n) => { const f = await M.ladeFigur('/modelle/be-' + n + '.glb'); f.nm = n; f.obj.visible = false; return f; };
const [fD, fV, f1, f2, f3, f4] = await Promise.all(['daniel', 'vermieterin', 'still1', 'still2', 'still3', 'still4'].map(lad)), FIG = [fD, fV, f1, f2, f3, f4];
const rede = (w) => woerter({ zeilen: Object.fromEntries(Object.entries(Zl).filter(([k]) => wer(k) === w).map(([k, z]) => [k, { ...z, wer: w }])) }, w);
const d = new Spieler(fD, { tempo: .85, atem: .30, blinzeln: 3.1, kopf: .62, unruhe: .9, nick: .9 }, rede('daniel')), w = new Spieler(fV, { tempo: 1.05, atem: .22, blinzeln: 5.2, kopf: .62, unruhe: .6, nick: 1.0 }, rede('vermieterin'));
const stumm = (f, o) => new Spieler(f, { tempo: 1.2, atem: .16, blinzeln: 7, kopf: .7, unruhe: .35, leben: .5, ...o }, []); const S = [null, stumm(f1, { blinzeln: 4.5, leben: .8 }), stumm(f2), stumm(f3, { blinzeln: 1e6 }), stumm(f4, { blinzeln: 1e6, leben: .3 })];
const wo_ = wohnung(ma); wo_.s.add(...FIG.map((f) => f.obj));
// Umriss in der Wand: der letzte Mieter steht hinter der Tapete, Haende flach dagegen
{ const q = S[1]; q.f.obj.visible = true; const X = -RB - .070; for (let i = 0; i < 2; i++) q.koerper(0, { ort: [X, UM.z, 90], emo: [[0, 'schrei', .9]], blick: [[0, v(3, 1.75, UM.z)]], neig: [[0, 9]], stand: [0, 0] }); q.gegen = []; const hd = (y, z) => (t, s, p) => { const sg = s === 'Left' ? 1 : -1; return { p: v(-RB + .012, y, UM.z - sg * z), F: v(.02, 1, sg * -.12), N: v(1, .02, 0), pol: v(-.2, -1, -sg * .8), fi: 'gespreizt', fw: 1 }; }; q.arme(0, [[0, hd(1.34, .27)]], [[0, hd(1.18, .30)]]); q.gesicht(0); wo_.um = umriss(wo_, q, -RB, { spann: 24, glatt: 2 }); q.f.obj.visible = false; }

// ------------------------------------------------------------ Spiel
const zuD = () => d.kopfW, zuV = () => w.kopfW, SO = [.55, -1.36], zuS = v(SO[0], 1.72, SO[1]), WAND = v(-RB, 1.62, UM.z), NIS = v(-RB - .2, 1.45, NI.z), TUERK = v(-.43, .97, 5.95);
const ortK = (K) => (t) => { let x = K[0][1]; for (let i = 1; i < K.length; i++) { const u = (t - K[i][0]) / (K[i][2] || .9); if (u <= 0) break; x = V(x, K[i][1], u >= 1 ? 1 : zug(u, 0)); } return x; };
const T0 = D('GANG'), T1 = D('GANG', 1.85);   // zwei Einstellungen: Schuhe an der Schwelle, dann das Zimmer
const wegD1 = { t0: T0 - .35, t1: T1 + .4, von: [.24, 7.05], nach: [.05, 4.55], start: 180, blick: 180 }, wegD2 = { t0: T1 - .3, t1: T1 + 2.30, von: [.26, 3.75], nach: [.42, 1.30], start: 180, blick: 205 }, wegV2 = { t0: T1 - .5, t1: T1 + 2.25, von: [-.46, 3.05], nach: [-.98, .78], start: 185, blick: 112 };
const DW = D('WAND'), DS = D('SCHLOSS'), DN = D('NISCHE'), DE = D('ENDE');
const wegW = { t0: DW - .15, t1: DW + 1.6, von: [-.12, .92], nach: [-.86, .70], start: 285, blick: 278 };
const wegN = { t0: DN - .1, t1: DN + 1.5, von: [-.30, .30], nach: [-1.10, -.02], start: 235, blick: 236 };
const stehD = ortK([[0, [.42, 1.30, 215]], [B('GANG', -.2), [.42, 1.30, 250], .8], [D('MANN', -.2), [.42, 1.28, 184], .8], [D('D3', .5), [.42, 1.28, 236], .9], [D('V4', .1), [.42, 1.28, 250], .7], [D('D4', -.6), [.42, 1.28, 252], .7], [D('HEFTIG', -.1), [.42, 1.28, 196], .7], [D('D6', -.62), [.42, 1.28, 244], 1.15], [D('D7', .5), [.42, 1.28, 222], .8], [D('V7', -.4), [.42, 1.28, 246], .8], [D('NAH', -.3), [.42, 1.28, 200], .8], [D('D9', -.6), [.42, 1.28, 246], .8]]);
const stehV = ortK([[0, [.10, 4.72, 0]], [B('V1', .1), [.10, 4.72, 40], .8]]);
const zimV = ortK([[0, [-.98, .78, 70]], [D('V4', -.1), [-.98, .78, 48], .9], [D('SCHEIBE'), [-.98, .78, 70], .9]]);
const amTuer = [-.28, 5.45, 6];
function wegOrtD(t) { if (t < T1) return { weg: wegD1 }; if (t < T1 + 2.33) return { weg: wegD2 }; if (t < DW - .05) return { ort: stehD(t) }; if (t < DS) return { weg: wegW }; if (t < DN - .05) return { ort: [-.10, 2.05, mix(-60, 6, zw(t, DS - .2, DS + .6))] }; if (t < DE - .02) return { weg: wegN }; return { ort: [-1.26, NI.z, 270] }; }
function wegOrtV(t) { if (t < T1 - .02) return { ort: stehV(t) }; if (t < T1 + 2.33) return { weg: wegV2 }; if (t < DW) return { ort: zimV(t) }; if (t < D('D10')) return { ort: amTuer }; return { ort: [-.12, 5.18, 176] }; }
const welcher = (t) => (t < D('D2') ? 1 : t < D('HEFTIG', -.05) ? 2 : t < DE + 1.12 ? 3 : 4);

const ED = [[0, 'ruhig'], [D('GANG'), 'freude', .35], [D('D0', -.1), 'freude', .45], [w0('D0', 2, -.1), 'verwirrt', .6], [D('D1', -.1), 'misstrauen', .7], [D('V3', -.2), 'ruhig'], [D('MANN', .3), 'verwirrt', .6], [D('D2', -.1), 'freude', .4], [D('SCHUETTELT', .5), 'verwirrt', .6], [D('D3', -.1), 'freude', .4], [D('V4', .3), 'ruhig'], [D('V5', .2), 'verwirrt', .4], [D('D4', -.2), 'freude', .7], [D('HEFTIG', .5), 'verwirrt', .7], [D('D5', -.1), 'verwirrt', .9], [D('D6', -.1), 'misstrauen', .8], [D('V6', .6), 'verwirrt', .7], [D('D7', -.1), 'misstrauen', .5], [D('D7', 1.2), 'verwirrt', .6], [D('V7', .3), 'verwirrt', .8], [D('D8', -.1), 'ruhig'], [w0('D8', 1), 'verwirrt', .7], [D('V10', .2), 'nervoes', .7], [D('D9', -.1), 'nervoes', .9], [D('V12', .5), 'schreck', .4], [DW + .5, 'verwirrt', .8], [DW + 2.0, 'schreck', .8, .25], [DS, 'nervoes', .9], [D('D10', -.2), 'schreck', .55], [D('V13'), 'nervoes', 1], [DN + .9, 'schreck', .5], [DN + 2.2, 'schreck', .9, .25], [DE, 'schreck', .55], [DE + 1.2, 'schreck', 1, .2]];
const EV = [[0, 'freude', .9], [D('V1', -.1), 'freude', .7], [D('D0'), 'freude', .6], [D('V2', -.2), 'lachen', .35], [D('V3', -.1), 'falsch', .5], [w0('V3', 5, -.1), 'falsch', .85], [D('MANN'), 'freude', .7], [D('V4', -.1), 'freude', .8], [D('V5', -.1), 'falsch', .75], [D('SCHEIBE'), 'freude', .7], [D('D5'), 'freude', .8], [D('V6', -.4), 'verwirrt', .45], [D('V6', .9), 'freude', .7], [D('V7', -.6), 'falsch', .55], [D('V8', -.1), 'falsch', .75], [D('V9', -.1), 'freude', .8], [D('V10', -.1), 'falsch', .8], [D('V11', -.2), 'falsch', .9], [D('V12', -.1), 'falsch', 1.05], [DS, 'falsch', .7], [D('V13', -.3), 'falsch', .8], [w0('V13', 5), 'irre', .75, 1.0]];
const BD = [[0, zuV], [T1 + .3, v(-1.2, 2.2, -1.5)], [T1 + 1.1, v(1.6, 2.6, -1.5)], [T1 + 1.9, v(-2, 1.4, .5)], [D('D0', -.2), v(-1.6, 2.7, -.5)], [w0('D0', 2, -.1), zuV], [D('MANN', -.1), zuS], [D('D3', .5), zuV], [D('V4', 1.1), v(-2.4, 1.5, .4)], [D('V5'), zuV], [D('HEFTIG', -.1), zuS], [D('D6', -.5), zuV], [w0('D7', 2, .1), zuS], [D('STAUB'), zuV], [D('V8', .4), zuS], [D('D8', -.1), zuV], [D('NAH', -.3), zuS], [D('D9', -.5), zuV], [DW - .1, WAND], [DS + .1, TUERK], [D('V13'), zuV], [DN - .1, NIS], [DE, v(-3, 1.55, NI.z)], [DE + 1.25, v(-2.6, 1.72, NI.z + .5)]];
const BV = [[0, v(.02, 1.70, 7.0)], [w0('V1', 1), v(.02, .1, 6.4)], [w0('V1', 3), v(.02, 1.70, 7.0)], [T1 - .4, v(-.9, 1.5, -1)], [T1 + 1.4, zuD], [w0('V3', 3, .1), v(.42, .75, 1.28)], [w0('V3', 5, .0), zuD], [D('V4', 1.0), zuD], [D('D7', 1.5), v(1.5, 1.7, -1.7)], [D('D7', 2.2), zuD], [DW, TUERK], [D('D10', -.1), zuD]];
const BS = [[0, zuD], [D('NAH', .9), v(-2.3, 1.5, .5)], [D('NAH', 1.9), zuD]];
const schuettel = (t) => { let y = 0; const sch = (a, b, f, k) => { if (t > a && t < b) y += k * sin((t - a) * f * 2 * PI) * weich((t - a) / .25) * weich((b - t) / .3); }; sch(D('MANN', .55), B('MANN', -.05), .95, 17); sch(D('SCHUETTELT', .25), B('SCHUETTELT', .1), 1.25, 21); sch(D('HEFTIG', .12), B('HEFTIG'), 3.1, 30); sch(D('V4', .3), D('V5'), 1.0, 14); return y; };
// Hand am Schluessel: Daumen und Zeigefinger halten die Raeute; phi = Drehung um die Schluesselachse
const T_A = DS + .55, T_B = T_A + .95, T_C = T_B + .62, T_D = T_C + .95, T_E = T_D + .42; const SCHLUESSEL = { T_A, T_B, T_C, T_D, T_E };
const dreh = (t) => 150 * (zw(t, T_A, T_B) + zw(t, T_C, T_D)), griffP = (t) => mix(-75, 75, zw(t, T_A, T_B)) - 150 * zw(t, T_B + .10, T_C - .12) + 150 * zw(t, T_C, T_D), los = (t) => Math.max(1 - zw(t, DS + .05, T_A - .10), zw(t, T_B + .02, T_B + .14) * (1 - zw(t, T_C - .16, T_C - .03)));
const ZIEH = (t) => .085 * zw(t, T_E, T_E + .5) + .012 * zw(t, T_E + .3, T_E + .9), RAEUTE = () => wo_.schl.localToWorld(v(0, 0, -.0475));
const PIN = { f: [[42, 40, 18], [50, 52, 28], [56, 58, 32], [60, 60, 34]], d: [24, 22, 8], s: 0 }, AUF = { f: [[28, 34, 14], [42, 50, 26], [52, 56, 30], [58, 58, 32]], d: [2, 12, 0], s: 0 }; const kneif = { p: v(.10, .03, .02), e: v(0, 0, 0) }; const lerpFi = (a, b, k) => ({ f: a.f.map((x, i) => x.map((y, j) => mix(y, b.f[i][j], k))), d: a.d.map((y, j) => mix(y, b.d[j], k)), s: 0 });
const amSchluessel = (t, s, q) => { const k = los(t), ph = griffP(t) * Gr, F = v(.10, .08, 1).normalize(), N = v(cos(ph), -sin(ph), 0).applyAxisAngle(v(0, 0, 1), 0); N.addScaledVector(F, -N.dot(F)).normalize(); const Q3 = new V3().crossVectors(F, N), z = RAEUTE(); z.z -= .026 * k; kneif.z = z.clone(); const P = kneif.p; return { p: z.addScaledVector(F, -P.x).addScaledVector(N, -P.y).addScaledVector(Q3, -P.z).add(kneif.e), F, N, pol: v(-.8, -1, -.5), fi: lerpFi(PIN, AUF, k), fw: 1, fest: true }; };
// gefaltete Haende vor dem Bauch
const falt = (t, s, q) => { const li = s === 'Left', sg = li ? 1 : -1; return { p: q.vorn(sg * .085, -.235 + (li ? .012 : 0), li ? .245 : .215), F: q.rd(-sg * 1, -.18, .10), N: q.rd(-sg * .05, .05, -1), pol: q.rd(sg * 1, -.8, -.1), fi: { f: [[16, 24, 12], [18, 26, 12], [20, 28, 14], [22, 30, 14]], d: [6, 10], s: 0 } }; };
const zeigS = (t, s, q) => { const z = v(SO[0], 1.45, SO[1]), a = q.k[s + 'Arm'].getWorldPosition(new V3()), F = z.sub(a).normalize(); return { p: a.addScaledVector(F, .50 * q.gr), F, N: v(0, -1, 0).addScaledVector(q.rd(1, 0, 0), .3), pol: q.rd(-.7, -1, -.2), fi: 'zeigen' }; };
const zeigW = (t, s, q) => { const a = q.k[s + 'Arm'].getWorldPosition(new V3()), F = v(-1, .02, .62).normalize(); return { p: a.addScaledVector(F, .46 * q.gr), F, N: v(0, -1, .2), pol: v(0, -1, -.4), fi: 'zeigen' }; };
const zeigTuer = (t, s, q) => ({ p: q.vorn(-.22, -.02, .34), F: v(-.4, .10, 1), N: v(.5, .8, 0), pol: q.rd(-.8, -1, -.2), fi: 'zeigen' });
const mitBund = (t, s, q) => ({ p: q.vorn(-.13, -.06, .27), F: q.rd(.55, .55, .55), N: q.rd(.65, -.05, -.65), pol: q.rd(-.8, -1, -.1), fi: 'pinzette', takt: .6 });
const aufSchulter = (sd, hoch) => (t, s, q) => { const a = d.k[(sd > 0 ? 'Left' : 'Right') + 'Arm'].getWorldPosition(new V3()), n = d.k.Neck.getWorldPosition(new V3()), m = a.lerp(n, .30); const k = zw(t, DE + .15, DE + 1.05) * (q === S[3] && sd < 0 ? .80 : 1); /* S3: Hand bleibt oben auf der Schulter, erst S4 greift herum */ return { p: v(m.x + .125 + .22 * (1 - k), m.y + .085 + .25 * (1 - k), m.z), F: v(-1, -.12, 0), N: v(0, -1, 0), pol: v(.5, -.4, -sd), fi: { f: [[2, 34, 26], [4, 36, 28], [4, 36, 28], [6, 34, 26]], d: [2, 16, 0], s: 10 }, fw: 1 }; };
const alle = [d, w, S[1], S[2], S[3], S[4]];
function spiel(t) {
  const am = t >= DS - .01 && t < D('D10');
  for (let i = 0; i < 2; i++) { const zD = t > DE ? 1.2 : t > DS ? .7 : 0;
    d.koerper(t, { ...wegOrtD(t), emo: ED, blick: BD, zittern: zD, rumpf: [[0, [0, 0, 0, 0, 0, 0]], [D('D2', -.1), [3, 0, 0, 0, 0, 0], .5], [B('D2', .3), [0, 0, 0, 0, 0, 0], .5], [D('D6', -.1), [4, 0, 0, 0, 0, 0], .5], [D('V6', .5), [-3, 0, 0, 0, 0, 0], .6], [DW + 1.9, [4, 0, 0, 0, 0, 0], .7], [DW + 2.5, [-6, 0, 0, 0, -.01, -.02], .3], [DN + 2.2, [-5, 0, 0, 0, 0, -.01], .3], [DE, [-1, 0, 0, 0, 0, 0], .3]], stand: [.02, -.04], dazu: (q) => { const k = zw(q, DE + 1.12, DE + 1.28); return { lid: -1.2 * k, kneif: -1 * k, weit: .5 * k, kiefer: .28 * k }; } });
    w.koerper(t, { ...wegOrtV(t), emo: EV, blick: BV, zittern: 0, rumpf: am ? [[0, [9, -6, 0, 0, 0, 0]]] : [[0, [2, 0, 0, 0, 0, 0]], [D('V5', -.1), [8, 0, 0, 0, 0, 0], .8], [D('SCHEIBE'), [2, 0, 0, 0, 0, 0], .8], [D('V11', -.1), [7, 0, 0, 0, 0, 0], .9], [D('V13', -.3), [3, 0, 0, 0, 0, 0]], [w0('V13', 5), [9, 0, 0, 0, 0, 0], 1.6]], neig: [[0, 0], [D('V2', -.1), 5, .8], [D('V4'), -4, 1], [D('V6', -.2), 9, .7], [D('V7'), 2, .8], [D('V11', -.1), 10, 1.1], [D('D10'), 0], [w0('V13', 5), 14, 1.8]], stand: [-.02, .03], starr: (q) => q > w0('V13', 4) }); }
  const n = welcher(t); for (let k = 1; k < 5; k++) { const s = S[k]; if (k !== n) continue; const ende = t >= DE, sy = schuettel(t); for (let i = 0; i < 2; i++) s.koerper(t, { ort: ende ? [-.84 + .16 * (1 - zw(t, DE, DE + 1.0)), NI.z + .44, 262] : [SO[0], SO[1], 4], rumpf: ende ? [[0, [6, 0, 0, 0, 0, 0]], [DE + .2, [20, 4, 8, 0, 0, 0], 1.0]] : [[0, [0, 0, 0, 0, 0, 0]]], emo: ende ? [[0, n === 4 ? 'ruhig' : 'angst', n === 4 ? 0 : .5]] : [[0, 'ruhig'], [D('MANN', .2), 'traurig', .6], [D('SCHUETTELT'), 'angst', .5], [D('HEFTIG'), 'angst', .45], [D('NAH'), 'angst', .5]], blick: ende ? [[0, zuD], [DE + 1.2, v(-2.6, 1.62, NI.z)]] : BS, zittern: k === 3 && t > D('HEFTIG') && t < B('HEFTIG') ? 1.5 : k > 2 ? .5 : 0, neig: [[0, 0], [D('SCHUETTELT'), -5, 1], [D('SCHEIBE'), 4, 1], [D('NAH'), -9, 1.2], [DE, 10, .8], [DE + 1.25, -14, .5]], starr: () => k > 2 }); s.k.Neck.rotateY(sy * .4 * Gr); s.k.Head.rotateY(sy * .6 * Gr); s.f.obj.updateMatrixWorld(true); }
  d.gegen = t < DW ? [w] : []; w.gegen = t < DW ? [d] : []; const s = S[n]; s.gegen = []; wo_.s.updateMatrixWorld(true);
  tuerUndSchluessel(t);
  d.arme(t, [[0, 'haengen'], [D('D1', -.05), 'offen'], [B('D1', .3), 'haengen'], [D('D6', -.1), 'offen'], [B('D6', .4), 'haengen'], [DE - .02, 'haengen']], [[0, 'haengen'], [D('D0', .3), 'offen'], [B('D0', .1), 'haengen'], [D('D3', .1), 'erklaeren'], [B('D3', .1), 'haengen'], [D('D4', -.1), 'offen'], [B('D4', .4), 'haengen'], [w0('D7', 2, -.35), zeigS, .7], [B('D7', .5), 'haengen'], [D('D9', .1), 'erklaeren'], [B('D9', .3), 'haengen'], [D('D10', -.25), zeigTuer, .6], [B('D10', .6), 'haengen']]);
  const vl = [[0, 'offen'], [B('V0', .1), falt], [w0('V1', 1, -.1), 'offen'], [B('V1', .2), 'haengen'], [T1 + 1.6, falt], [DS, 'haengen'], [D('D10'), 'haengen']], vr = [[0, 'haengen'], [.1, 'offen'], [B('V0', .1), falt], [B('V1', .2), 'haengen'], [T1 + 1.6, falt], [w0('V2', 0, -.1), 'erklaeren'], [B('V2', .2), falt], [w0('V4', 4, -.2), 'offen'], [B('V4', .2), falt], [w0('V9', 0), 'erklaeren'], [B('V9', .2), falt]];
  if (am) haltSchluessel(t); else if (t >= D('D10')) w.arme(t, [[0, 'haengen']], [[0, mitBund]]); else w.arme(t, vl, vr);
  if (n === 4 || t >= DE) s.arme(t, [[0, 'haengen'], [DE - 1, aufSchulter(1), .05]], [[0, 'haengen'], [DE - 1, aufSchulter(-1), .05]]); else s.arme(t, [[0, 'haengen']], [[0, 'haengen'], [D('HEFTIG', .1), 'abwehr', .5], [B('HEFTIG', .3), 'haengen'], [D('NAH', .3), zeigW, .8]]);
  if (t >= D('D10') && t < DN) { const h = w.inHand('Right', .100, .022), g = wo_.schl; g.position.copy(wo_.tuerG.worldToLocal(h.p.clone())); g.rotation.set(0, .8, 0); wo_.schl.userData.bund.rotation.z = .10 * sin(t * 5) * Math.exp(-Math.max(0, t - D('D10')) * .4); }
  wo_.umrissN.scale.z = t < DW ? .30 : 1; wo_.brilleN.visible = t >= DW; vliesFall(t); wo_.pendel.rotation.z = .012 * sin(t * 1.7) + (t > DE + 1.1 ? .10 * sin((t - DE - 1.1) * 5) : 0); wo_.s.updateMatrixWorld(true); }
// Fingerspitzen messen: wo sich Daumen und Zeigefinger treffen (im Handsystem F, N, F x N)
function haltSchluessel(t) { const Ft = (n) => { const o = new V3(), L = w.handhaut('Right').filter((h) => h[2] === n && h[3] === 3); L.forEach((h) => o.add(w.hautpunkt(h))); return o.divideScalar(L.length); }; kneif.e = v(0, 0, 0); for (let i = 0; i < 6; i++) { w.arme(t, [[0, 'haengen']], [[0, amSchluessel]]); w.f.obj.updateMatrixWorld(true); const e = kneif.z.clone().sub(Ft('Index').lerp(Ft('Thumb'), .5)); kneif.rest = e.length(); if (e.length() < .0015) break; kneif.e.add(e); } }
function tuerUndSchluessel(t) { const auf = t < T1 ? -mix(4, 82, zug((t + .25) / 1.5, .02)) : t < DW ? -82 : 0; wo_.tuerG.rotation.y = auf * Gr; const a = zw(t, T_A, T_B), b = zw(t, T_C, T_D); wo_.riegelT.position.x = wo_.KX - .040 - .014 * a - .016 * b; const g = wo_.schl; g.visible = t >= DW; g.position.set(...wo_.LOCH); g.position.z -= ZIEH(t); g.rotation.set(0, 0, dreh(t) * Gr); const bu = g.userData.bund, A = dreh(t) * Gr; bu.rotation.set(0, 0, -A + .22 * sin((t - T_A) * 9) * Math.exp(-Math.max(0, t - T_B) * 2.2) * (t > T_A && t < T_C ? 1 : 0) + .22 * sin((t - T_C) * 9) * Math.exp(-Math.max(0, t - T_D) * 2.2) * (t > T_C ? 1 : 0)); }
const VLP = wo_.vliesN.geometry.attributes.position; let vlA = -1; const VLF = DN + 1.15;   // Vlies rutscht herunter und sackt zusammen
function vliesFall(t) { const u = cl((t - VLF) / .62), k = u * u; if (k === vlA) return; vlA = k; const P = wo_.vliesP; for (let i = 0; i < VLP.count; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], h = y + 1.08, hy = h - 2.0 * k * 1.08, q = Math.max(0, .10 * (h / 2.16) + .012 + .05 * Math.abs(ns(x * 7 + h * 5, 3))); const lie = hy < q ? 1 : 0; VLP.setXYZ(i, x * (1 + .06 * k * sin(h * 9)), Math.max(hy, q) - 1.08, z + (lie ? .10 + .16 * ns(h * 6 + x * 2, 7) + .12 * (h / 2.16) : 0) * k + .04 * sin(h * 6 + t * 9) * k * (1 - k)); } VLP.needsUpdate = true; wo_.vliesN.geometry.computeVertexNormals(); wo_.vlies.position.y = 0; }

// ------------------------------------------------------------ Spuren im Staub: alte Wege der Vermieterin, dann jeder Schritt der beiden. Beim stillen Mann: nichts
const SP = []; const spurWeg = (P, art, k = 1) => { let li = 0, rest = .2; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = [P[i], P[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / l, ez = (b[1] - a[1]) / l, yaw = Math.atan2(ex, ez) / Gr; for (let q = rest; q < l; q += .54) { li ^= 1; const s = li ? 1 : -1; SP.push([-9, a[0] + ex * q + ez * s * .085, a[1] + ez * q - ex * s * .085, yaw + s * 7, li, art, k]); } } };
spurWeg([[-.1, 5.7], [-.35, 3.8], [-1.2, 1.9], [-1.5, .9]], 'flach', .8); spurWeg([[-1.45, .4], [-1.5, -.5], [-1.3, -1.0]], 'flach', .85); spurWeg([[-1.25, -.6], [-1.3, .7], [-.6, 2.6], [-.3, 5.6]], 'flach', .7);
const auftritt = (weg, q, art, bis = 1e9) => { for (const [z, sd] of tritte(weg, q)) { if (z > bis) continue; q.koerper(z + .02, { weg }); const f = q.k[sd + 'Foot'].getWorldPosition(new V3()), li = sd === 'Left' ? 1 : 0, yw = q.f.obj.rotation.y / Gr + (li ? 6 : -6); SP.push([z, f.x + sin(yw * Gr) * .055, f.z + cos(yw * Gr) * .055, yw, li, art, 1]); TRITT.push([z, q === d ? 'd' : 'v']); } }; const TRITT = [];
auftritt(wegD1, d, 'turn', T1); auftritt(wegD2, d, 'turn'); auftritt(wegV2, w, 'flach'); auftritt(wegW, d, 'turn'); auftritt(wegN, d, 'turn'); SP.push([D('D0', -.4), .55, 1.25, 215, 1, 'turn', 1], [D('MANN'), .30, 1.36, 190, 0, 'turn', 1]); SP.sort((a, b) => a[0] - b[0]); window.tritte = TRITT;
const boden = (t) => { const L = SP.filter((q) => q[0] <= t), k = String(L.length); wo_.bz.mal(L.map((q) => q.slice(1)), k); wo_.bf.mal(L.map((q) => q.slice(1)), k); };
// Daniel skeptisch und wach: in diesen Einstellungen Lider hoch, der Lidschlag selbst schliesst weiter ganz
const WACH = [[D('D0', -.3), D('V2', -.05)], [D('D4', -.2), D('HEFTIG', -.05)], [D('D5', -.2), D('V6', -.12)]]; { const alt = fD.mimik.bind(fD); fD.mimik = (m) => { if (WACH.some(([a, b]) => cam.t >= a && cam.t < b)) for (const x of ['_l', '_r']) { const l = m['lid' + x] || 0; m['lid' + x] = l < .55 ? l * .12 : .066 + (l - .55) / .45 * .934; m['kneif' + x] = (m['kneif' + x] || 0) * .3; } return alt(m); }; }
const gesichter = (t) => { d.gesicht(t); w.gesicht(t); S[welcher(t)].gesicht(t); };

// ------------------------------------------------------------ Kamera
function cam(p, z, fov = 40, wackel = 1) { const t = cam.t, j = (s) => ns(t * .55, s) * .006 * wackel; const z0 = v(z); kam.fov = fov; kam.position.set(p[0] + j(1), p[1] + j(2), p[2] + j(3)); kam.up.set(0, 1, 0); kam.lookAt(z0.x + j(4), z0.y + j(5), z0.z); kam.updateProjectionMatrix(); kam.updateMatrixWorld(true); cam.z = z0; }
// Nahaufnahme: grad = Richtung vom Kopf zur Kamera (0 = +z, 90 = +x), a Abstand, hoch ueber den Augen, tief = Bildmitte unter den Augen, x = seitlicher Versatz
const nah = (kopf, grad, a, hoch, tief, fov = 36, x = 0, wk = 1) => { const r = grad * Gr; cam([kopf.x + sin(r) * a + x * cos(r), kopf.y + hoch, kopf.z + cos(r) * a - x * sin(r)], [kopf.x + x * cos(r), kopf.y - tief, kopf.z - x * sin(r)], fov, wk); };
const mitD = (X) => X.d.clone().lerp(d.kopfW, .85); // Kamera geht bei der Drehung mit, der Kopf bleibt im Bild
const SCH = [], A = (a, fn, o = {}) => { fn.o = { ort: 'wohnung', wer: 'dvs', ...o }; SCH.push([a, fn]); };
A(0, (t, u) => cam(V([-.52, 1.60, 8.55], [-.42, 1.60, 7.95], weich(u)), V([.02, 1.38, 5.6], [.06, 1.42, 4.8], u), 40), { wer: 'dv', lx: -.3, weit: 1 });
A(D('V0', -.12), (t, u, X) => nah(X.w, -8, mix(1.05, .96, u), .0, .10, 38), { wer: 'v', lx: -.55 });
A(D('V1', -.12), (t, u, X) => nah(X.w, 16, mix(1.28, 1.18, u), .02, .17, 38), { wer: 'v', lx: -.55 });
A(T0, (t, u) => cam(V([-.62, .42, 4.72], [-.58, .36, 4.30], u), V([.12, .16, 6.10], [.10, .10, 5.15], weich(u)), 48), { wer: 'd', boden: 1, lx: -.2 });
A(T1, (t, u) => cam(V([1.55, 1.62, -1.55], [1.42, 1.60, -1.30], u), [-.42, 1.18, 2.2], 58), { wer: 'dv', weit: 1 });
A(D('D0', -.12), (t, u, X) => nah(X.d, 236, mix(1.0, .92, u), .0, .09, 38), { wer: 'd' });
A(D('D1', -.12), (t, u, X) => nah(X.d, 262, mix(1.12, 1.04, u), .01, .12, 38), { wer: 'd' });
A(D('V2', -.12), (t, u, X) => nah(X.w, 58, mix(1.0, .95, u), .0, .09, 38), { wer: 'v' });
A(D('V3', -.10), (t, u, X) => nah(X.w, 82, mix(.94, .80, weich(u)), .0, .07, 38), { wer: 'v' });
A(D('MANN', -.05), (t, u) => cam(V([.10, 1.58, 1.55], [.16, 1.58, 1.15], weich(u)), [.55, 1.32, -1.36], 34), { wer: 's', zug: 1 });
A(D('D2', -.12), (t, u, X) => nah(X.d, 166, mix(.98, .92, u), .0, .09, 38), { wer: 'd' });
A(D('SCHUETTELT', -.02), (t, u, X) => nah(X.s, -14, mix(1.12, .92, weich(u)), .0, .10, 36), { wer: 's' });
A(D('D3', -.12), (t, u, X) => nah(X.d, 206, mix(.96, .90, u), .0, .09, 38), { wer: 'd' });
A(D('V4', -.12), (t, u) => cam(V([-.36, 1.62, 3.42], [-.33, 1.62, 3.22], u), [-.20, 1.30, .2], 56), { wer: 'dvs', weit: 1 });
A(w0('V4', 4, -.12), (t, u, X) => nah(X.w, 46, mix(1.10, 1.02, u), .0, .12, 38), { wer: 'v' });
A(D('V5', -.12), (t, u, X) => nah(X.w, 66, mix(.86, .74, weich(u)), .0, .05, 38), { wer: 'v' });
A(D('SCHEIBE', -.02), (t, u) => cam(V([-.46, 1.62, .56], [-.38, 1.62, .30], weich(u)), V([.40, 1.44, -2], [.40, 1.48, -2], u), 56, .6), { wer: 's', scheibe: 1 });
A(D('D4', -.12), (t, u, X) => nah(X.d, 246, mix(.98, .92, u), .0, .09, 38), { wer: 'd' });
A(D('HEFTIG', -.05), (t, u, X) => nah(X.s, -4, mix(1.02, .78, weich(u)), .0, mix(.08, .04, u), 36), { wer: 's' });
A(D('D5', -.12), (t, u, X) => nah(mitD(X), 196, mix(.92, .88, u), .0, .08, 38), { wer: 'd' });
A(D('D6', -.12), (t, u, X) => nah(mitD(X), 226, mix(1.02, .96, u), .01, .11, 38), { wer: 'd' });
A(D('V6', -.12), (t, u, X) => nah(X.w, 70, mix(.96, .88, u), .0, .08, 38), { wer: 'v' });
A(D('D7', -.12), (t, u, X) => nah(X.d, 250, mix(1.10, 1.04, u), .0, .12, 40), { wer: 'd' });
A(w0('D7', 4, -.12), (t, u) => cam(V([1.0, 1.74, 3.02], [.97, 1.74, 2.90], u), [.42, 1.36, .2], 48), { wer: 'dvs', weit: 1 });
A(D('STAUB', -.02), (t, u) => { const k = weich(u * 1.7 - .45); cam(V([1.62, .95, .62], [1.30, .46, -.36], k), V([.30, .0, 1.22], [.55, .08, -1.30], k), 42, .6); }, { wer: 'dvs', boden: 1 });
A(D('V7', -.12), (t, u, X) => nah(X.w, 62, mix(.92, .80, u), .0, .06, 38), { wer: 'v' });
A(D('D8', -.12), (t, u, X) => nah(X.d, 236, mix(.98, .92, u), .0, .09, 38), { wer: 'd' });
A(D('V9', -.12), (t, u, X) => nah(X.w, 74, mix(.98, .82, weich(u)), .0, .07, 38), { wer: 'v' });
A(D('NAH', -.02), (t, u, X) => nah(X.s, -28, mix(1.12, .66, weich(u)), .0, mix(.07, .01, u), 36, -.03), { wer: 's' });
A(D('D9', -.12), (t, u, X) => nah(X.d, 240, mix(.92, .86, u), .0, .07, 38), { wer: 'd' });
A(D('V11', -.12), (t, u, X) => nah(X.w, 72, mix(.86, .60, weich(u)), .0, mix(.05, .02, u), 38), { wer: 'v' });
A(DW, (t, u) => cam(V([.72, 1.72, 1.42], [.40, 1.68, 1.18], weich(u)), V([-1.9, 1.40, .66], [-2.2, 1.55, .64], u), 46), { wer: 'd', wand: 1 });
A(DW + 2.55, (t, u) => cam(V([-.98, 1.62, 1.05], [-1.62, 1.84, .92], weich(u)), V([-2.36, 1.50, .52], [-2.28, 1.86, .565], weich(u)), 42, .7), { wer: '', wand: 1 });
A(DS, (t, u) => cam(V([.16, 1.17, 5.50], [.12, 1.14, 5.54], u), [-.42, .955, 5.93], 36, .5), { wer: 'v', schloss: 1 });
A(D('D10', -.15), (t, u, X) => nah(X.d, 8, mix(1.02, .90, u), .0, .09, 38), { wer: 'd' });
A(D('V13', -.15), (t, u, X) => { const k = weich(u), kw = w.kopfW; nah(X.w.clone().lerp(kw, .75 * k), 178, mix(1.55, .62, k), .0, mix(.20, .03, k), 38); }, { wer: 'v', tuer: 1 });
A(DN, (t, u) => cam(V([.10, 1.60, -1.62], [-.12, 1.58, -1.55], weich(u)), V([-1.9, 1.20, -.46], [-2.3, 1.14, -.78], weich(u * 1.3)), 50), { wer: 'd', wand: 1 });
A(DN + 2.35, (t, u) => cam(V([-1.02, 1.42, -.62], [-1.12, 1.34, -.70], u), V([-2.6, 1.42, -.80], [-2.6, 1.02, -.80], weich(u)), 50), { wer: '', wand: 1 });
A(DE, (t, u, X) => cam(V([-2.32, 1.66, -1.02], [-2.26, 1.70, -1.04], weich(u)), V([-1.1, 1.70, -.74], [-1.1, 1.83, -.70], weich(u * 1.6)), 50, 1 + 3 * zw(t, DE + 1.1, DE + 1.3)), { wer: 'ds', ende: 1 });
A(DE + 1.95, (t, u) => { const k = S[4].kopfW; cam([k.x - mix(.95, .66, weich(u)), k.y - .06, k.z - .10], [k.x, k.y - .11, k.z], 42, 3); }, { wer: 's', ende: 1 });
const SCHWARZ = B('ENDE'); SCH.push([SCHWARZ, null]); SCH.sort((x, y) => x[0] - y[0]);

// ------------------------------------------------------------ Licht: k = Helligkeit der Birne
const flack = (t) => { if (t > D('NAH', .2) && t < D('NAH', .6)) return ns(t * 21, 4) > 0 ? 1 : .55; if (t > DE + .95 && t < DE + 1.26) return ns(t * 23, 8) > .1 ? .8 : .12; if (t > DE + 3.1) return .15; return 1 - .03 * Math.max(0, ns(t * 6, 3)); };
const LOOK = { kontrast: 1.06, vig: .60, linie: 2.5, korn: .024 };
function licht(t, o) { const l = wo_.l, k = flack(t), r = v(1, 0, 0).applyQuaternion(kam.quaternion), z = cam.z; l.birne.intensity = 13 * k; l.fuell.intensity = 3.0 * k; wo_.birneM.color.copy(wo_.birneM.userData.f0).multiplyScalar(mix(.12, 1, k)); wo_.halo.material.opacity = .5 * k; wo_.hemi.intensity = mix(.16, .55, k); l.flur.intensity = 4.0; l.haus.intensity = 5; l.mond.intensity = 5;
  const f = l.fuehr, s = o.lx ?? .75; f.position.copy(kam.position).addScaledVector(r, s).add(v(0, .55, 0)); f.target.position.copy(z); f.angle = .55; f.intensity = (o.boden ? 1.6 : o.weit ? 3.2 : o.wand ? 3 : o.schloss ? 3.2 : o.scheibe ? 3 : 2.7) * mix(.35, 1, k); f.target.updateMatrixWorld();
  if (o.wand) { f.position.set(-1.95, 2.35, t < DS ? 2.05 : -2.0 + .9); f.target.position.set(-2.4, 1.1, t < DS ? .4 : -.8); f.angle = .75; f.intensity = 6; if (t > DN) f.position.set(-1.1, 2.3, -.2); f.target.updateMatrixWorld(); } if (o.ende) { f.position.set(-2.25, 1.25, -1.25); f.target.position.set(-.9, 1.66, -.70); f.angle = .8; f.intensity = 4.5 * mix(.5, 1, k); f.target.updateMatrixWorld(); }
  f.color.set(o.tuer ? '#ffe2c0' : '#fff6ec'); if (o.tuer) { l.flur.intensity = .5; l.haus.intensity = 2; f.intensity = 4.4; }
  ma.sF.uniforms.uL.value = o.scheibe ? .85 : .6; }

// ------------------------------------------------------------ Bild zeichnen
const UF = { daniel: '#ffd23c', vermieterin: '#ff9fc0' };
function text(z, y, gr, farbe, o = {}) { G.font = `800 ${gr}px Mont`; G.textAlign = 'center'; G.lineJoin = 'round'; G.lineWidth = gr * .24; G.strokeStyle = 'rgba(6,5,8,.96)'; if (o.kontur !== false) G.strokeText(z, W / 2, y); G.fillStyle = farbe; G.fillText(z, W / 2, y); }
const mitteK = {}, wo = (t) => { let i = SCH.length - 1; while (i > 0 && SCH[i][0] > t + 1e-4) i--; return i; };
const zeige = (s, t) => { const n = welcher(t); fD.obj.visible = s.includes('d'); fV.obj.visible = s.includes('v'); for (let k = 1; k < 5; k++) S[k].f.obj.visible = k === n && s.includes('s'); };
const stelle = (nr) => { const t = nr / plan.fps; cam.t = t; const i = wo(t), [a, fn] = SCH[i], e = SCH[i + 1]?.[0] ?? plan.dauer; return { t, i, a, fn, e }; };
const kopf = () => ({ d: d.kopfW.clone(), w: w.kopfW.clone(), s: S[welcher(cam.t)].kopfW.clone() });
window.spieler = { a: d, w, s1: S[1], s2: S[2], s3: S[3], s4: S[4] }; window.wo_ = wo_; window.dbg = { kam, ma, cam, kneif, spiel, THREE, Zl, D, B, SP, S };
window.probe = (nr) => { const { t, i, fn } = stelle(nr); if (!fn) return [i]; spiel(t); zeige('dvs', t); const s = fn.o.wer, n = welcher(t); return [i, [['a', d], ['w', w], ['s' + n, S[n]]].filter(([k]) => s.includes({ a: 'd', w: 'v' }[k] || 's')), null]; };
function szene(t, i, fn, a, e) { const o = fn.o; if (!ma.gelookt) { ma.look(LOOK); ma.gelookt = 1; } if (!mitteK[i]) { const tm = cam.t = (a + e) / 2; spiel(tm); mitteK[i] = kopf(); cam.t = t; } spiel(t); boden(t); fn(t, cl((t - a) / (e - a)), mitteK[i]); }
function malen(t, o) { licht(t, o); SICHT.kamera = kam; gesichter(t); const g = wo_.G, p = kam.position, sicht = () => { for (const k in g) g[k].visible = true; g.links.visible = p.x > -RB + .02 || !!o.ende; g.fen.visible = p.z > -2; wo_.vlies.visible = !o.ende; };
  ma.zeichne(wo_.s, kam, t, { vor: () => { sicht(); g.fen.visible = false; zeige('dv', t); wo_.l.mond.visible = false; }, nach: () => { sicht(); zeige(o.wer, t); wo_.l.mond.visible = true; } }); }
window.bildAt = (nr) => { const { t, i, a, fn, e } = stelle(nr); G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
  if (fn) { szene(t, i, fn, a, e); malen(t, fn.o); G.drawImage(ma.r.domElement, 0, 0, W, H); }
  else { const q = t - SCHWARZ; if (q > .25) { G.globalAlpha = cl((q - .25) / .3); text('Würdest du hier', 900, 88, '#f3ead8', { kontur: false }); text('noch einziehen?', 1010, 88, '#e0333a', { kontur: false }); G.globalAlpha = 1; } }
  const c = plan.unter.find((x) => t >= x.a - .03 && t < x.b); if (c && fn) { const p = cl((t - c.a + .03) / .1), k = mix(.86, 1, weich(p)); let gr = 74; G.font = `800 ${gr}px Mont`; let z = [c.t]; if (G.measureText(c.t).width > 900) { const q = c.t.split(' '), m = Math.ceil(q.length / 2); z = [q.slice(0, m).join(' '), q.slice(m).join(' ')].filter(Boolean); const mx = Math.max(...z.map((x) => G.measureText(x).width)); if (mx > 940) gr *= 940 / mx; } z.forEach((x, j) => text(x, (fn.o.uy || 1470) + (j - (z.length - 1) / 2) * 88, gr * k, UF[c.wer] || '#fff')); } };
window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23);
window.schnitte = SCH.map((q) => q[0]); window.szenen = SCH.map((q) => [q[0], q[1] ? q[1].o.ort : 'schwarz']); window.bereit = true;
// Titelbild quer: Augenblick des Films mit eigener Kamera
window.titel = (nr, p, z, fov, wer_, o = {}) => { const t = nr / plan.fps; ma.groesse(1920, 1080, 1); ma.sF.uniforms.tC.value = ma.c2.texture; ma.sF.uniforms.uR.value.set(ma.c.width, ma.c.height); ma.sG.uniforms.tG.value = ma.g2.texture; ma.sG.uniforms.tD.value = ma.g2.depthTexture; ma.look({ ...LOOK, linie: 3.4 }); ma.gelookt = 1; kam.aspect = 16 / 9; cam.t = t; spiel(t); boden(t); cam(p, z, fov, 0); malen(t, { wer: wer_, ...o }); return ma.r.domElement.toDataURL('image/jpeg', .95).slice(23); };
