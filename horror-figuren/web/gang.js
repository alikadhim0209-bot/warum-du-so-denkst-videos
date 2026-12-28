// Gehen, Schleichen, Rennen, Humpeln. gang(weg, t, spieler) -> Lage, Fuesse, Huefte, Armschwung zum Zeitpunkt t (reine Funktion der Zeit)
// punkte: [[x,z],...] = Zwischenpunkte, um etwas herum
// weg = {t0, t1, von:[x,z], nach:[x,z], blick (Endrichtung Grad), start (Anfangsrichtung), richtung (Laufrichtung des Koerpers), schritt (m), breit, art: 'gehen'|'schleichen'|'rennen'|'humpeln', seite (krankes Bein: 'Right'|'Left'), alt 0..1}
import * as THREE from 'three'; const V3 = THREE.Vector3, PI = Math.PI, G = PI / 180, sin = Math.sin, cos = Math.cos, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, weich = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, v = (...a) => new V3(...a);
const wi = (a, c, q) => a + (((c - a + 540) % 360 + 360) % 360 - 180) * q, huegel = (x, a, b, c) => weich((x - a) / (b - a)) * (1 - weich((x - b) / (c - b)));
// Weiche Kurve durch Stuetzstellen [[x, y], ...], schwingt nicht ueber
function kurve(K, x) { const n = K.length - 1; if (x <= K[0][0]) return K[0][1]; if (x >= K[n][0]) return K[n][1]; let i = 0; while (x > K[i + 1][0]) i++; const d = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]), m = (j) => (j === 0 ? d(0) : j === n ? d(n - 1) : d(j - 1) * d(j) <= 0 ? 0 : 2 * d(j - 1) * d(j) / (d(j - 1) + d(j))), h = K[i + 1][0] - K[i][0], u = (x - K[i][0]) / h, w = 1 - u; return K[i][1] * w * w * (1 + 2 * u) + K[i + 1][1] * u * u * (3 - 2 * u) + h * u * w * (w * m(i) - u * m(i + 1)); }
// Alte Leute gehen kuerzer, flacher und leicht gebeugt
const ALT = { hedwig: 1, adele: .8 };
// Gangarten. stuetz = Zeit mit beiden Fuessen am Boden (in Schritten, negativ = Flugphase); ferse = Fusswinkel beim Aufsetzen; ab = Abrollen [Schritte vor dem Abheben, Grad]; luft = Fusswinkel im Schwung (Anteil, Grad); hoch = Abstand der Sohle vom Boden;
// tief/hub/tal = Becken: Absenkung, halber Weg auf und ab, Zeitpunkt des hoechsten Punktes; voraus = Fuss setzt um so viel naeher am Koerper auf; rest = Resttempo des Fusses beim Aufsetzen (kommt spaeter vorn an, das Knie bleibt weich); takt = [Anfangstempo, Schritte bis zum vollen Tempo]
const ART = {
  gehen: { stuetz: .2, ferse: -20, rollt: .17, ab: [[0, 46], [.2, 16], [.56, 0]], luft: [[0, 46], [.12, 53], [.52, 6], [.84, -19], [1, -20]], hoch: [[0, 0], [.3, .035], [.62, .022], [.85, .03], [1, 0]], tief: .018, hub: .018, tal: .54, voraus: .06, seit: .40, huefte: 5.5, kipp: 2.2, dreh: 5, nick: 2.6, arm: .72, ellbogen: .12, spaet: .05, wieg: .08, takt: [.72, 1.5], breit: .58 },
  schleichen: { stuetz: .34, ferse: -7, rollt: .3, ab: [[0, 30], [.25, 14], [.7, 0]], luft: [[0, 30], [.15, 34], [.5, 12], [.8, -5], [1, -7]], hoch: [[0, 0], [.4, .075], [.7, .06], [1, 0]], tief: .056, hub: .010, tal: .6, voraus: 0, seit: .5, huefte: 4, kipp: 1.5, dreh: 3, nick: 17, arm: .30, ellbogen: .45, spaet: .1, wieg: .45, takt: [.8, 1.2], breit: .66 },
  rennen: { stuetz: -.3, ferse: -7, rollt: .12, ab: [[0, 56], [.2, 20], [.45, 0]], luft: [[0, 56], [.24, 78], [.55, 30], [.85, -4], [1, -7]], hoch: [[0, 0], [.28, .19], [.55, .13], [.85, .05], [1, 0]], tief: .038, hub: .028, tal: .84, voraus: .28, rest: .8, anlauf: 2.4, seit: .22, huefte: 8, kipp: 3, dreh: 9, nick: 13, arm: 1.05, ellbogen: 1, spaet: .08, wieg: .04, takt: [.5, 2.5], breit: .42 },
  humpeln: { stuetz: .24, ferse: -13, rollt: .17, ab: [[0, 34], [.2, 12], [.55, 0]], luft: [[0, 34], [.12, 38], [.52, 5], [.84, -11], [1, -13]], hoch: [[0, 0], [.3, .028], [.62, .02], [.85, .02], [1, 0]], tief: .030, hub: .014, tal: .56, voraus: 0, seit: .42, huefte: 5, kipp: 2.5, dreh: 4, nick: 5, arm: .45, ellbogen: .3, spaet: .06, wieg: .1, takt: [.75, 1.4], breit: .72 },
};
// Sohle einmal am Netz vermessen: Knoechelhoehe, Ferse, Zehengelenk, Schuhspitze (Abstand vom Knoechel nach vorn)
function sohle(p, s) { if ((p._sohle ||= {})[s]) return p._sohle[s]; const F = p.w0[s + 'Foot'], T = p.w0[s + 'ToeBase'], y0 = F.y; let a = 0, b = 0; for (const o of p.f.netze) { if (!o.skeleton || o.userData.art === 'tusche') continue; const P = o.geometry.attributes.position, si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight, bn = o.skeleton.bones.map((q) => q.name.replace(/mixamorig:?/, '')); if (!si) continue; for (let i = 0; i < P.count; i++) { if (P.getY(i) > .022) continue; let w = 0; for (let q = 0; q < 4; q++) if (bn[si.getComponent(i, q)] === s + 'Foot' || bn[si.getComponent(i, q)] === s + 'ToeBase') w += sw.getComponent(i, q); if (w > .5) { a = Math.min(a, P.getZ(i) - F.z); b = Math.max(b, P.getZ(i) - F.z); } } } if (b - a < .1) { a = -.06; b = .18; } return (p._sohle[s] = { y0, ferse: a, spitze: b, ty: T.y - y0, tz: T.z - F.z }); }
// Knoechel (Hoehe, vor) bei Fusswinkel w, sodass Ferse oder Schuhspitze auf der Stelle am Boden bleibt (Zehen knicken wie in bewegung.js fuss())
function rolle(S, w) { const r = (y, z, a) => [y * cos(a * G) - z * sin(a * G), y * sin(a * G) + z * cos(a * G)]; if (w <= 0) { const [y, z] = r(-S.y0, S.ferse, w); return [-y, S.ferse - z]; } const [jy, jz] = r(S.ty, S.tz, w), [y, z] = r(-S.y0 - S.ty, S.spitze - S.tz, w - Math.min(w * .75, 38)); return [-(jy + y), S.spitze - (jz + z)]; }

// Spielraum nach oben, bis das Bein im Stand gestreckt ist (jede Figur steht verschieden tief im Knie)
const luftOben = (p, bein) => { const q = p.ruhe; return cl(bein * .9965 - (q.Hips.y - .014 + q.LeftUpLeg.y - p.w0.LeftFoot.y), 0, .05); };

// Weg um ein Hindernis herum: weiche Kurve durch von, punkte ..., nach. p(q) = Ort nach q Metern, r(q) = Laufrichtung in Grad
function bogen(w) { if (w._bg) return w._bg; const K = new THREE.CatmullRomCurve3([w.von, ...w.punkte, w.nach].map((q) => v(q[0], 0, q[1])), false, 'centripetal'); K.arcLengthDivisions = 120; const S = K.getLength(); return (w._bg = { S, p: (q) => { const o = K.getPointAt(cl(q / S)), ue = q < 0 ? q : Math.max(0, q - S); return ue ? o.addScaledVector(K.getTangentAt(cl(q / S)), ue) : o; }, r: (q) => { const d = K.getTangentAt(cl(q / S)); return Math.atan2(d.x, d.z) / G; } }); }
// Alles, was fuer den ganzen Weg feststeht
function plan(w, p) {
  const A = ART[w.art] || ART.gehen, vx = w.nach[0] - w.von[0], vz = w.nach[1] - w.von[1], S = w.laenge ?? Math.hypot(vx, vz), dau = w.t1 - w.t0, bein = p.ruhe.LeftLeg.length() + p.ruhe.LeftFoot.length(), ri = w.richtung ?? (S > 1e-3 ? Math.atan2(vx, vz) / G : w.blick ?? w.start ?? 0), mov = Math.atan2(vx, vz) / G, vor = w.laenge ? 1 : cos((mov - ri) * G), alt = w.alt ?? p.art.alt ?? ALT[p.f.nm] ?? 0, h = (i) => { const q = sin(p.s * 12.9898 + i * 78.233) * 43758.5453; return (q - Math.floor(q)) * 2 - 1; }, m = S / dau;
  const lang = { schleichen: cl(.20 + .45 * m, .22, .5), rennen: cl(.46 + .22 * m, .6, 1.3), humpeln: cl(.16 + .36 * m, .2, .55) }[w.art] ?? cl(.17 + .4 * m, .24, .8), L0 = Math.min(w.schritt || lang * (bein / .82) * (1 - .12 * alt) * (1 + .04 * h(1)) * mix(.45, 1, Math.abs(vor)) * (vor < 0 ? 1 + .2 * vor : 1), bein * (w.art === 'rennen' ? 1.7 : 1)), an0 = A.anlauf || 1, N = Math.max(1, Math.round(S / L0 + an0 - 1)), an = Math.min(an0, (N + 1) / 2), L = S / (N + 1 - an);
  return { A, S, N, frei: luftOben(p, bein), L, an, dau, bein, alt, h, ex: vx / Math.max(S, 1e-6), ez: vz / Math.max(S, 1e-6), mov, ri, quer: 1 - vor * vor, ein: cl(A.takt[1] / (N + 1), .05, .5), krank: w.art === 'humpeln' ? (w.seite === 'Left' ? 0 : 1) : -1 };
}
// Zeit -> Schritte: erster und letzter Schritt langsamer, dazwischen gleichmaessig
const takt = (P, u) => { const m = P.A.takt[0], e = P.ein, I = (x) => (x < 1 ? x * x * x - x * x * x * x / 2 : x - .5) * e, F = 1 - (1 - m) * e, f = (q) => m * q + (1 - m) * I(q / e); return (P.N + 1) * (u < .5 ? f(u) : F - f(1 - u)) / F; };
// Schritte -> Koerperweg in Metern: Anlaufen und Anhalten ueber P.an Schritte, dazwischen gleichmaessig
const strecke = (P, ph) => { const E = P.N + 1, I = (q) => { const x = Math.max(0, q) / P.an; return P.an * (x < 1 ? x * x * x - x * x * x * x / 2 : x - .5); }; return P.L * (ph < E / 2 ? I(ph) : E - P.an - I(E - ph)); };
// Fussaufsatz Nr. n: Zeitpunkt (in Schritten). Beim Humpeln kommt das gesunde Bein hastig nach
const tritt = (P, n) => n - (P.krank >= 0 && n > 0 && n <= P.N && n % 2 !== P.krank ? .2 : 0);
// Zeitpunkte aller Fussaufsaetze fuer den Ton: [[t, 'Left'|'Right'], ...]
export function tritte(w, p) { const P = plan(w, p), R = []; for (let n = 1; n <= P.N + 1; n++) { let a = 0, b = 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (takt(P, m) < tritt(P, n)) a = m; else b = m; } R.push([w.t0 + a * P.dau, n % 2 ? 'Right' : 'Left']); } return R; }

export function gang(w, t, p) {
  const bg = w.punkte && bogen(w), P = plan(bg ? { ...w, laenge: bg.S, richtung: 0 } : w, p), { A, N, L, h, alt } = P, E = N + 1, ph = takt(P, cl((t - w.t0) / P.dau));
  if (bg) { P.ri = bg.r(0); P.mov = P.ri; } const riN = (n) => (bg ? bg.r(strecke(P, cl(n, 0, E))) : P.ri); if (bg) P.mov = riN(ph);
  const rot0 = w.start ?? P.ri, rot1 = w.blick ?? riN(E), weit = (a, b) => Math.max(0, Math.abs(wi(0, b - a, 1)) - 70) / 65, da = Math.min(1.2 + weit(rot0, P.ri), E), de = Math.min(1.5 + weit(P.ri, rot1), E), rot = (n) => wi(wi(rot0, riN(n), weich(n / da)), rot1, weich((n - E + de) / de)), yaw = rot(ph);   // grosse Drehungen brauchen mehr Schritte
  const k = weich(ph / .9) * weich((E - ph) / .9), vor = P.S > 1e-3 ? cos((P.mov - yaw) * G) : 0, g = cl(L / P.bein / .79, .3, 1.2), gh = P.S > 1e-3 ? g : .3, b0 = p.art.breit, wo = (q) => (bg ? bg.p(q) : v(w.von[0] + P.ex * q, 0, w.von[1] + P.ez * q));
  // Rumpf: wandert gleichmaessig, eine Spur schneller in der Doppelstuetze
  const s = strecke(P, ph) + L * (A.wieg / (2 * PI) * sin(2 * PI * (ph - .1)) * k + (P.krank >= 0 ? .07 * sin(PI * (ph - .3)) * (P.krank ? -1 : 1) * k : 0)), o = wo(s), r = { ort: [o.x, o.z, yaw], k, ph };
  // Fussstellen (seitwaerts geht der vordere Fuss vor, der andere schliesst auf, nichts kreuzt): Anfang und Ende wie im Stand (volle Breite), unterwegs schmaler
  const quer = (n) => (n <= 0 || n >= N ? 1 : w.breit || mix(A.breit * (1 + .10 * h(2)) + .1 * alt, 1, P.quer)) * b0, laengs = (n) => (n <= 0 ? 0 : n >= N ? P.S : strecke(P, n + .5 - A.voraus)) + L * ((P.krank >= 0 && n > 0 && n < N ? (n % 2 === P.krank ? .08 : -.20) : 0));
  const fuss = (n) => (n >= N ? rot1 : rot(n)), fleck = (n, sg) => { const q = fuss(n) * G, e = quer(n), nach = n > 0 && n < N ? .4 * L * sg * sin(P.mov * G - q) * P.quer : 0; return wo(laengs(n) + nach).add(v(cos(q) * sg * e, 0, -sin(q) * sg * e)); }, aussen = (n, sg) => fuss(n) + sg * (n <= 0 || n >= N ? 3 : 1.5 * h(3) + 2 * alt);
  const winkel = (x, a) => x * (vor > 0 ? vor : (x > 0 ? .25 : .9) * vor) * a, seite = [];
  for (const [sd, sg, odd] of [['Left', 1, 0], ['Right', -1, 1]]) {
    let a = odd ? -1 : 0, c = null; for (let n = odd ? 1 : 2; n <= E; n += 2) { if (ph >= tritt(P, n)) a = n; else { c = n; break; } }
    const S = sohle(p, sd), krank = P.krank === odd ? .55 : 1, ta = a > 0 ? tritt(P, a) : -9, auf = c ? tritt(P, c - 1) + (c === 1 ? .2 : A.stuetz) : 1e9, ende = c === E ? 0 : 1, start = a >= 0 ? 1 : .55 * weich(ph / .2), ga = gh * (1 - .35 * alt); let pos = fleck(a, sg), yw = aussen(a, sg), w0 = 0, luft = 0, q = 0;
    if (ph >= auf) { q = (ph - auf) / (tritt(P, c) - auf); const x = kurve(A.luft, q); w0 = winkel(x, (x > 0 ? (a < 0 ? .55 : 1) : ende) * ga * krank); pos = pos.lerp(fleck(c, sg), c === E ? weich(q * 1.2) : weich(q) - (A.rest || 0) * q * q * (1 - q)); yw = wi(yw, aussen(c, sg), weich(q)); luft = kurve(A.hoch, q) * mix(.6, 1, cl(g)) * (1 - .3 * alt) * (c === E ? 1 - .6 * weich(q * 1.4) : 1); }
    else { w0 = winkel(kurve(A.ab, auf - ph), ga * krank * start); if (a > 0) w0 += winkel(A.ferse * (1 - weich((ph - ta) / A.rollt)), (a === E ? 0 : 1) * ga * krank); }
    const [y, z] = rolle(S, w0), f = v(0, 0, 1).applyAxisAngle(v(0, 1, 0), (yw + sg * 6) * G), kn = pos.clone().addScaledVector(f, z).setY(y + luft);   // kn = Knoechel
    seite.push({ sd, kn, los: ph >= auf ? .05 * (1 - weich(q * 1.6)) + .1 * sin(PI * q) ** 2 : .05 * weich(1 - (auf - ph) / .3) }); r[sd] = { p: kn.clone().addScaledVector(f, -.13 * (1 - cos(w0 * G))), pitch: w0, yaw: yw, luft: weich(q / .12) * weich((1 - q) / .12) }; r[sd].p.y -= S.y0 + sin(w0 * G) * .13 * (w0 > 0 ? 1 : -.35);   // bewegung.js rechnet diesen Teil wieder dazu
  }
  // Becken, Brust, Arme. ph ganzzahlig = Fussaufsatz, ungerade = rechts; mitten zwischen n und n+1 traegt Fuss n
  const c1 = cos(PI * ph), n0 = Math.floor(ph), last = mix(quer(n0), quer(n0 + 1), weich(ph - n0)); r.x = sin(PI * (ph - .04)) * A.seit * last * (1 + .15 * h(4)) * weich(ph / .5) * weich((E - ph) / .5);
  r.huefte = -c1 * A.huefte * g * k * vor * (1 + .2 * h(5)); r.kipp = sin(PI * (ph + .1)) * A.kipp * mix(.6, 1, cl(g)) * k; r.dreh = c1 * A.dreh * g * k * vor * (1 + .2 * h(6)) * (1 - .3 * alt); r.neig = sin(PI * ph) * -.8 * k - r.kipp * .6;
  r.nick = (A.nick * mix(.5, 1, cl(g)) + 1.0 * h(7) + 4 * alt) * k * mix(.4, 1, cl(vor)) + (huegel(ph, 0, .55, 1.6) * 2.6 - huegel(ph, N - .35, N + .3, E) * 2.6) * g * vor;
  r.arm = cos(PI * (ph - A.spaet)) * A.arm * mix(.45, 1.1, cl((g - .3) / .7)) * k * vor * (1 + .15 * h(8)) * (1 - .35 * alt); r.ellbogen = cl(A.ellbogen + .2 * alt) * k;
  r.y = (P.frei + P.bein / .81 * (-A.tief - .010 * alt + A.hub * g * g * (1 - .3 * alt) * (1 + .12 * h(9)) * cos(2 * PI * (ph - A.tal)))) * k;
  if (P.krank >= 0) { const l = Math.max(0, sin(PI * (ph - .02)) * (P.krank ? -1 : 1)) ** 2 * k; r.y -= .038 * l; r.neig += (P.krank ? 1 : -1) * 6 * l; r.nick += 4 * l; }
  // Kein Bein wird ueberstreckt: Becken nur so hoch, wie beide Fuesse es erlauben (weiches Minimum); los = Spielraum rund ums Abheben
  const dreh = new THREE.Euler(0, r.huefte * G, r.kipp * G); let e = Math.exp(-r.y / .007); for (const { sd, kn, los } of seite) { const H = p.ruhe[sd + 'UpLeg'].clone().applyEuler(dreh); H.x += p.ruhe.Hips.x + r.x; H.z += p.ruhe.Hips.z; const hy = H.y + p.ruhe.Hips.y - .014; H.applyAxisAngle(v(0, 1, 0), yaw * G); const d2 = (H.x + o.x - kn.x) ** 2 + (H.z + o.z - kn.z) ** 2, frei = kn.y + Math.sqrt(Math.max(.01, (P.bein * .9965) ** 2 - d2)) - hy + los; e += Math.exp(-frei / .007); } r.y = mix(0, -.007 * Math.log(e), weich(ph / .15) * weich((E - ph) / .15)); return r;
}
