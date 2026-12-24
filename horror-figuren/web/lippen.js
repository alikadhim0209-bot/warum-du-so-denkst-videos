// Mundbewegung beim Sprechen. lippen(woerter, t) -> null (schweigt) oder Muskelwerte {kiefer, spitz, vor, breit, spalt, press, unterlippe, oberlippe, laut}
// woerter = [{a, b, l:[Buchstaben], s:Betonung}] nach Zeit sortiert. laut = wie stark gesprochen wird: blendet vor dem Satz ein und in Pausen aus.
// Weg: Buchstaben -> deutsche Laute mit Dauer -> eine Lautkette je Figur -> jeder Muskel gleitet mit eigener Traegheit von Laut zu Laut; Lippenschluss (m b p) und f/w liegen als Fenster darueber.
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
// Laut: [Dauergewicht, Kiefer, Lippenrundung, breit, Spalt]; Rundung/breit null = richtet sich nach den Nachbarlauten. Grossbuchstabe = langer Selbstlaut, @ = Murmel-e, 6 = Endungs-er, C = ich-Laut, X = ach-Laut, S = sch, N = ng
const LAUT = {
  A: [2, .43, 0, .06, .05], a: [1.35, .40, 0, .05, .05], Ä: [1.9, .33, 0, .16, .1], ä: [1.2, .29, 0, .12, .1], E: [1.9, .19, 0, .30, .2], e: [1.2, .29, 0, .12, .1], I: [1.8, .11, 0, .42, .25], i: [1.05, .15, 0, .22, .18], O: [2, .22, .72, 0, 0], o: [1.3, .32, .48, 0, 0], U: [1.9, .10, .88, 0, 0], u: [1.1, .14, .68, 0, 0], Ö: [1.9, .19, .72, 0, 0], ö: [1.2, .26, .52, 0, 0], Ü: [1.9, .10, .82, 0, 0], ü: [1.1, .14, .64, 0, 0],
  '@': [.7, .14, null, null, .08], 6: [.85, .20, null, null, .03], s: [.95, .045, null, .16, .42], S: [1.05, .07, .55, 0, .15], C: [.85, .08, null, .16, .25], X: [.9, .16, null, null, .05], t: [.6, .08, null, null, .18], n: [.7, .09, null, null, .15], l: [.65, .16, null, null, .08], r: [.55, .15, null, null, .05], k: [.65, .13, null, null, .06], N: [.75, .13, null, null, .06], h: [.45, null, null, null, .03], j: [.6, .10, null, .25, .2], m: [.8, .02, null, null, 0], p: [.75, .02, null, null, 0], f: [.9, .05, null, null, 0], w: [.65, .06, null, null, 0],
};
const VOK = /[AaÄäEeIiOoUuÖöÜü@6]/, LANG = { a: 'A', ä: 'Ä', e: 'E', i: 'I', o: 'O', u: 'U', ö: 'Ö', ü: 'Ü', y: 'Ü' }, KLEIN = new Set('ich du er sie es wir ihr der die das den dem des ein eine einen einem einer und oder in im am an auf zu zum zur mit von vom bei für ist bin war hat hab dass wenn als wie so da mir mich dir dich sich uns nur aber noch schon man'.split(' '));
// Buchstabenfolge -> Laute [{p, voll 0..1 (Silbengewicht)}]
export function laute(s) {
  s = s.toLowerCase().replace(/[éèê]/g, 'e').replace(/[àáâ]/g, 'a').replace(/[^a-zäöüß]/g, ''); const L = [], klein = KLEIN.has(s), V = 'aeiouäöüy', vok = (c) => !!c && V.includes(c), vor = /^(ge|be|ver|zer|er|ent|emp|miss)(?=[^aeiouäöü]*[aeiouäöü])/.exec(s), echt = !/^(gest(ern|e)|gegen|bei|erst|ers|geh|geb|gel[bd]|best|ern|erb|erd)/.test(s), vn = vor && echt && s.length > vor[0].length + 2 ? vor[0].length : 0, pre = echt && /^(ge|be|ver|zer|er|ent|auf|aus|ab|an|ein|vor|zu|um|mit|nach|hin|her|unter|über)(?=s[tp])/.exec(s), sil = new Set([0, pre ? pre[0].length : 0]);
  let i = 0; const dazu = (p, n, roh) => { L.push({ p, i, roh }); i += n; };
  while (i < s.length) {
    const r = s.slice(i), c = s[i], n1 = s[i + 1], z = s[i - 1]; let m;
    if (vok(c)) {
      if ((m = /^(ei|ai|ey|ay)/.exec(r))) { L.push({ p: 'a', i, di: 1 }); L.push({ p: 'i', i, di: 2 }); i += 2; } else if (/^au/.test(r)) { L.push({ p: 'a', i, di: 1 }); L.push({ p: 'u', i, di: 2 }); i += 2; } else if (/^(eu|äu)/.test(r)) { L.push({ p: 'o', i, di: 1 }); L.push({ p: 'ü', i, di: 2 }); i += 2; }
      else if (/^ie/.test(r)) dazu('I', s[i + 2] === 'h' ? 3 : 2); else if (/^(aa|ee|oo)/.test(r)) dazu(LANG[c], 2); else if (n1 === 'h') dazu(LANG[c], 2);
      else if (i > 0 && c === 'e' && r === 'er') dazu('6', 2); else if (i > 0 && /^e(rn|rs|rt|ren)?$/.test(r) && r !== 'e' && L.some((x) => VOK.test(x.p))) dazu('6', 2); else if (i > 0 && c === 'e' && (/^e([nlmst]{0,2}|nd|nde|nden|nder|lnd?|ns)$/.test(r) || /^e[nl][^aeiouäöün]/.test(r)) && L.some((x) => VOK.test(x.p))) dazu('@', 1); else if (vn && c === 'e' && i < vn) dazu(s[i + 1] === 'r' ? '6' : '@', s[i + 1] === 'r' ? 2 : 1);
      else { const K = /^[^aeiouäöüy]*/.exec(s.slice(i + 1))[0], kurz = K.length > 1 && !/^(ß|[bdgptk][lr])/.test(K) && !(K === 'ch' && (c === 'u' || /^(ho|sprac|na)ch/.test(s))) || (klein && K.length === 1) || /^(ck|x|sch|ng)/.test(K); dazu(kurz ? (c === 'y' ? 'ü' : c) : LANG[c], 1); }
      continue;
    }
    if (c === n1 || c === 'h' && vok(z) && i !== vn && !pre) { i++; continue; }   // Doppelbuchstabe = ein Laut, Dehnungs-h stumm
    if (/^tsch/.test(r)) { L.push({ p: 't', i }); dazu('S', 4); } else if (/^sch/.test(r)) dazu('S', 3); else if (/^chs/.test(r) && z !== undefined) { L.push({ p: 'k', i }); dazu('s', 3); } else if (/^ch/.test(r)) dazu(i === 0 ? (/^ch[raol]/.test(r) ? 'k' : 'C') : /[aou]/.test(z) && !/(eu|äu)$/.test(s.slice(0, i)) ? 'X' : 'C', 2);
    else if (/^ck/.test(r)) dazu('k', 2); else if (/^ph/.test(r)) dazu('f', 2); else if (/^qu/.test(r)) { L.push({ p: 'k', i }); dazu('w', 2); } else if (/^(tz|ts)/.test(r)) { L.push({ p: 't', i }); dazu('s', 2); } else if (c === 'z') { L.push({ p: 't', i }); dazu('s', 1); } else if (c === 'x') { L.push({ p: 'k', i }); dazu('s', 1); }
    else if (/^s[tp]/.test(r) && sil.has(i)) dazu('S', 1); else if (/^(dt|th)/.test(r)) dazu('t', 2); else if (/^ng/.test(r) && !(vn && i < vn)) dazu('N', 2); else if (/^nk/.test(r)) dazu('N', 1); else if (r === 'g' && z === 'i') dazu('C', 1);
    else if (c === 'r' && z && vok(z) && !vok(n1)) dazu('6', 1); else dazu({ ß: 's', b: 'p', d: 't', g: 'k', q: 'k', c: 'k', v: 'f' }[c] || c, 1);
  }
  // Betonung: erste volle Silbe (nach ge-, be-, ver- ...), Fremdwort-Endungen hinten; der Rest viel kleiner
  const K = L.filter((x) => VOK.test(x.p) && !'@6'.includes(x.p) && x.di !== 2), hi = /(ion|tät|ieren|iert|ei|ell|ant|ent)$/.test(s) && K.length > 1 && !vn && s.length > 5 || /^(zur|zus|warum|woh|vorbei|allein|sofort|vielleicht|hera|herei|hina|hinei|da[bdfhmnrvz]|hallo)/.test(s) && K.length > 1 ? /ieren$|iert$/.test(s) ? K.findLast((x) => x.p === 'I') : /^zusam/.test(s) ? K[1] : K[K.length - 1] : K[0]; let akz = 0; for (const x of L) { if (x.di === 2) { x.voll = akz; continue; } if (VOK.test(x.p)) akz = klein ? .45 : x === hi ? 1 : '@6'.includes(x.p) ? .3 : .55; x.voll = akz; } return L;
}
const BAHN = { kiefer: [.078, .012], spitz: [.080, .050], breit: [.075, .03], spalt: [.055, 0] }, NULL = { kiefer: 0, spitz: 0, breit: 0, spalt: 0 }, MERK = new WeakMap(), LUECKE = .25;
// ganze Rede einmal in eine Lautkette umrechnen
function kette(W) {
  const n = W.length, id = n + '|' + W[0]?.a + '|' + W[n - 1]?.b, alt = MERK.get(W); if (alt && alt.id === id) return alt; const S = [], zu = [], fl = [], an = [];
  const ordnen = (x, k) => { const [, kf, r, b, sp] = LAUT[x.p], vo = VOK.test(x.p), kk = vo ? (.5 + .5 * x.voll) * k : .8 + .2 * k, form = vo && !'@6'.includes(x.p) ? .72 + .28 * x.voll * Math.min(k, 1.1) : 1; return { kiefer: kf === null ? null : kf * kk, spitz: r === null ? null : r * mix(form, 1, .6), breit: b === null ? null : b * form, spalt: sp }; };
  const genau = W.some((w) => w.p?.length);
  W.forEach((w, wi) => {
    if (w.p?.length) {   // gemessen
      const s = w.s || 0, kraft = .80 + .27 * Math.min(s, 1) + .55 * cl(s - 1), v0 = S.length ? S[S.length - 1].b : -1e9, A = w.p[0][1], E = w.p[w.p.length - 1][2];
      if (A - v0 >= LUECKE) { const h = Math.min(.30, A - v0 - .04); S.push({ a: A - h, b: A, atem: 1, T: { kiefer: h > .2 ? .07 : .03, spitz: null, breit: null, spalt: .05 }, pause: 1 }); an.push([A - h, E]); } else { if (A - v0 > .025) S.push({ a: v0, b: A, T: { kiefer: null, spitz: null, breit: null, spalt: .05 }, bruecke: 1 - .85 * weich((A - v0 - .04) / .12) }); an[an.length - 1][1] = E; }
      for (const [p, a, b, v = .8] of w.p) { const T = ordnen({ p, voll: VOK.test(p) ? cl(v, .15, 1) : 1 }, kraft), vo = VOK.test(p); if (vo && b - a > .22) { const m = a + Math.min((b - a) * .5, .3); S.push({ a, b: m, p, T }); S.push({ a: m, b, p, T: { ...T, kiefer: T.kiefer * .8, spitz: T.spitz && T.spitz * .92 }, sink: cl((b - a) / .22, 1, 2.4) }); } else S.push({ a, b, p, T });
        if (p === 'm') zu.push([a, b]); if (p === 'p') zu.push([a, a + (b - a) * .72]); if ('fw'.includes(p)) fl.push([a, b, p === 'f' ? 1 : .8]); }
      return;
    }
    const P = laute([...(w.l || [])].join('')), s = w.s || 0; if (!P.length) return;
    // Zeitplaene dehnen das letzte Wort oft bis zum naechsten Satz: laenger, als seine Laute brauchen, redet der Mund nicht (gerufene Woerter duerfen laenger)
    const b = Math.min(w.b, w.a + (s > 1 ? .2 : .09) + (s > 1 ? .22 : .13) * P.reduce((x, y) => x + LAUT[y.p][0], 0)), e = W[wi + 1] ? Math.min(Math.max(b, w.a + .06), Math.max(W[wi + 1].a, w.a + .03)) : Math.max(b, w.a + .08), letzt = !W[wi + 1] || W[wi + 1].a - e >= LUECKE, v0 = S.length ? S[S.length - 1].b : -1e9;
    if (w.a - v0 >= LUECKE) { const h = Math.min(.34, w.a - v0 - .04); S.push({ a: w.a - h, b: w.a, atem: 1, T: { kiefer: h > .2 ? .085 : .04, spitz: null, breit: null, spalt: .06 }, pause: 1 }); an.push([w.a - h, e]); } else { if (w.a - v0 > .012) S.push({ a: v0, b: w.a, T: { kiefer: null, spitz: null, breit: null, spalt: .06 }, bruecke: 1 - .55 * weich((w.a - v0 - .06) / .18) }); an[an.length - 1][1] = e; }
    const kraft = .74 + .27 * Math.min(s, 1) + .55 * cl(s - 1), G = P.map((x, j) => { let g = LAUT[x.p][0]; if (x.di) g = x.di === 1 ? 1.25 : .85; if (VOK.test(x.p)) g *= .72 + .42 * x.voll * (s ? 1.12 : .9); if (letzt && j >= P.length - 2) g *= 1.2; return g; }), sum = G.reduce((x, y) => x + y, 0), lang = (e - w.a) / sum;
    // sehr gedehntes Wort: die Dehnung liegt auf dem betonten Selbstlaut, nicht auf den Mitlauten
    if (lang > .105) { const j = P.reduce((q, x, j) => (VOK.test(x.p) && (q < 0 || x.voll > P[q].voll) ? j : q), -1); if (j >= 0) G[j] += (e - w.a) / .105 - sum; } const sm = G.reduce((x, y) => x + y, 0); let z = w.a;
    P.forEach((x, j) => { const [, k, r, b, sp] = LAUT[x.p], d = (e - w.a) * G[j] / sm, vo = VOK.test(x.p), kk = vo ? (.5 + .5 * x.voll) * kraft : .8 + .2 * kraft, form = vo && !'@6'.includes(x.p) ? .72 + .28 * x.voll * Math.min(kraft, 1.1) : 1; const T = { kiefer: k === null ? null : k * kk, spitz: r === null ? null : r * mix(form, 1, .6), breit: b === null ? null : b * form, spalt: sp };
      if (vo && d > .19) { S.push({ a: z, b: z + Math.min(d * .5, .3), p: x.p, T }); S.push({ a: z + Math.min(d * .5, .3), b: z + d, p: x.p, T: { ...T, kiefer: T.kiefer * .70, spitz: T.spitz && T.spitz * .88 }, sink: cl(d / .19, 1, 2.8) }); } else S.push({ a: z, b: z + d, p: x.p, T }); if ('mp'.includes(x.p)) zu.push([z, z + d]); if ('fw'.includes(x.p)) fl.push([z, z + d, x.p === 'f' ? 1 : .75]); z += d; });
  });
  // offene Werte: Mitlaute uebernehmen Rundung und Breite von den Nachbarn, mehr vom folgenden Laut (die Lippen sind schon unterwegs)
  for (const q in BAHN) S.forEach((x, i) => { if (x.T[q] !== null) return; let l = 0, r = 0, dl = 9, dr = 9; for (let j = i - 1; j >= 0 && !S[j + 1].pause; j--) if (S[j].T[q] !== null && !S[j].leih?.[q] && !S[j].pause) { l = S[j].T[q]; dl = x.a - S[j].b; break; } if (!x.atem || q === 'spitz') for (let j = i + 1; j < S.length && !S[j].pause; j++) if (S[j].T[q] !== null) { r = S[j].T[q]; dr = S[j].a - x.b; break; } const gl = weich(1 - dl / .22) * .42, gr = weich(1 - dr / .26) * .58; (x.leih ||= {})[q] = 1; x.neu = { ...x.neu, [q]: x.atem ? r * .3 : q === 'kiefer' ? (dl > 8 && dr > 8 ? .08 : (l * gl + r * gr) / Math.max(gl + gr, .3) * (x.bruecke || .85)) : (l * gl + r * gr) / Math.max(gl + gr, .55) }; });
  for (const x of S) if (x.neu) Object.assign(x.T, x.neu);
  // Kanten: gedehnte Selbstlaute sinken langsam ab (sink); an jeder Grenze gleitet der Wert zum naechsten; vor und nach Pausen langsamer
  const K = []; let vor = NULL; S.forEach((x, i) => { const y = S[i - 1]; if (y && x.a - y.b > .02) { K.push({ t: y.b, T: NULL, w: 2.1 }); vor = NULL; } K.push({ t: x.a, T: x.T, w: x.atem ? 2 : x.sink || 1 }); }); if (S.length) K.push({ t: S[S.length - 1].b, T: NULL, w: 2.1 });
  const r = { id, S, K, zu, fl, an, genau }; MERK.set(W, r); return r;
}
// Fenster 0..1..0; haelt mindestens halt Sekunden, damit bei 24 Bildern/s immer ein Bild ganz zu ist
const fenster = (L, t, halt, auf, ab) => { let g = 0; for (const [a, b, k = 1] of L) { if (a - 1 > t) break; if (b + 1 < t) continue; const m = (a + b) / 2, h = Math.max(b - a, halt) / 2; g = Math.max(g, k * (t < m ? weich((t - m + h + auf) / auf) : weich((m + h + ab - t) / ab))); } return g; };
// Gemessene Laute (film/laute.py): w.p = [[Laut, a, b, Lautstaerke], ...]. Dann wird nichts geschaetzt, jede Mundform liegt genau auf ihrem Laut.
export function lippen(W, t) {
  if (!W.length) return null; const { K, zu, fl, an, genau } = kette(W), eng = genau ? .70 : 1; let laut = 0; for (const [a, b] of an) if (t > a - .2 && t < b + .4) laut = Math.max(laut, weich((t - a + .12) / .22) * weich((b + .34 - t) / .3)); if (laut <= 0) return null;
  const r = { vor: 0, press: 0, unterlippe: 0, oberlippe: 0, laut }; let i0 = 0, hi = K.length; while (i0 < hi) { const m = (i0 + hi) >> 1; if (K[m].t < t - .45) i0 = m + 1; else hi = m; }
  for (const q in BAHN) { const w = BAHN[q][0] * eng, vh = BAHN[q][1] * (genau ? .8 : 1) + (genau ? .010 : 0); let x = i0 ? K[i0 - 1].T[q] : 0; for (let i = i0; i < K.length && K[i].t < t + .45; i++) x += (K[i].T[q] - (i ? K[i - 1].T[q] : 0)) * weich(.5 + (t + vh - K[i].t) / (2 * w * K[i].w)); r[q] = x; }
  // Lippenschluss und Unterlippe an den Zaehnen
  const g = genau ? fenster(zu, t, .044, .050, .045) : fenster(zu, t, .046, .062, .075), f = (genau ? fenster(fl, t, .046, .055, .05) : fenster(fl, t, .046, .065, .07)) * (1 - g); r.kiefer = r.kiefer * (1 - g) * (1 - .85 * f) + .095 * f; r.spalt *= (1 - g) * (1 - .6 * f); r.breit *= 1 - .5 * g; r.spitz *= 1 - .25 * g - .45 * f; r.press = .62 * g; r.unterlippe = .42 * f; r.vor = .62 * r.spitz * (1 - g); return r;
}
