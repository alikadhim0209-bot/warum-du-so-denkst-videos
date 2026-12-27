#!/usr/bin/env node
/* Ausschnitte fuer die Hochformat-Teile aus den Szenen ablesen (wo sind die Koepfe, wer spricht), ohne Bilder zu rechnen.
   V2=1 [KAMERAS=ordner] node engine/fokus.js <folge> <ziel.json>
   KAMERAS: Ordner mit <fahrt>/fahrt.json, falls build/fahrten geraeumt ist (NUR_KAMERA=ordner python3 sets/<set>.py --view a --fahrt alle).
   Ergebnis wie uebergabe/<epNN>/fokus_*.json: x = Mitte des 9:16-Ausschnitts, "ganz" = fast ganzes Bild. */
const fs = require('fs'), path = require('path'), C = require('./core'), F3 = C.F3; const [, , EP, ZIEL] = process.argv;
const KAM = process.env.KAMERAS, norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const kam = k => { const v = norm(k.ziel.map((z, i) => z - k.pos[i])), r = norm(kreuz(v, [0, 0, 1])), u = kreuz(v, r); return [...k.pos, ...r, ...u, ...v, k.linse / 36 * C.W]; };
const FA = new Map(), fahrt = n => { if (!FA.has(n)) { const f = [path.join(C.ROOT, 'build/fahrten', n, 'fahrt.json'), KAM && path.join(KAM, n, 'fahrt.json')].find(f => f && fs.existsSync(f)); FA.set(n, f ? Object.assign(JSON.parse(fs.readFileSync(f)), { name: n, dir: path.dirname(f) }) : null); } return FA.get(n); };
const bei = (F, u) => { const S = F.stuetzen.filter(s => s.u >= 0 && !s.nur_bild).sort((a, b) => a.u - b.u); let i = 0; while (i + 2 < S.length && u > S[i + 1].u) i++; const a = S[i], b = S[i + 1] || a, q = b === a ? 0 : C.clamp((u - a.u) / (b.u - a.u)), m = (x, y) => x + (y - x) * q; return kam({ pos: a.pos.map((v, j) => m(v, b.pos[j])), ziel: a.ziel.map((v, j) => m(v, b.ziel[j])), linse: m(a.linse, b.linse) }); };
F3.setzen = () => { };
const weg = (w, t, d) => { if (typeof w === 'number') return w; if (!w) w = [0, 1]; if (!Array.isArray(w[0])) return w[0] + (w[1] - w[0]) * C.clamp(t / d); if (t <= w[0][0]) return w[0][1]; for (let i = 1; i < w.length; i++) if (t < w[i][0]) return w[i - 1][1] + (w[i][1] - w[i - 1][1]) * (t - w[i - 1][0]) / (w[i][0] - w[i - 1][0]); return w[w.length - 1][1]; };
const E = C.loadEpisode(EP), aus = []; let ohne = 0;
for (const s of E.shots) {
  const e = { kap: s.ch.id, t0: +s.t0.toFixed(3), t1: +s.t1.toFixed(3), x: .5 }; aus.push(e); const F = s.opt.fahrt && fahrt(s.opt.fahrt); if (s.opt.fahrt && !F) { e.ganz = true; ohne++; continue; }
  if (s.opt.fahrt) require('./tuer').anschliessen(s);                       // k.tuer (Version 4), sonst brechen Szenen mit Tueren hier ab
  const fn = s.fn, P = {}; let t = 0, rec = null, n = 0, koepfe = [];
  F3.leer = () => ({ kam: bei(F, rec ? weg(rec.weg !== undefined ? rec.weg : s.opt.weg, t, s.d) : 0), F });
  s.fn = k => { if (!rec) return fn(k); k.t = t; k.T = s.t0 + t; let w = t; for (const [a, b] of rec.freeze) if (t > a) w -= Math.min(t, b) - a; k.wt = Math.max(0, w); E.active = s.ch.lines.find(l => k.T >= l.t0 && k.T < l.t1) || null;
    const act = k.actor; k.actor = function (name, o) { const r = act.call(this, name, o); if (r && r.head) koepfe.push([name, r.head[0], r.head[1], r.r, (E.cast[name] || {}).voice]); return r; }; return fn(k); };
  try {
    s.rec = null; const R0 = C.recOf(E, s); rec = R0; n = Math.max(2, Math.ceil(s.d / .3)); const Z = [];
    for (let i = 0; i < n; i++) { t = s.d * (i + .5) / n; koepfe = []; s.rec = null; C.recOf(E, s); const [cx, cy, z] = F ? F3.kamera2d(C, R0, t, s.d) : C.camAt(R0, t, s.d), l = s.ch.lines.find(l => s.t0 + t >= l.t0 && s.t0 + t < l.t1);
      Z.push({ sp: l && l.sp !== 'N' ? l.sp : null, k: koepfe.map(([m, x, y, r, v]) => ({ m, v, x: (x - cx) * z + 960, y: (y - cy) * z + 540, r: r * z })).filter(q => q.x > -q.r * .3 && q.x < 1920 + q.r * .3 && q.y > -q.r * .5 && q.y < 1080 + q.r * .3) }); }
    s.rec = R0; s.fn = fn;
    const alle = Z.flatMap(z => z.k), gr = Math.max(0, ...alle.map(q => q.r)), sprecher = Z.map(z => z.sp).filter(Boolean), sp = sprecher.length > n * .3 ? sprecher.sort((a, b) => sprecher.filter(v => v === b).length - sprecher.filter(v => v === a).length)[0] : null;
    const eng = L => { if (!L.length) return null; const a = Math.min(...L.map(q => q.x - q.r * .95)), b = Math.max(...L.map(q => q.x + q.r * .95)); return { a, b, m: (a + b) / 2, w: b - a }; };
    const wichtig = eng(alle.filter(q => q.r > gr * .55)), S = sp ? alle.filter(q => q.v === sp) : [], red = eng(S);
    if (!alle.length || gr < 62) e.ganz = true;
    else if (wichtig.w <= 660) e.x = wichtig.m / 1920;
    else if (red && red.w <= 700 && Math.max(...S.map(q => q.r)) > 62) e.x = red.m / 1920;
    else e.ganz = true;
    e.x = +C.clamp(e.x, .16, .84).toFixed(3);
  } catch (f) { e.ganz = true; ohne++; if (process.env.LAUT) console.error(s.id, f.message); }
}
fs.writeFileSync(ZIEL, JSON.stringify(aus)); console.log(EP, aus.length, 'Einstellungen,', aus.filter(e => e.ganz).length, 'ganz,', ohne, 'ohne Kamera oder mit Fehler');
