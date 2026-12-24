// "Mama, warum siehst du so aus": Ich-Perspektive, 83 Einstellungen aus mama-plan.json. Zeiten: plan.json (Woerter) + plan.E (feste Ereignisse).
// Einstellungen: mama-teil1.js (Haus), mama-teil2.js (Garten bis Wald), mama-teil3.js (Fahrt und Bruecke). Jede liefert (t, u, a, b) -> {ort, look, schwarz, blitz, ...}.
import * as M from '/maschine.js'; import { LOOKS } from '/paare.js'; import { Spieler, woerter, v, ns, cl, zug, spur, HALT } from '/bewegung.js'; import { ichBauen, KAM, FI, mix, weich } from '/sicht-mama.js'; import { handyBauen } from '/handy-mama.js';
const { THREE } = M, O = document.getElementById('o'), G = O.getContext('2d'), W = 1080, H = 1920, PI = Math.PI; await document.fonts.load('800 80px Mont');
const plan = await (await fetch('/plan.json')).json(), E = plan.E, ma = new M.Maschine(document.getElementById('c'), { w: W, h: H, erhalten: true });
const X = window.X = { M, THREE, plan, E, ma, KAM, FI, v, ns, cl, zug, spur, mix, weich, PI, G: PI / 180, Z: plan.zeilen, HALT };
// Hilfen fuer Zeiten: zw(t, a, b) 0..1 weich; w(zeile, wort) Beginn
X.zw = (t, a, b) => weich((t - a) / (b - a)); X.li = (t, a, b) => cl((t - a) / (b - a)); X.w = (z, i = 0, d = 0) => { const q = plan.zeilen[z].w; return q[i < 0 ? q.length + i : i].a + d; };
X.puls = (t, L, dauer = .06) => { let k = 0; for (const z of L) if (t >= z && t < z + dauer) k = Math.max(k, 1 - (t - z) / dauer * .6); return k; };   // Muendungsblitz
X.im = (t, [a, b]) => t >= a && t < b;
// ------------------------------------------------------------ Besetzung
const ich = X.ich = await ichBauen(), handy = X.handy = handyBauen(), lade = async (n, art, wer) => { const f = await M.ladeFigur(`/modelle/mm-${n}.glb`); f.nm = n; const s = new Spieler(f, art, woerter(plan, wer || n)); s.nm = n; f.obj.visible = false; return s; };
const nur = new URLSearchParams(location.search).get('nur') || (window.NUR ?? ''); X.S = {};
[X.S.mama, X.S.cop1, X.S.cop2, X.S.cop3, X.S.cop4] = await Promise.all([lade('mama', { atem: .4, unruhe: .9 }), lade('cop1', { atem: .4, breit: .13 }), lade('cop2', { atem: .4 }), lade('cop3', { breit: .13 }), lade('cop4', { atem: .45 })]);
{ const f = await M.ladeFigur('/modelle/jonas.glb'); f.nm = 'kind'; const z = new THREE.Color('#22345e'); for (const o of f.netze) if (o.name === 'kleidung2' || o.name === 'kleidung3' || o.name === 'kapuze') { const c = o.geometry.attributes.color, m = c.getX(0) * .3 + c.getY(0) * .59 + c.getZ(0) * .11; if (c.getZ(0) > c.getY(0) * 1.4) o.material.color.set('#5f8fd0'); } X.kind = new Spieler(f, {}, []); f.obj.visible = false; }
const hm = await import('/hilfen-mama.js'); Object.assign(X.S, await hm.wesenLaden(plan));
X.REQ = [handy]; X.FIG = Object.values(X.S).filter(Boolean); X.obj = (s) => s.obj || s.f.obj; X.ORTE = {};
X.ort = (n, w) => { X.ORTE[n] = w; w.nm = n; return w; };
// Figur aufstellen: p = {ort|weg, emo, blick, rumpf, sitz, L, R, ...}
X.stell = (s, t, p) => { s = typeof s === 'string' ? X.S[s] : s; if (s.wesen) return s.stell(t, p); s.koerper(t, { emo: [[0, 'ruhig']], ...p }); s.arme(t, p.L || [[0, 'haengen']], p.R || [[0, 'haengen']]); s.gesicht(t); return s; };
X.auge = () => ich.auge; X.H = hm.hilfen(X);
// Handy in die rechte Hand: Lage im Blickrahmen, Hand umgreift es
X.zeigHandy = (t, art, o, lage = {}, L = null) => { const la = typeof lage === 'function' ? lage(t) : ich.handyLage(lage); handy.visible = true; handy.zeige(art, o); ich.haende(t, L, ich.amHandy(la)); const q = ich.geraetIn('Right'); handy.position.copy(q.p); handy.quaternion.copy(q.q); return la; };
X.LOOKS = LOOKS; LOOKS.haus = { kontrast: 1.06, vig: .72, linie: 2.5 }; LOOKS.nacht = { kontrast: 1.08, vig: .72, linie: 2.5, tint: '#e4eeff', saett: .95 }; LOOKS.schock = { kontrast: 1.14, vig: .95, linie: 2.7, saett: .9 }; LOOKS.eng = { kontrast: 1.08, vig: 1.0, linie: 2.4 };
// ------------------------------------------------------------ Einstellungen einsammeln
const A = X.A = {}; for (const n of [1, 2, 3, 4]) await import(`/mama-teil${n}.js`).then((m) => m.default(X), (e) => console.log(`Teil ${n}:`, e.message, (e.stack || '').split('\n')[1]));
const zahl = {}, SCH = plan.bilder.map((b, i) => { zahl[b.bild] = (zahl[b.bild] || 0) + 1; return { ...b, i, nr: zahl[b.bild], fn: A[b.bild] }; }); X.SCH = SCH;
// ------------------------------------------------------------ Schrift
const text = (z, x, y, gr, f, rand = .26) => { G.font = `800 ${gr}px Mont`; G.textBaseline = 'alphabetic'; G.lineJoin = 'round'; G.lineWidth = gr * rand; G.strokeStyle = '#050407'; if (rand) G.strokeText(z, x, y); G.fillStyle = f; G.fillText(z, x, y); };
function schild() { G.font = '700 34px "Liberation Mono", monospace'; G.textAlign = 'left'; const s = 'FULL STORY', b = G.measureText(s).width; G.fillStyle = 'rgba(8,8,11,.62)'; G.beginPath(); G.roundRect(48, 150, b + 40, 60, 8); G.fill(); G.fillStyle = '#ff3b30'; G.textBaseline = 'middle'; G.fillText(s, 68, 182); }
function untertitel(t) { const u = plan.unter.find((q) => t >= q.a - .02 && t < q.b); if (!u) return; const p = weich((t - u.a + .05) / .1), T = u.t.replace(/[„“”]/g, '').split(' ').map((x) => x.toLocaleUpperCase('de')); let gr = 82; G.textAlign = 'left'; const ms = (L) => { G.font = `800 ${gr}px Mont`; return L.map((x) => G.measureText(x).width); }, sp = () => gr * .27; let Z = [T.map((_, i) => i)]; let b = ms(T); const br = (z) => z.reduce((s, i) => s + b[i], 0) + sp() * (z.length - 1); if (br(Z[0]) > 940 && T.length > 1) { let best = 1, bm = 1e9; for (let k = 1; k < T.length; k++) { const m = Math.max(br(Z[0].slice(0, k)), br(Z[0].slice(k))); if (m < bm) { bm = m; best = k; } } Z = [Z[0].slice(0, best), Z[0].slice(best)]; } const mx = Math.max(...Z.map(br)); if (mx > 960) { gr *= 960 / mx; b = ms(T); }
  const y0 = H * .79; G.save(); G.translate(W / 2, y0); G.scale(mix(.86, 1, p), mix(.86, 1, p)); Z.forEach((z, j) => { let x = -br(z) / 2; const y = (j - (Z.length - 1) / 2) * gr * 1.12 + gr * .36; for (const i of z) { text(T[i], x, y, gr, i === u.rot ? '#ff2f2a' : '#ffffff'); x += b[i] + sp(); } }); G.restore(); }
// ------------------------------------------------------------ Bild zeichnen
const wo = (t) => { let i = SCH.length - 1; while (i > 0 && SCH[i].a > t + 1e-4) i--; return SCH[i]; }; let letzter = '';
X.leer = () => { X.FIG.forEach((s) => (X.obj(s).visible = false)); X.REQ.forEach((r) => (r.visible = false)); ich.obj.visible = true; X.H.neu(); };
function stelle(t) { const s = wo(t); X.leer(); if (!s.fn) return [s, null]; const uu = cl((t - s.a) / (s.b - s.a)); s.fn(t, uu, s); X.leer(); const r = s.fn(t, uu, s) || {}, w = X.ORTE[r.ort]; if (w) { for (const o of [ich.obj, handy, ...X.FIG.map(X.obj), ...X.REQ, ...X.LICHT]) if (o.parent !== w.s) w.s.add(o); if (!r.selbst) w.zeit?.(t); r.nach?.(w); const [na, fe] = w.kam || [.03, 90]; if (KAM.near !== na || KAM.far !== fe) { KAM.near = na; KAM.far = fe; } KAM.updateProjectionMatrix(); if (w.sicht && !w.auto) w.sicht(KAM); } return [s, r, w]; }
window.spieler = { k: ich.sp, ...Object.fromEntries(Object.entries(X.S).filter(([, q]) => q instanceof Spieler)) };
window.probe = (nr) => { const [s, r] = stelle(nr / plan.fps); return [s.i, r ? Object.entries(window.spieler).filter(([n, q]) => n === 'k' || q.f.obj.visible) : null, handy.visible ? handy : null]; };
X.zeichne = (w, look) => { if (look !== letzter) { ma.look(LOOKS[look]); letzter = look; } ma.zeichne(w.s, KAM, 0); return ma.r.domElement; };
window.bildAt = (nr) => { const t = nr / plan.fps, [s, r, w] = stelle(t); G.globalAlpha = 1; G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
  if (w && !(r.schwarz >= 1)) { const lk = r.look || 'haus'; if (lk !== letzter) { ma.look(LOOKS[lk]); letzter = lk; } ma.zeichne(w.s, KAM, t); G.drawImage(ma.r.domElement, 0, 0, W, H); if (r.unschaerfe) { G.globalAlpha = .5; for (const d of [-1, 1]) G.drawImage(O, d * r.unschaerfe * 14, d * r.unschaerfe * 6, W, H); G.globalAlpha = 1; } if (r.farbe) { G.fillStyle = r.farbe; G.fillRect(0, 0, W, H); } if (r.schwarz > 0) { G.fillStyle = `rgba(0,0,0,${r.schwarz})`; G.fillRect(0, 0, W, H); } }
  else if (!w) { G.fillStyle = '#223'; G.fillRect(0, 0, W, H); G.textAlign = 'center'; text(s.bild, W / 2, 800, 60, '#889'); }
  if (t >= E.ende_tafel) { G.fillStyle = '#000'; G.fillRect(0, 0, W, H); const k = cl((t - E.ende_tafel) / .5); G.globalAlpha = k; G.font = '800 150px Mont'; G.textAlign = 'left'; const a = G.measureText('THE ').width, b = G.measureText('END').width; text('THE ', W / 2 - (a + b) / 2, 1000, 150, '#fff', 0); text('END', W / 2 - (a + b) / 2 + a, 1000, 150, '#e3241d', 0); G.globalAlpha = 1; } else { schild(); untertitel(t); } };
window.jpg = () => O.toDataURL('image/jpeg', .95).slice(23); window.schnitte = SCH.map((q) => q.a); window.szenen = SCH.map((q) => [q.a, q.bild]); window.bereit = true;
