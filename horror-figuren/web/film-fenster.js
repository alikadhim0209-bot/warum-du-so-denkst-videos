// "Er zaehlt die Fenster" – alle Zeiten aus plan.json. Aufbau: Figuren, Orte, Hilfen (dieser Teil), Einstellungen in szenen-fenster.js
import * as M from '/maschine.js'; import { baueFenster, ORTNAMEN } from '/orte-fenster.js'; import { Spieler, woerter, v, ns, cl, zug } from '/bewegung.js'; import { ichBauen, KAM } from '/sicht-fenster.js'; import { handyBauen } from '/handy-fenster.js';
const { THREE } = M, W = 1080, H = 1920, sin = Math.sin, cos = Math.cos, PI = Math.PI;
const weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t, zw = (t, a, b) => weich((t - a) / (b - a)), V = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), Y12 = 33.6;
const plan = await (await fetch('/plan.json')).json(), Z = plan.zeilen; await document.fonts.load('800 60px Mont');
const ma_ = new M.Maschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }); const kam = new THREE.PerspectiveCamera(36, W / H, .05, 260), G = document.getElementById('o').getContext('2d');
const D = (k, d = 0) => Z[k].a + d, B = (k, d = 0) => Z[k].b + d, w0 = (k, i, d = 0) => Z[k].w[i].a + d;

// ------------------------------------------------------------ Figuren
const scheitelZu = (f) => { for (const o of f.netze) { if (!o.name.startsWith('haare')) continue; const g = o.geometry, P = g.attributes.position, I = g.index ? [...g.index.array] : [...Array(P.count).keys()], K = (i) => [P.getX(i), P.getY(i), P.getZ(i)].map((x) => Math.round(x * 2e4)).join(), E = new Map(); let mx = -9; for (let i = 0; i < P.count; i++) mx = Math.max(mx, P.getY(i)); for (let i = 0; i < I.length; i += 3) for (let q = 0; q < 3; q++) { const a = I[i + q], b = I[i + (q + 1) % 3], r = K(b) + '|' + K(a); if (E.has(r)) E.delete(r); else E.set(K(a) + '|' + K(b), [a, b]); }
  const R = [...E.values()].filter(([a, b]) => P.getY(a) > mx - .02 && P.getY(b) > mx - .02 && K(a) !== K(b)); if (R.length < 3) continue; const n = P.count, G2 = new THREE.BufferGeometry(); for (const [k, at] of Object.entries(g.attributes)) { const w = at.itemSize, arr = new at.array.constructor((n + 1) * w); for (let i = 0; i < n; i++) for (let q = 0; q < w; q++) arr[i * w + q] = at.array[at.isInterleavedBufferAttribute ? i * at.data.stride + at.offset + q : i * w + q]; for (let q = 0; q < w; q++) { const m = /skin|color|uv/.test(k) ? arr[R[0][0] * w + q] : R.reduce((s, [a]) => s + arr[a * w + q], 0) / R.length; arr[n * w + q] = m + (k === 'position' && q === 1 ? .001 : 0); } G2.setAttribute(k, new THREE.BufferAttribute(arr, w, at.normalized)); } G2.setIndex([...I, ...R.flatMap(([a, b]) => [b, a, n])]); o.geometry = G2; } };
const lad = async (n) => { const f = await M.ladeFigur('/modelle/fe-' + n + '.glb'); f.nm = n; f.obj.visible = false; scheitelZu(f); return f; };
const [Fm, Fw, Ft, Fn, Fp, Ff, ich] = await Promise.all([...['mutter', 'mutterm', 'taeter', 'nachbar', 'polizist', 'frau'].map(lad), ichBauen()]);
// Hose unter dem Mantel wegschneiden, sonst sticht sie beim Gehen durch den Stoff
const kuerzen = (f, y) => { const o = f.netze.find((q) => q.name === 'kleidung0'); if (!o) return; const g = o.geometry, p = g.attributes.position, ix = g.index.array, N = []; for (let i = 0; i < ix.length; i += 3) if (Math.min(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])) < y) N.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(N); }; kuerzen(Fw, .56); kuerzen(Ft, .46);
const ma = new Spieler(Fm, { tempo: .85, atem: .34, blinzeln: 2.8, kopf: .62, unruhe: .9 }, woerter(plan, 'mutter')), mm = new Spieler(Fw, { tempo: .8, atem: .42, blinzeln: 2.8, kopf: .62, unruhe: .9 }, woerter(plan, 'mutter')), ta = new Spieler(Ft, { tempo: 1.35, atem: .16, blinzeln: 9, kopf: .8, unruhe: .3, nick: .6 }, woerter(plan, 'taeter')), na = new Spieler(Fn, { tempo: 1.05, atem: .3, blinzeln: 3, kopf: .6, unruhe: .9 }, woerter(plan, 'nachbar')), po = new Spieler(Fp, { tempo: .8, atem: .3, blinzeln: 3.4, kopf: .6, unruhe: .6 }, woerter(plan, 'polizist')), fr = new Spieler(Ff, { tempo: .9, atem: .3, unruhe: .7 }, []);
const ALLE = [ma, mm, ta, na, po, fr]; const handy = handyBauen(); handy.visible = false;

// ------------------------------------------------------------ Orte. Figuren stehen immer auf y = 0; der Hof wird fuer Bilder im 12. Stock um 33,6 m abgesenkt (hof12)
const VAR = { hof12: ['hof', {}, Y12] }; const O = {}, fehlt = new Set();
const ort = async (name, bau, o, ab = 0) => { if (O[name]) return O[name]; if (!ORTNAMEN.includes(bau)) { fehlt.add(bau); return null; } const w = await baueFenster(bau, o); const g = new THREE.Group(); g.add(...[...w.s.children]); w.s.add(g); g.position.y = -ab; w.s.updateMatrixWorld(true); w.ab = w.ab0 = ab; w.gr = g; w.fuell = new THREE.PointLight('#9fb2dc', 0, 4, 1.2); w.s.add(w.fuell); return (O[name] = w); };

// ------------------------------------------------------------ Spielhilfen
let welt = null, jetzt = 0; const da = { L: [] };
// eine Figur stellen: o wie koerper(), L/R Armspuren; ohne Angabe haengen die Arme
const spiel = (p, t, o, L, R) => { if (p.f.obj.parent !== welt.s) welt.s.add(p.f.obj); p.gegen = da.L.filter((q) => q !== p); for (let i = 0; i < 2; i++) p.koerper(t, o); p.arme(t, L || [[0, 'haengen']], R || [[0, 'haengen']]); p.gesicht(t); da.L.push(p); return p; };
const inWelt = (o) => { if (o.parent !== welt.s) welt.s.add(o); o.visible = true; return o; };
const basis = (y, z) => { y = v(y).normalize(); z = v(z); z.sub(y.clone().multiplyScalar(z.dot(y))).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
const inDieHand = (o, q, sd, vor = .085, tief = .03) => { const h = q.inHand(sd, vor, tief); inWelt(o); o.position.copy(h.p); o.quaternion.copy(basis(h.D, h.N)); return h; };
// Kamera frei: Standort, Ziel, Oeffnung; wack = Handwackeln
const cam = (q, z, fov, wack = 1, roll = 0) => { const t = jetzt; kam.near = .05; kam.fov = fov; const k = Math.min(1, fov / 40); kam.position.set(q[0] + ns(t * .6, 21) * .008 * wack * k, q[1] + ns(t * .5, 22) * .008 * wack * k + .0018 * sin(t * 8.1) * wack * k, q[2]); kam.up.set(roll + ns(t * .3, 23) * .005 * wack * k, 1, 0); kam.lookAt(z[0], z[1], z[2]); kam.updateProjectionMatrix(); return kam; };
const plus = (h, o) => [h.x + o[0], h.y + o[1], h.z + o[2]];
// Kamera vor einem Kopf, der in Richtung g (Grad) schaut: von/bis/o = [rechts der Kamera.., hoch, Abstand]
const vor = (h, g, von, bis, u, o = [0, -.05, 0], fov = 36, wack = 1) => { const a = g * PI / 180, r = (q) => [q[2] * sin(a) + q[0] * cos(a), q[1], q[2] * cos(a) - q[0] * sin(a)], z = plus(h, r(o)); return cam(plus(h, r(V(von, bis, u))), z, fov, wack); };
const ichKam = (t, o) => { if (ich.obj.parent !== welt.s) welt.s.add(ich.obj); ich.obj.visible = true; ich.kopf(t, o); return KAM; };

// ------------------------------------------------------------ Einstellungen: S(Start, Ort, stellen(t,u,q), kamera(t,u,q,X), {look, malen})
const SCH = [], TR = [], TIPP = []; const S = (t0, wo, stell, bild, o = {}) => SCH.push([t0, { ort: wo, stell, bild, ...o }]);
const LOOK = { nacht: { kontrast: 1.04, vig: .72, linie: 2.7 }, warm: { kontrast: 1.04, vig: .6, linie: 2.7 }, dunkel: { kontrast: 1.08, vig: .85, linie: 2.7, tint: '#dfe9ff', saett: .92 }, grell: { kontrast: 1.04, vig: .5, linie: 2.7 } };
const aufBild = (p, y = 0) => { const q = v(p); q.y += y; q.project(kamera); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H, q.z]; }; let kamera = kam;
function text(z, x, y, gr, farbe, o = {}) { G.font = `800 ${gr}px Mont`; G.textAlign = o.al || 'center'; G.textBaseline = 'alphabetic'; G.lineJoin = 'round'; G.lineWidth = gr * .22; G.strokeStyle = 'rgba(6,5,8,.96)'; if (o.kontur !== false) G.strokeText(z, x, y); G.fillStyle = farbe; G.fillText(z, x, y); }
// Zahl neben dem Finger: springt bei jedem Tippen kurz auf
const ziffer = (n, x, y, q, gr = 210, farbe = '#ff2b2b') => { const k = 1 + .35 * Math.exp(-q * 9); text(String(n), x, y + gr * .35 * k, gr * k, farbe); };

// Figur nur als dunkler Umriss (hinter dem Vorhang)
const dunkel = (p, k) => { if (p.dk === k) return; p.dk = k; for (const o of p.f.netze) for (const m of [].concat(o.material)) if (m.color) { m.userData.c0 ||= m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(k); } };
const aus = (w) => { da.L = []; ALLE.forEach((p) => { p.f.obj.visible = false; dunkel(p, 1); }); ich.obj.visible = false; handy.visible = false; w?.vorher?.(); };
await (await import('/szenen-fenster.js')).bauen({ TR, TIPP, ort, dunkel, S, D, B, w0, weich, mix, zw, V, Y12, cam, vor, ichKam, spiel, inWelt, inDieHand, basis, ma, mm, ta, na, po, fr, ich, handy, aufBild, ziffer, text, O, G }); SCH.sort((a, b) => a[0] - b[0]);
for (const [t0, e] of SCH) if (!e.schwarz && !O[e.ort]) console.log('ORT FEHLT', e.ort, t0);

// ------------------------------------------------------------ Untertitel: 1 bis 3 Woerter, ein farbiges Schluesselwort
const KEY = new Set('Mörder Mutter sicher Licht Arm herüber aus Fenster Finger Stockwerke Zwölf zwölf aufgehört Minute Polizei Leise Minuten Haustür gesehen Nachbar Holz Kette raus Sims Dreißig nichts unten Hand Wind Schritte Langsam Zeit rein zwölfte Mann getötet langsam Lauf Aufzug Treppe lächelt Elf Zehn schneller sieben Schrei weiter stehen hinter leer Wo ausgestiegen Tür Mantel Haarspray Pflegeheim Knie bleiben Messer Boden Knall Schnee vorbei fünf vierter schläft still Krankenwagen einziges zählen abend'.split(' '));
const FARB = { erz: '#ff3b3b', mutter: '#ffd23c', taeter: '#ff3b3b', nachbar: '#59d6a2', polizist: '#58b4ff' }, UNT = []; for (const z of Object.values(Z)) { if (!z.w?.length || !z.wer) continue; let g = []; const los = () => { if (g.length) UNT.push({ a: g[0].a, b: g[g.length - 1].b, W: g, wer: z.wer }); g = []; }; z.w.forEach((w, i) => { g.push(w); const l = g.map((x) => x.t).join(' ').length, n = z.w[i + 1]; if (g.length >= 3 || /[.!?…,]$/.test(w.t) || l > 13 || (n && n.a - w.b > .28) || (n && l + n.t.length > 17)) los(); }); los(); }
UNT.sort((a, b) => a.a - b.a); UNT.forEach((u, i) => { const n = UNT[i + 1]; u.b = Math.min(u.b + .22, n ? n.a - .001 : 1e9); });
function untertitel(t) { const u = UNT.find((q) => t >= q.a - .04 && t < q.b); if (!u) return; const p = cl((t - u.a + .04) / .1), k = mix(.82, 1, weich(p)) * (1 + .05 * sin(cl((t - u.a) / .16) * PI)); let gr = 92; const T = u.W.map((w) => w.t.toUpperCase()); G.font = `800 ${gr}px Mont`; const ganz = G.measureText(T.join(' ')).width; if (ganz > 960) gr *= 960 / ganz; gr *= k; G.font = `800 ${gr}px Mont`; const lz = G.measureText(' ').width, b = T.map((x) => G.measureText(x).width); let x = W / 2 - (b.reduce((s, q) => s + q, 0) + lz * (T.length - 1)) / 2, key = u.W.findIndex((w) => KEY.has(w.t.replace(/[^\p{L}]/gu, '')) && w.t.length > 1); T.forEach((z, i) => { text(z, x, 1455, gr, i === key ? FARB[u.wer] : '#ffffff', { al: 'left' }); x += b[i] + lz; }); }

// ------------------------------------------------------------ Uhr und Countdown
const UHR = [[0, '3:00'], [w0('E2', 0), '3:01'], [D('E4'), '3:02'], [w0('E5', 5), '3:03'], [D('T0'), '3:04'], [D('E8'), '3:05'], [D('ECKE'), '3:07'], [D('UMRISS'), '3:08'], [w0('E12', 0), '3:09'], [D('E16'), '3:10'], [D('P1'), '3:11'], [D('E19', -.2), '5:12'], [D('E20', -.1), '5:13']], CA = w0('E5', 11), CB = D('T0', -.1);
const CD = [[CA, 60], [D('NOTRUF'), 51], [D('E6'), 41], [w0('E6', 5), 33], [D('WARTEN'), 24], [D('KLOPF', -.02), 12.4], [CB, 9]];
function uhr(t) { const z = [...UHR].reverse().find((q) => q[0] <= t), q = t - z[0], k = 1 + .22 * Math.exp(-q * 7) * (z[0] ? 1 : 0); G.save(); G.translate(70, 150); G.scale(k, k); text(z[1], 0, 0, 96, '#ff2b2b', { al: 'left' }); G.restore();
  if (t >= CA && t < CB + .5) { let i = CD.length - 1; while (i > 0 && CD[i][0] > t) i--; const [a, x] = CD[i], rest = Math.max(0, i === 0 ? x - (t - a) : x - (t - a)), s = Math.max(0, Math.ceil(rest - .001)), p = 1 + .12 * Math.exp(-((t - a) % 1) * 8) + .3 * Math.exp(-(t - CA) * 6); G.save(); G.translate(W - 70, 150); G.scale(p, p); text(t >= CB ? '0:00' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 0, 0, 96, t >= CB && ((t * 8) | 0) % 2 ? '#7a1010' : '#ffffff', { al: 'right' }); G.restore(); } }

// ------------------------------------------------------------ Bild
const mitte = {}, wo = (t) => { let i = SCH.length - 1; while (i > 0 && SCH[i][0] > t + 1e-4) i--; return i; }, ENDE = plan.ende + .15; let letzter = '';
const stelle = (e, t, a, b) => { welt = O[e.ort]; jetzt = t; aus(welt); const hb = (typeof e.ab === 'function' ? e.ab(t) : e.ab) ?? welt.ab0; if (welt.ab !== hb) { welt.ab = hb; welt.gr.position.y = -hb; welt.gr.updateMatrixWorld(true); } const X = e.stell?.(t, cl((t - a) / (b - a)), t - a, welt) || {}; return X; };
function malWelt(e, i, t, a, b, ziel) { const w = O[e.ort]; if (!w) { G.fillStyle = '#20242c'; G.fillRect(0, 0, W, H); text('ORT FEHLT: ' + e.ort, W / 2, 900, 60, '#fff'); return {}; }
  if (!mitte[i]) { const m = (a + b) / 2; stelle(e, m, a, b); mitte[i] = Object.fromEntries(ALLE.map((p) => [p.f.nm, [p.kopfW.clone(), p.f.obj.position.clone()]])); }
  const st = stelle(e, t, a, b), r = e.bild(t, cl((t - a) / (b - a)), t - a, Object.fromEntries(ALLE.map((p) => { const [h, o] = mitte[i][p.f.nm]; return [p.f.nm, h.clone().add(p.f.obj.position).sub(o)]; })), w, st) || {}; kamera = r.isCamera ? r : r.kam || kam; if (kamera === KAM) { KAM.far = 260; KAM.updateProjectionMatrix(); }
  const p = kamera.position; w.fuell.intensity = (typeof e.fuell === 'function' ? e.fuell(t) : e.fuell) || 0; w.fuell.distance = e.fuellW || 4; w.fuell.position.copy(p); w.fuell.position.y += .35; w.fuell.color.set((typeof e.fuellF === 'function' ? e.fuellF(t) : e.fuellF) || '#9fb2dc'); w.auge?.([p.x, p.y + w.ab, p.z]); w.zeit(t); const lk = e.look || 'nacht'; if (lk !== letzter) { ma_.look(LOOK[lk]); letzter = lk; } ma_.zeichne(w.s, kamera, t); return r; }
const teilbild = {};
window.spieler = { a: ich.sp, k: ich.sp, e: ma, m: mm, t: ta, n: na, p: po };
window.probe = (nr) => { const t = nr / plan.fps, i = wo(t), e = SCH[i][1], b = SCH[i + 1]?.[0] ?? plan.dauer; if (e.schwarz || t >= ENDE || !O[e.ort]) return [i]; window.telAb = null; stelle(e, t, SCH[i][0], b); return [i, Object.entries(window.spieler).filter(([, q]) => q.f.obj.visible), handy.visible ? handy : null]; };
window.bildAt = (nr) => { const t = nr / plan.fps, i = wo(t), [a, e] = SCH[i], b = SCH[i + 1]?.[0] ?? plan.dauer; G.globalAlpha = 1; G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
  if (t < ENDE) { malWelt(e, i, t, a, b); if (!e.selbst) G.drawImage(ma_.r.domElement, 0, 0, W, H);
    if (e.zwei) { const [f, malen] = e.zwei; const halb = document.createElement('canvas'); halb.width = W; halb.height = H; halb.getContext('2d').drawImage(ma_.r.domElement, 0, 0); G.drawImage(halb, W * .25, 0, W / 2 - 5, H, 0, 0, W / 2 - 5, H); malen(t, t - a, G); }
    e.malen?.(t, cl((t - a) / (b - a)), t - a, G); uhr(t); untertitel(t); if (t > ENDE - .3) { G.globalAlpha = cl((t - ENDE + .3) / .3); G.fillStyle = '#000'; G.fillRect(0, 0, W, H); G.globalAlpha = 1; } }
  else { const q = t - ENDE; G.globalAlpha = cl(q / .25); text('Hättest du dem', W / 2, 880, 96, '#f3ead8', { kontur: false }); text('Nachbarn', W / 2, 1000, 124, '#ff3b3b', { kontur: false }); text('geöffnet?', W / 2, 1115, 96, '#f3ead8', { kontur: false }); G.globalAlpha = 1; } };
window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23);
window.schnitte = SCH.map((q) => q[0]); window.szenen = SCH.map((q) => [q[0], q[1].ort]); window.szenen[0].push(TR, TIPP); window.tr = window.tr || {}; window.bereit = true;
