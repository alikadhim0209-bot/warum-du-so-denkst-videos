// Ab Folge 11 (ENGINE.md, "Version 4"): macht aus den Optionen eines Shots die Werte fuer Haende, Lider, Klopfen, Ruetteln, Schreiben und Traenen. Alles reine Funktion der Zeit.
require('./fluessig'); const F3 = require('./fahrt'), PROPS = require('./props4'), HA = require('./haende');
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), st01 = (v, a, b) => { const u = cl((v - a) / (b - a)); return u * u * (3 - 2 * u); }, rnd = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
const isKf = v => Array.isArray(v) && Array.isArray(v[0]) && typeof v[0][0] === 'number';
// Lider: jede Figur zu ihren eigenen Zeiten, Abstand 2 bis 6 s (Angst 1 bis 2,5 s), ab und zu doppelt; zu geht schneller als auf
const LID = .16, lid = u => u <= 0 || u >= 1 ? 0 : u < .3 ? st01(u, 0, .3) : u < .4 ? 1 : 1 - st01(u, .4, 1);
function blinzeln(t, seed, angst) { // t = Filmzeit
  const [a, b] = angst ? [1, 2.5] : [2, 6], L = (a + b) / 2, i0 = Math.floor(t / L), sp = b - a; let r = 0; // ein Schlag je Feld der Laenge L, so verschoben, dass die Abstaende zwischen a und b liegen
  for (let i = i0 - 1; i <= i0 + 1; i++) { const z = (i + .5 + (rnd(i, seed) - .5) * sp / (2 * L)) * L; r = Math.max(r, lid((t - z) / LID)); if (rnd(i, seed + 9) < .17) r = Math.max(r, lid((t - z - .24) / LID)); }
  return r;
}
// Klopfen: Zeiten der Schlaege -> Abstand der Knoechel vom Ziel (Einheiten) und Knick im Handgelenk. Ruhe = 2 cm davor
function klopfweg(L, t, ruhe) {
  const c = 4 / 1.02; let weg = ruhe, kn = 0; for (let i = 0; i < L.length; i++) { const u = t - L[i], vor = i ? Math.min(.13, (L[i] - L[i - 1]) * .55) : .2, h = 9;
    if (u < -vor || u > .4) continue; if (u < -.05) { const k = st01(u, -vor, -.05); weg = ruhe + (h - ruhe) * k; kn = -20 * k; } else if (u < 0) { const k = (u + .05) / .05; weg = h * (1 - k * k); kn = -20 + 34 * k * k; } else { const nx = L[i + 1] !== undefined ? L[i + 1] - L[i] : 9, k = 1 - Math.exp(-u * 13); if (u < Math.max(.05, nx - Math.min(.13, nx * .55))) { weg = (nx < 1 ? 4 : ruhe) * k; kn = 14 * (1 - k); } } }
  return { weg: weg * c, knick: kn };
}
// Ruetteln: h = Weg der Klinke -1..1, k = der Koerper kommt eine Winzigkeit spaeter nach
function rucken(t, n) { const f = u => Math.sin(u * 27.5) * .8 + Math.sin(u * 41 + 1.3) * .3 + Math.sin(u * 6.1) * .15; return { n, h: f(t) * n, k: f(t - .055) * n, kopf: f(t - .11) * n }; }
// Schreiben: Feder wandert in kleinen Schleifen nach rechts, hebt zwischen den Woertern ab. u = 0..1 Fortschritt
function feder(u, t) { const w = 3, i = Math.min(w - 1, Math.floor(u * w)), v = u * w - i, auf = v > .84 ? Math.sin((v - .84) / .16 * Math.PI) : 0, an = u > 0 && u < 1; return { x: (u - .5) * 46, y: an ? (1 - Math.min(1, auf * 2)) * (Math.sin(t * 23) * 2.6 + Math.sin(t * 13.7 + 1) * 1.7) - auf * 7 : u >= 1 ? -8 : -5, ab: an && auf < .1 }; }

function vorbereiten(k, o, sp, st, q) {
  const { p3, p, s, dx, dy, tt, num, hold } = q, seed = sp.seed || 1, B = q.B, fl = o.flip ? -1 : 1;
  st.lidschlag = st.freezeFace || st.noblink ? 0 : blinzeln((k.shot ? k.shot.t0 : 0) + tt, seed, /scared|shocked|panik/.test(String(st.emo)));
  if (hold) { st.held = {}; for (const S of ['L', 'R', 'B']) if (hold[S]) { const h = hold[S], ho = typeof h === 'string' ? {} : { ...h }, nm = typeof h === 'string' ? h : h.p; for (const i of ['rot', 'dreht', 'knick', 's', 'x', 'y', 'k', 'auf']) if (isKf(ho[i])) ho[i] = q.kf(ho[i], tt); const G = HA.griffVon(nm) || HA.TRAGEN[nm] || {}, bild = G.p === undefined ? nm : G.p; st.held[S] = { nm, ho, mal: bild === null ? null : (c, i) => PROPS.draw(c, bild, { inHand: 1, ...ho, ...i }, tt) }; }
    if (st.held.B && !(require('./rig2').V4[st.arms] || {}).trag) { const T = HA.TRAGEN[st.held.B.nm]; if (T) st.arms = { paket: 'paket_tragen', hut: 'hut_halten' }[T.p || st.held.B.nm] || (T.p === 'brett' || st.held.B.nm === 'brett' ? 'tuer_tragen' : 'paket_tragen'); } }
  if (st.arms === 'unterschreiben' && st.held && st.held.R && st.held.R.nm === 'stift') st.arms = 'unterschreibenR'; // Linkshaender: Stift in hold.R
  if (st.held && /^unterschreiben/.test(st.arms)) for (const S of ['L', 'R']) if (st.held[S] && !st.held[S].ho.lage && /klemmbrett|zettel/.test(st.held[S].nm)) Object.assign(st.held[S].ho, { lage: 'liegt', s: (st.held[S].ho.s || 1) * 1.45 });
  // greif: Welt- oder Bildpunkt -> Figurkoordinaten
  if (o.greif) { st.greif = {}; for (const S of ['L', 'R', 'B']) if (o.greif[S]) { const g = o.greif[S], G = g && !Array.isArray(g) && typeof g === 'object' ? g : k.q3 ? { welt: g } : { px: g }; let P; if (G.welt !== undefined) { const w = F3.projekt(k.q3.kam, F3.ortWelt(k, G.welt, tt)); P = [w.x, w.y]; } else P = isKf(G.px) ? q.kf(G.px, tt) : G.px;
    const nei = p3 ? p3.nei : 0, ys = p3 ? p3.ys : 1, a = P[0] - p.x - dx, b = P[1] - p.y, x = a * Math.cos(nei) + b * Math.sin(nei), y = -a * Math.sin(nei) + b * Math.cos(nei); st.greif[S] = { p: [x / s * fl + (G.x || 0), (y - dy) / (s * ys) + (G.y || 0)], k: cl(G.k === undefined ? 1 : num(G.k, 1)), hinten: G.hinten, streck: G.streck, ab: S === 'B' ? G.ab || [7, 3] : null }; } }
  if (o.klopfen !== undefined || /^klopfen_an/.test(st.arms)) { const L = Array.isArray(o.klopfen) ? { [/L$/.test(st.arms) || /N$/.test(st.arms) && Math.sin((Array.isArray(o.dreh) ? q.kf(o.dreh, tt) : o.dreh || 0) * Math.PI / 180) > 0 || /F$/.test(st.arms) && Math.sin((Array.isArray(o.dreh) ? q.kf(o.dreh, tt) : o.dreh || 0) * Math.PI / 180) < 0 ? 'L' : 'R']: o.klopfen } : o.klopfen || {}; st.klopf = {}; for (const S of ['L', 'R']) if (L[S]) st.klopf[S] = klopfweg(L[S], tt, o.abstand === undefined ? 2 : num(o.abstand, 2)); }
  const ru = o.ruetteln === undefined ? (st.arms === 'ruetteln' && !st.noidle ? 1 : 0) : num(o.ruetteln === true ? 1 : o.ruetteln, 0); if (ru > .001) { const r = st.ruck = rucken(tt, ru); st.lean += r.k * 3.2; st.tilt += r.kopf * -6; st.pitch += r.kopf * .12; st.hx = (st.hx || 0) + r.k * 4; st.squash = (st.squash || 0) + Math.abs(r.k) * .012; }
  if (/^unterschreiben/.test(st.arms) || o.schreiben !== undefined) { const w = o.schreiben || [0, 1.6], v = feder(cl((tt - w[0]) / (w[1] - w[0])), tt); st.federX = v.x; st.federY = v.y; if (st.held) for (const S of ['L', 'R']) if (st.held[S] && st.held[S].ho.lage === 'liegt' && st.held[S].ho.name === undefined) st.held[S].ho.name = cl((tt - w[0]) / (w[1] - w[0])); }
  st.traenen = o.traenen === undefined ? undefined : cl(num(o.traenen, 0)); st.traenenO = o.traenen; st.stufe = o.stufe; st.bein = o.bein; if (o.haarschwung !== undefined) st.schwH = (st.schwH || 0) + num(o.haarschwung, 0); if (st.traenen !== undefined) st.traene = require('./fluessig').traenenstand(o.traenen, tt, seed, q.kf, isKf);
}
// Sprung mit echter Schwerkraft: von, bis = Weltpunkte [x, y, z] (oder Bildpunkte), hoch = Meter ueber dem hoeheren Punkt. Ergibt { welt, t1, spitze } (welt: Keyframes fuer die Option `welt`)
function sprung(t0, von, bis, hoch = .15, g = 9.81) { const z0 = von[2] || 0, z1 = bis[2] || 0, H = Math.max(z0, z1) + Math.max(.001, hoch), v = Math.sqrt(2 * g * (H - z0)), T = v / g + Math.sqrt(2 * (H - z1) / g), n = Math.ceil(T * 60), L = [[t0, von]]; for (let i = 1; i <= n; i++) { const t = T * i / n, u = i / n; L.push([t0 + t, [von[0] + (bis[0] - von[0]) * u, von[1] + (bis[1] - von[1]) * u, i === n ? z1 : z0 + v * t - g * t * t / 2], 'lin']); } return { welt: L, t1: t0 + T, spitze: t0 + v / g }; }
module.exports = { vorbereiten, blinzeln, lid, klopfweg, rucken, feder, sprung };
