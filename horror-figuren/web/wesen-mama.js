// Bewegung der Wesen im Film "Mama, warum siehst du so aus". Alles ist eine reine Funktion der Zeit t.
//
//   import { neuesWesen } from '/wesen-mama.js';
//   const f = await M.ladeFigur('/modelle/mm-falsch.glb'); f.nm = 'wesen';  const falsch = neuesWesen(f, woerter(plan, 'wesen'));
//   falsch.wesen(t, { ort: [x, z, grad], blick: [x, y, z], maul: .3, hals: 0, ... })      // je Bild einmal aufrufen
//   Die Art (falsch | doppel) erkennt neuesWesen am Modell. Werte bei hals, maul, rutsch, schwarz, y: Zahl, Funktion von t oder Spur [[Zeit, Wert, Dauer], ...]
//
// KURZWEG FUER DEN FILM: const { falsch, falsch2, doppel } = await wesenLaden(plan, woerter); const kr = await krallen();
//   falsch und falsch2 sind Spieler (koerper, arme, gesicht wie gewohnt) mit den zusaetzlichen Optionen unten (maul, hals, rutsch, umdrehen, klettern, weg.art 'rennen' | 'schleichen'). Arme 'haengen' = ihre langen tastenden Arme.
//   doppel.stelle(t, {art: 'steht|geht|rennt|hocke|sprung|kriecht|liegt|aufgerichtet|taumelt|bueckt|haengt|geisel', ort, y, weg, blick, maul, schwarz, gesicht 0..1, kralle 0..1, ...alles unter DOPPEL}); .obj .kopfW .kopf2W .r
//     haengt: griff {Left: [x,y,z], Right: [x,y,z]} = Punkte, an denen die aeusseren Haende hangeln (griffK 0..1 blendet), y = Hoehe der Fuesse
//   kr.durch(w, punkt, richtung, k 0..1, t, quer) Finger durch einen Spalt (Lamelle, Riss im Dach; quer = Laengsrichtung des Spalts, sonst waagerecht) | kr.zu(k) kruemmt | kr.lege(p, F, N) Hand frei legen | kr.obj
// GEMEINSAM: ort [x, z, grad] (grad 0 = schaut nach +z) | weg {t0, t1, von:[x,z], nach:[x,z] oder punkte:[[x,z],...], gang, an, aus (Sekunden Anlauf/Auslauf), start, blick (Grad)}
//            blick = Punkt [x,y,z], Funktion oder Spur | emo (Spur wie bei Spieler) | y = Standhoehe | maul 0..1 | rutsch 0..1 | hals 0..1 (bis 60 cm laenger)
// FALSCH:    weg.gang 'gehen' (wie Mama) | 'schleichen' (langsam, vorgebeugt, haengende lange Arme) | 'rennen' (Arme nach vorn)
//            umdrehen {t0, dauer, ort:[x,z], von, nach}   erst dreht nur der Kopf, viel zu weit, dann kommt der Koerper nach
//            klettern {t0, dauer, von:[x,z], nach:[x,z], breite, hoehe, hals 0..1 (wie lang der Hals dabei wird)}   aus dem Schrank: Haende an den Rahmen, Kopf und Hals zuerst, dann ein Bein nach dem anderen, richtet sich auf
//            arme {L, R} = Spuren wie Spieler.arme | rumpf | halsbogen [nicken, drehen, neigen] in Grad (S-Kurve) | sonst alles, was Spieler.koerper kennt
// DOPPEL:    zustand 'vier' | 'hocken' | 'aufrecht' | 'taumeln' | 'buecken' | 'kriechen' | 'geisel' oder Spur [[Zeit, Name, Dauer], ...]
//            weg.gang 'galopp' | 'schritt' | 'taumeln' | 'kriechen'
//            sprung {t0, t1, von:[x,y,z], nach:[x,y,z], hoch}   duckt sich 0,55 s vorher, springt bei t0 ab, landet bei t1 und federt nach
//            kralle {t0, finger}   zieht sich eine Kralle (Dauer 4,4 s, ab +1,9 s ist sie heraus, faellt bei +3,6 s; danach fehlt sie) | ohneKralle ['Middle', ...] fehlen von Anfang an
//            gesicht {t0}   Gesicht rutscht, Hand schiebt es hoch (Dauer 3,6 s; oben bei +2,6 s) | schwarz 0..1 zaehes Schwarzes laeuft die Beine herab
//            halte [x,y,z]  Punkt, um den die inneren Arme greifen (Geisel) | greif {t0, t1, ziel:[x,y,z]} rechter Vorderarm schlaegt zu und reisst zurueck
//   Masse: aufrecht 2,7 m, auf allen vieren Ruecken rund 1,6 m, Laenge rund 1,9 m. Ursprung (ort) liegt zwischen Haenden und Fuessen am Boden.
// Rueckgabe: { kopf, kopf2, mund, haende, fuesse, tempo, auftritt }  (Welt; auftritt = Zahl der Bodenkontakte bisher, fuer Geraeusche)
import * as M from '/maschine.js'; import * as THREE from 'three';
import { Spieler, v, ns, cl, zug, spur, mix, weich } from './bewegung.js'; import { LangKopf } from '/wesen-kopf.js'; import { fussTritt } from '/gang-mama.js';
const V3 = THREE.Vector3, Q = THREE.Quaternion, E3 = THREE.Euler, PI = Math.PI, G = PI / 180, sin = Math.sin, cos = Math.cos, UP = new V3(0, 1, 0);
const zw = (t, a, b) => weich((t - a) / (b - a)), eq = (x, y, z) => new Q().setFromEuler(new E3(x * G, y * G, z * G, 'YXZ')), qw = (b) => { b.updateWorldMatrix(true, false); return b.getWorldQuaternion(new Q()); }, pw = (b) => { b.updateWorldMatrix(true, false); return b.getWorldPosition(new V3()); };
const lerpA = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), istSpur = (x) => Array.isArray(x) && Array.isArray(x[0]);
export const wert = (x, t, d = 0) => (x === undefined ? d : typeof x === 'function' ? x(t) : istSpur(x) ? spur(x, t, mix, .6, 0) : x);
const punkt = (x, t, d) => { if (x === undefined) return d; if (typeof x === 'function') x = x(t); if (istSpur(x)) return spur(x.map(([z, p, q]) => [z, () => v(typeof p === 'function' ? p(t) : p), q]), t, (a, b, k) => a.clone().lerp(b, k), .5, .02); return v(x); };
// Blickrichtung als Drehung (z zeigt zum Ziel), roll in Grad
const schau = (von, zu, roll = 0) => { const z = zu.clone().sub(von).normalize(), x = new V3().crossVectors(UP, z); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize(); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new V3().crossVectors(z, x), z)).multiply(eq(0, 0, roll)); };
const winkel = (q) => 2 * Math.acos(Math.min(1, Math.abs(q.w))) / G, kuerzen = (q, max) => { const w = winkel(q); return w > max ? new Q().slerp(q.w < 0 ? new Q(-q.x, -q.y, -q.z, -q.w) : q, max / w) : q; };

// ------------------------------------------------------------ Weg und Tritt
function weg(w) {
  const P = (w.punkte || [w.von, w.nach]).map((p) => new THREE.Vector2(p[0], p[1])), l = [0]; for (let i = 1; i < P.length; i++) l.push(l[i - 1] + P[i].distanceTo(P[i - 1])); const S = l[l.length - 1], T = w.t1 - w.t0, a = Math.min(w.an ?? .5, T * .5), b = Math.min(w.aus ?? .5, T * .5), vm = S / Math.max(T - a / 2 - b / 2, 1e-3);
  const poly = (s) => { if (S < 1e-6) return P[0].clone(); let i = 1; while (i < P.length - 1 && s > l[i]) i++; return P[i - 1].clone().lerp(P[i], (s - l[i - 1]) / Math.max(l[i] - l[i - 1], 1e-6)); };   // ausserhalb geradlinig weiter
  const ecke = P.length > 2, pos = (s) => (ecke ? [-.5, -.25, 0, .25, .5].reduce((q, d) => q.add(poly(cl(s + d, 0, S) + (s < 0 ? s : s > S ? s - S : 0) * 1).multiplyScalar(.2)), new THREE.Vector2()) : poly(s)), ri = (s) => { const d = pos(s + .2).sub(pos(s - .2)); return Math.atan2(d.x, d.y) / G; };
  const s = (t) => { const u = cl(t - w.t0, 0, T); return u < a ? vm * u * u / (2 * a) : u > T - b ? S - vm * (T - u) ** 2 / (2 * Math.max(b, 1e-6)) : vm * (u - a / 2); }, tempo = (t) => { const u = t - w.t0; return u <= 0 || u >= T ? 0 : vm * Math.min(1, a ? u / a : 1, b ? (T - u) / b : 1); };
  const wi = (p, q, k) => p + ((((q - p) % 360) + 540) % 360 - 180) * k; const grad = (t) => { if (w.rueck) return w.blick; let r = ri(cl(s(t), .05, Math.max(S - .05, .05))); if (w.start !== undefined) r = wi(w.start, r, zw(t, w.t0, w.t0 + Math.min(.9, T * .4))); if (w.blick !== undefined) r = wi(r, w.blick, zw(t, w.t1 - Math.min(.9, T * .4), w.t1)); return r; };
  return { s, tempo, pos, ri, grad, S, vm };
}
// Fussfolge ueber die Strecke: L = Laenge eines vollen Zyklus, off = Versatz 0..1, du = Anteil am Boden. ort = Stelle auf dem Weg, an der der Fuss steht
export function tritt(s, L, off, du) { const c = s / L - off, n = Math.floor(c), u = c - n, w = (k) => (k + off + du / 2) * L; if (u < du) return { ort: w(n), heb: 0, q: 0, last: u / du, n }; const q = (u - du) / (1 - du), e = q < .5 ? 2 * q * q * (1.1 - .2 * q) : 1 - 2 * (1 - q) ** 2 * (1.1 - .2 * (1 - q)); return { ort: w(n) + L * e, heb: sin(PI * Math.pow(q, .82)), q, last: 0, n: n + (q > .97 ? 1 : 0) }; }

// ------------------------------------------------------------ Halskette Neck > Hals1 > Hals2 > Hals3 > Head
const HK = ['Neck', 'Hals1', 'Hals2', 'Hals3', 'Head'];
// lang = zusaetzliche Laenge in m, ziel = Blickpunkt oder null, k = wie stark der Kopf dem Ziel folgt, bogen = S-Kurve in Grad, max = groesste Drehung gegen den Rumpf
function halskette(p, { lang = 0, ziel, k = 1, bogen = [0, 0, 0], roll = 0, max = 80, wellen = 0, t = 0 }) {
  const K = p.k, soll0 = qw(K.Head), ganz = HK.slice(1).reduce((s, n) => s + p.ruhe[n].length(), 0);
  for (const n of HK.slice(1)) K[n].position.copy(p.ruhe[n]).multiplyScalar(1 + lang / ganz);
  const el = qw(K.Neck.parent), W = [.8, .55, -.25, -.6, -.5];
  for (let r = 0; r < 3; r++) {
    let soll = ziel ? schau(pw(K.Head).add(v(0, p.ruhe.Auge_L.y, 0).applyQuaternion(qw(K.Head))), ziel, roll) : soll0; if (ziel && k < 1) soll = soll0.clone().slerp(soll, k);
    const rel = kuerzen(el.clone().invert().multiply(soll), max), teil = new Q().slerp(rel.w < 0 ? new Q(-rel.x, -rel.y, -rel.z, -rel.w) : rel, 1 / 5); let ist = new Q();
    HK.forEach((n, i) => { const a = 1 + lang * 1.2, q = teil.clone().multiply(eq(bogen[0] * W[i] + wellen * ns(t * .9 - i * .35, p.s) * a, bogen[1] * W[i] + wellen * 1.2 * ns(t * .7 - i * .35, p.s + 3) * a, bogen[2] * W[i] + wellen * ns(t * .8 - i * .35, p.s + 6) * a)); if (i < 4) { K[n].quaternion.copy(q); ist.multiply(q); } else K[n].quaternion.copy(ist.clone().invert().multiply(rel)); });
    K.Neck.updateWorldMatrix(true, true);
  }
  p.kopfW = pw(K.Head).add(v(0, p.ruhe.Auge_L.y, .05).applyQuaternion(qw(K.Head)));
}
const F_ = (f, d, s) => ({ f, d, s });
export const FINGER = { lang: F_([[6, 10, 8], [4, 12, 9], [6, 14, 10], [10, 18, 12]], [-10, 4], 9), klaue: F_([[-8, 44, 40], [-10, 46, 42], [-8, 46, 42], [-4, 44, 40]], [-14, 22], 10), boden: F_([[-6, 10, 4], [-8, 10, 4], [-6, 10, 4], [-2, 12, 6]], [-26, 6], 13), kante: F_([[58, 62, 34], [60, 64, 36], [62, 64, 36], [60, 62, 34]], [10, 20], 3), spitz: F_([[34, 34, 10], [38, 38, 14], [48, 50, 30], [54, 56, 34]], [26, 16], 0) };
const zuck = (p, s, t, fi) => ({ ...fi, f: fi.f.map((x, i) => x.map((y, j) => y + 8 * ns(t * 1.7 + i * .6 + j * .2, p.s + (s === 'Left' ? 30 : 40) + i) + (j ? 22 : 9) * Math.pow(Math.max(0, sin(t * 2.3 + i * 1.7 + p.s + (s === 'Left' ? 2 : 0))), 14))) });   // Finger tasten einzeln

// ============================================================ Die Falsche
// Zunge liegt beim Sprechen tiefer: der Mund der Wesen ist innen dunkel
const zungeTief = (p, k) => { for (const x of p.mundteile || []) if (x.name === 'mund2') x.morphTargetInfluences[x.morphTargetDictionary.reihe_u] += 1.1 * weich(k / .08); };
// Zutaten aus bau/monster.py (art 'maske'): Maskenrand und fremde Augen kommen mit dem Maul, Finger im Hals erst, wenn es ganz offen ist
// Lippenschluss bei m b p: auch ein haengendes Maul geht beim Reden kurz zu; nur der weit aufgerissene Schrei (ab .6) bleibt offen
const schluss = (l, maul) => (l ? cl(l.press * l.laut / .62) * (1 - weich((maul - .3) / .3)) : 0);
const ekelAus = (m) => weich((m - .22) / .5), fingerAus = (m) => weich((m - .62) / .33);
class Falsch extends Spieler {
  gebiss(k, m) { super.gebiss(k, m); zungeTief(this, k); }
  constructor(f, reden, art = {}) { super(f, { tempo: 1.25, atem: .16, blinzeln: 14, unruhe: .45, nick: .5, kopf: .5, breit: .10, ...art }, reden); this.p = this; this.obj = f.obj; this.lk = new LangKopf(f, { knochen: f.knochen, netze: f.netze, ruhe: this.ruhe, saat: art.saat || 0 }); }
  arme(t, L0, R0) { const p = this, x = this.lage_, eigen = (K) => K && !(K.length === 1 && K[0][1] === 'haengen'), h = (s, sg) => (tt) => { const a = pw(p.k[s + 'Arm']), y = p.f.obj.rotation.y, R = (...q) => v(...q).applyAxisAngle(UP, y), L = p.ruhe[s + 'ForeArm'].length() + p.ruhe[s + 'Hand'].length(), g = p.gang ? p.gang.arm * -sg * .28 : 0, w = g + .05 * ns(tt * .5, p.s + sg); const po = a.clone().add(R(sg * .07, -cos(w) * L * .972, sin(w) * L + .06)), FF = R(-sg * .04, -1, .20 + w * .6), aus = R(sg, 0, 0); { // Handgelenk, Handteller und Fingerspitzen bleiben ausserhalb der Oberschenkel und Waden
        const G_ = ['UpLeg', 'Leg', 'Foot'].map((n) => pw(p.k[s + n])), D_ = FF.clone().normalize(), C = new V3(), S_ = new THREE.Line3(); let x = 0; for (const [e, r] of [[0, .035], [.09, .05], [.18, .045], [.25, .03]]) for (const [i, br] of [[0, .098], [1, .075]]) { const h_ = po.clone().addScaledVector(D_, e); S_.set(G_[i], G_[i + 1]).closestPointToPoint(h_, true, C); const d = h_.sub(C), q = d.dot(aus), u = Math.sqrt(Math.max(0, d.lengthSq() - q * q)), R_ = br + r; if (u < R_) x = Math.max(x, Math.sqrt(R_ * R_ - u * u) - q); } po.addScaledVector(aus, x); FF.addScaledVector(aus, Math.min(.25, x * 1.2)); }
      return { p: po, F: FF, N: R(-sg, -.1, -.35), pol: R(sg * .5, 0, -1), fi: zuck(p, s, tt, FINGER.lang) }; };
    super.arme(t, eigen(L0) ? L0 : [[0, x?.L || h('Left', 1)]], eigen(R0) ? R0 : [[0, x?.R || h('Right', -1)]]); }
  wesen(t, o) { this.koerper(t, o); this.arme(t, o.arme?.L, o.arme?.R); return this.gesicht(t); }
  koerper(t, o) {
    const p = this, f = this.f, K = p.k; if (o.weg?.art && !o.weg.gang) o = { ...o, weg: { ...o.weg, gang: o.weg.art } }; for (const n of HK.slice(1, 4)) { K[n].quaternion.identity(); }
    let hals = wert(o.hals, t), maul = wert(o.maul, t), k = weich(hals / .12), max = 80, bogen = o.halsbogen || [26 * hals, 0, 8 * hals], ziel = punkt(o.blick, t, null), P = { ...o, blick: o.blick === undefined ? undefined : istSpur(o.blick) ? o.blick : [[0, typeof o.blick === 'function' ? o.blick : v(o.blick)]] }, x = null, w = null, r = { tempo: 0, auftritt: 0 };
    if (o.umdrehen) { const u = o.umdrehen, d = u.dauer || 3.4, dr = ((u.nach - u.von + 540) % 360) - 180, a = u.t0 + d * .42; P.ort = [...u.ort, u.von + dr * zw(t, a, u.t0 + d * .96)]; delete P.weg; x = { nach: () => this.umtreten(t, u, d, dr) };
      // Kopf: ruckt kurz an, haelt inne, dreht dann langsam viel zu weit
      const h = u.von + dr * (.10 * zug((t - u.t0) / .35, 0) + .62 * zug((t - u.t0 - .75) / (d * .34), .02) + .28 * zw(t, a, u.t0 + d * .9)), hp = pw(K.Head); P.blick = [[0, v(hp.x + sin(h * G) * 3, p.auge0 - .05, hp.z + cos(h * G) * 3)]]; const frei = v(u.ort[0] + sin(h * G) * 3, p.auge0 - .1, u.ort[1] + cos(h * G) * 3), e = zw(t, u.t0 + d * .55, u.t0 + d * .9); ziel = ziel && e > 0 ? frei.lerp(ziel, e) : frei; k = 1; max = 150; P.rumpf = o.rumpf || [[u.t0 + d * .3, [0, 0, 0, 0, 0, 0]], [u.t0 + d * .75, [7, 0, 5, 0, -.01, 0], 1.2]]; }
    else if (o.liste) { const l = o.liste.lage(t); delete P.weg; P.ort = [l.p.x, l.p.z, this.listenYaw(t, o, l)]; P.rumpf = o.rumpf || [[0, [20, 0, 0, 0, 0, 0]]]; k = Math.max(k, .85); }
    else if (o.klettern) x = this.klettern(t, o, P, (h, b, m) => { hals = Math.max(hals, h); bogen = b; maul = Math.max(maul, m); k = 1; max = 120; });
    else if (o.weg && o.weg.gang === 'rennen') { w = weg({ an: .35, aus: .05, ...o.weg }); const s = w.s(t), q = w.pos(s); delete P.weg; P.ort = [q.x, q.y, w.grad(t)]; P.rumpf = o.rumpf || [[0, [16, 0, 0, 0, 0, 0]]]; k = Math.max(k, .8); }
    else if (o.weg && o.weg.gang === 'schleichen') { P.weg = { schritt: .50, breit: .9, ...o.weg }; P.rumpf = o.rumpf || [[0, [11, 0, 4, 0, -.035, 0]]]; k = Math.max(k, .85); }
    const pl = o.plan?.lage(t); if (pl) { const a = o.schwank || [0, 0]; delete P.weg; P.ort = [pl.x + a[0], pl.z + a[1], pl.g + (o.dreh || 0)]; }
    super.koerper(t, P); if (pl) this.nachPlan(pl, o); if (o.schritte && t > o.schritte.t0) this.nachsetzen(t, o.schritte);
    if (w) x = this.rennen(t, w, r); if (o.liste) x = this.aufListe(t, o, r); if (x?.nach) x.nach();
    if (o.y) f.obj.position.y = o.y;
    f.obj.updateMatrixWorld(true);
    const zitt = o.zittern ? (typeof o.zittern === 'function' ? o.zittern(t) : o.zittern) : 0, kipp = o.neig && k ? wert(o.neig, t) : 0; this.lage_ = x;
    this.hals_ = hals; halskette(p, { lang: hals * .95, ziel, k: ziel ? k : 0, bogen, roll: (o.neig0 ?? 0) + kipp + 5 * ns(t * .23, p.s) * k, max, wellen: (1.6 + 5 * Math.min(hals, .7) + zitt * 2) * Math.min(1, 1.5 / (1 + hals * 1.14)), t }); if (ziel) p.blickW = ziel; this.g_ = { o, P, maul, r };
  }
  // Kopf bleibt unter der Decke: der Hals knickt in der Mitte nach vorn ab, bis ueberall mindestens 3,5 cm Luft sind; das Gesicht behaelt seine Richtung
  unterDecke(y) {
    const K = this.k, f = this.f, inv = K.Head.matrixWorld.clone().invert(), pk = this.lk.scheitel.map((q) => q.clone().applyMatrix4(inv)), hoch = () => Math.max(...pk.map((q) => q.clone().applyMatrix4(K.Head.matrixWorld).y)), ziel = y - .035; if (hoch() <= ziel) return false;
    const TE = ['Hals1', 'Hals2', 'Hals3'], AN = [.30, .45, .25], alt = TE.map((n) => qw(K[n])), kw = qw(K.Head), vn = v(0, 0, 1).applyQuaternion(qw(K.Neck.parent)).setY(0).normalize(), ax = v(0, 1, 0).cross(vn);
    const setze = (d) => { let su = 0; TE.forEach((n, i) => { su += d * AN[i]; const w = new Q().setFromAxisAngle(ax, su).multiply(alt[i]); K[n].quaternion.copy(qw(K[n].parent).invert().multiply(w)); K[n].updateWorldMatrix(false, true); }); K.Head.quaternion.copy(qw(K.Head.parent).invert().multiply(kw)); K.Head.updateWorldMatrix(false, true); return hoch(); };
    let a = 0, b = 2.4; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (setze(m) > ziel) a = m; else b = m; } this.deckeH = setze(b); f.obj.updateMatrixWorld(true); return true;
  }
  gesicht(t) {
    const p = this, f = this.f, K = p.k, { o, P, maul, r } = this.g_;
    const l = p.lippen(t), zu = schluss(l, maul), m = (maul + (l ? .22 * l.laut * l.kiefer * (maul > .05 ? 1 : .35) : 0) + (maul > .1 ? .035 * ns(t * 2.1, p.s) : 0)) * (1 - zu), alt = o.dazu;
    p.f = Object.create(f, { mimik: { value: (mm) => { mm.maul = cl(m); mm.rutsch = wert(o.rutsch, t); mm.ekel = o.ekel !== undefined ? wert(o.ekel, t) : ekelAus(m); mm.finger = o.finger !== undefined ? wert(o.finger, t) : fingerAus(m); if (maul > .15) for (const q of ['kiefer', 'spalt', 'press', 'spitz']) mm[q] = (mm[q] || 0) * (q === 'press' ? mix(1 - cl(maul * 2), 1, zu) : 1 - cl(maul * 2)); f.mimik(mm); } } }); super.gesicht(t, { ...P, dazu: alt }); p.f = f;
    { const e = wert(o.eng, t, cl(this.hals_ / .30)), ks = mix(1, .76, e); K.Head.scale.set(ks * mix(1, .90, e), ks, ks); f.obj.updateMatrixWorld(true); if (o.kopfZu?.k > 0) { const z = o.kopfZu, pi = K.Head.parent.matrixWorld.clone().invert(), M = pi.multiply(z.M), a = new V3(), b = new Q(), c = new V3(); M.decompose(a, b, c); K.Head.position.lerp(a, z.k); K.Head.quaternion.slerp(b, z.k); K.Head.scale.lerp(c, z.k); f.obj.updateMatrixWorld(true); } if (o.alt) this.lk.zeige(false); else { const ko = () => this.lk.stelle({ t, maul: m, eng: e, blick: p.blickW, lid: wert(o.lid, t, 0), rutsch: wert(o.rutsch, t), boese: o.boese === undefined ? undefined : wert(o.boese, t), glut: o.glut, hell: o.hell, pupille: wert(o.pupille, t, .17), kiefer: wert(o.kiefer, t), mensch: o.mensch }); ko();
      // Das lange Maul haengt nie in Brust oder Schultern: liegt das Kinn tiefer als der Kragen, streckt sich der Hals, bis es frei ist (nur wenn der Kopf nicht weit genug vor der Brust haengt)
      if (o.kinnFrei !== 0 && m > .05) for (let r_ = 0; r_ < 2; r_++) { const B = K.Neck.parent, q = qw(B), auf = v(0, 1, 0).applyQuaternion(q), vo = v(0, 0, 1).applyQuaternion(q), n = pw(K.Neck); let x = 0; for (const c of this.lk.kinnW) { const d = c.clone().sub(n), h_ = d.dot(auf), w_ = d.dot(vo); x = Math.max(x, (.035 - h_) * (1 - weich((w_ - .20) / .10))); } x *= weich((m - .05) / .2) * (1 - (o.kopfZu?.k || 0)); if (x < .001) break; const P0 = K.Head.parent.worldToLocal(pw(K.Head).addScaledVector(auf, x)); K.Head.position.copy(P0); f.obj.updateMatrixWorld(true); ko(); }
      const dk = o.decke ?? this.deckeVon?.(f.obj.position.y); if (dk && this.unterDecke(dk)) ko(); } if (!o.alt) p.kopfW = this.lk.augeW.clone(); }
    f.obj.updateMatrixWorld(true); return { ...r, kopf: p.kopfW, mund: p.mundP(), haende: ['Left', 'Right'].map((s) => pw(K[s + 'Hand'])), fuesse: ['Left', 'Right'].map((s) => pw(K[s + 'Foot'])), spieler: p };
  }
  // selten und langsam, beide Augen zusammen
  lidschlag(t) { const p = this.s * 3.1, T = 5.7, n = Math.floor((t + p) / T), a = (n + .3 + .5 * Math.abs(sin(n * 12.9))) * T - p; return zw(t, a, a + .10) * (1 - zw(t, a + .14, a + .30)); }
  // Schrittfolge: Fuesse stehen fest auf ihren Punkten, der Koerper wandert ueber das Standbein, Becken kippt, Schultern gleichen aus
  nachPlan(l, o) {
    const p = this.p, K = p.k, H = K.Hips, w = l.w, heb = Math.max(l.L.heb, l.R.heb); H.position.y -= (o.tief ?? .035) - .012 * Math.abs(w) + .018 * heb; H.quaternion.premultiply(eq(0, 0, -5 * w)); if (K.Spine) K.Spine.quaternion.premultiply(eq(0, 0, 8.5 * w)); p.f.obj.updateMatrixWorld(true);
    const y0 = p.f.obj.position.y, bl = p.ruhe.LeftLeg.length() + p.ruhe.LeftFoot.length(); let tief = 0; const Z = [['Left', 1, l.L], ['Right', -1, l.R]].map(([sd, sg, f]) => { const ab = f.heb ? mix(26, -8, weich(f.q * 1.15)) * Math.min(1, f.heb * 2.5) : 0, z = v(f.x, y0 + p.w0[sd + 'Foot'].y + (o.hoch ?? .085) * f.heb, f.z), a = pw(K[sd + 'UpLeg']), d = Math.hypot(a.x - z.x, a.z - z.z); tief = Math.max(tief, a.y - z.y - Math.sqrt(Math.max(.01, (bl * .985) ** 2 - d * d))); return [sd, sg, f, z, ab]; });
    if (tief > 0) { H.position.y -= tief; p.f.obj.updateMatrixWorld(true); }
    for (const [sd, sg, f, z, ab] of Z) { p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', z, v(sg * .06, .1, 1).applyAxisAngle(UP, f.g * G)); p.fuss(sd, f.g, ab); }
  }
  // Ringen: die Fuesse bleiben stehen und setzen einzeln nach, waehrend der Koerper sich ueber ihnen verschiebt. wo(t) = [x, z, Grad]
  nachsetzen(t, { t0, takt = .56, wo, weit = .15 }) {
    const p = this.p, an = zw(t, t0, t0 + .12), D = .20; p.f.obj.updateMatrixWorld(true);
    for (const [sd, sg, off] of [['Left', 1, 0], ['Right', -1, .5]]) { const c = (t - t0) / takt - off, n = Math.floor(c), q = cl((c - n) * takt / D), k = weich(q), st = (m) => wo(Math.max(t0, t0 + (m + off + .55) * takt)), A = st(n - 1), B = st(n), g = A[2] + (((B[2] - A[2] + 540) % 360) - 180) * k, z = v(sg * (p.art.breit + .07), 0, sg * weit).applyAxisAngle(UP, g * G); z.x += mix(A[0], B[0], k); z.z += mix(A[1], B[1], k); const h = sin(PI * q); z.y = p.f.obj.position.y + p.w0[sd + 'Foot'].y + .07 * h; const jetzt = pw(p.k[sd + 'Foot']); p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', jetzt.lerp(z, an), v(sg * .22, .1, 1).applyAxisAngle(UP, g * G)); p.fuss(sd, g + sg * 14, 16 * h + (sg < 0 ? 10 : 0)); }
  }
  // Kleine Tritte auf der Stelle: jeder Fuss hebt ab, dreht, setzt auf; Gewicht geht vorher auf das andere Bein
  umtreten(t, u, d, dr) {
    const p = this.p, K = p.k, F = dr > 0 ? ['Left', 'Right'] : ['Right', 'Left'], n = Math.abs(dr) > 100 ? 4 : 2, W = n === 4 ? [.38, .62, .88, 1] : [.75, 1], a = u.t0 + d * .44, T = d * .52 / n, w = { Left: 0, Right: 0 }, h = { Left: 0, Right: 0 }; let last = 0;
    for (let i = 0; i < n; i++) { const q = (t - a - i * T) / (T * .86), f = F[i % 2]; w[f] = mix(w[f], W[i], weich(q)); h[f] += sin(PI * cl(q)); last += (f === 'Left' ? -1 : 1) * sin(PI * cl((t - a - i * T + T * .12) / T)); }
    const r = p.f.obj.rotation.y; p.f.obj.position.add(v(cos(r) * .045 * last, 0, -sin(r) * .045 * last)); K.Hips.position.y -= .018 * Math.min(1, Math.abs(last)); p.f.obj.updateMatrixWorld(true);
    for (const [sd, sg] of [['Left', 1], ['Right', -1]]) { const g = u.von + dr * w[sd], z = v(sg * p.art.breit, 0, sg * .02).applyAxisAngle(UP, g * G); z.x += u.ort[0]; z.z += u.ort[1]; z.y = p.w0[sd + 'Foot'].y + .05 * h[sd]; p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', z, v(sg * .08, .1, 1).applyAxisAngle(UP, g * G)); p.fuss(sd, g + sg * 8, 12 * h[sd]); }
  }
  // Laufen auf einer festen Trittliste (Treppe, Flur, Kurven): jeder Fuss steht genau auf seinem Punkt, die Huefte federt, Arme schwingen oder greifen (o.L/o.R)
  listenYaw(t, o, l) { const y = Math.atan2(l.dir.x, l.dir.z) / G; if (!o.yawVon) return y; const [a, d] = o.yawVon; return a + (((y - a + 540) % 360 + 360) % 360 - 180) * weich((t - o.liste.Q[0].t) / d); }
  aufListe(t, o, r) {
    const p = this.p, K = p.k, L = o.liste, l = L.lage(t), H = K.Hips, yaw = Math.atan2(l.dir.x, l.dir.z) / G, fl = fussTritt(L, t, 1, o.breit ?? .085), fr = fussTritt(L, t, -1, o.breit ?? .085), h = cl(l.tempo / 2.2), quer = l.quer, w = fl.heb - fr.heb;
    r.tempo = l.tempo; r.auftritt = L.Q.reduce((n, q) => n + (q.t <= t ? 1 : 0), 0); p.f.obj.position.y = l.p.y; const last = Math.max(fl.nah, fr.nah) * (fl.heb && fr.heb ? 0 : 1);
    H.position.y = p.ruhe.Hips.y - (o.tief ?? .085) - .035 * h * Math.sin(PI * cl(last)); H.position.x = -.020 * w; H.quaternion.copy(eq(o.kippen ?? 8, 10 * h * w, -4 * h * w)); p.f.obj.updateMatrixWorld(true);
    // Reicht ein Bein nicht bis zu seinem Tritt, geht die Huefte tiefer; nie wird das Bein gedehnt
    const bl = p.ruhe.LeftLeg.length() + p.ruhe.LeftFoot.length(); for (const [f, sd] of [[fl, 'Left'], [fr, 'Right']]) { if (f.heb > .25) continue; const a = pw(K[sd + 'UpLeg']), z = f.p.clone(); z.y += p.w0[sd + 'Foot'].y; const d = Math.hypot(a.x - z.x, a.z - z.z), mx = Math.sqrt(Math.max(.01, (bl * .985) ** 2 - d * d)), zu = a.y - z.y - mx; if (zu > 0) { H.position.y -= zu; p.f.obj.updateMatrixWorld(true); } }
    for (const [f, sd, sg] of [[fl, 'Left', 1], [fr, 'Right', -1]]) { const fy = Math.atan2(f.dir.x, f.dir.z) / G, z = f.p.clone(), ab = f.heb ? mix(38, -12, weich(f.q * 1.2)) * h : 34 * h * weich((f.nah - .62) / .38); z.y += p.w0[sd + 'Foot'].y + Math.max(0, sin(Math.max(0, ab) * G)) * .075; p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', z, l.dir.clone().multiplyScalar(1).add(v(0, .35, 0)).addScaledVector(quer, sg * .10)); p.fuss(sd, fy + sg * 5, ab); }
    const arm = (s_, sg) => () => { const z = -sg * w; return { p: p.brust(sg * (.19 + .03 * ns(t * 2, sg + 4)), .02 + .12 * z, .30 + .24 * z), F: l.dir.clone().add(v(0, .15 + .3 * z, 0)).addScaledVector(quer, -sg * .12), N: v(0, -1, 0).addScaledVector(l.dir, .5), pol: quer.clone().multiplyScalar(sg).add(v(0, -.7, -.2)), fi: zuck(p, s_, t * 2, FINGER.klaue) }; };
    return { L: arm('Left', 1), R: arm('Right', -1) };
  }
  rennen(t, w, r) {
    const p = this.p, K = p.k, s = w.s(t), vt = w.tempo(t), L = cl(.75 + vt * .36, 1.3, 2.5), du = .34, h = cl(vt / 2.5), c = s / L, yaw = w.grad(t), dir = v(sin(yaw * G), 0, cos(yaw * G)), quer = v(cos(yaw * G), 0, -sin(yaw * G)), H = K.Hips; r.tempo = vt; r.auftritt = Math.floor(c * 2);
    H.position.y = p.ruhe.Hips.y - .075 + .042 * h * cos(4 * PI * (c - du / 2) + PI); H.position.x = .015 * sin(2 * PI * c); H.quaternion.copy(eq(4, 9 * h * sin(2 * PI * c), 3 * h * cos(2 * PI * c))); p.f.obj.updateMatrixWorld(true);
    for (const [sd, sg, off] of [['Left', 1, 0], ['Right', -1, .5]]) { const T = tritt(s, L, off - du / 2, du), q = w.pos(T.ort), fu = v(q.x, 0, q.y).addScaledVector(quer, sg * .075), hin = T.heb ? cl(1 - T.q * 1.5) : 0; fu.y = p.w0[sd + 'Foot'].y + T.heb * (.10 + .30 * h) * h; if (T.heb) fu.addScaledVector(dir, -.10 * hin * h); p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', fu, dir.clone().add(v(0, .25, 0)).addScaledVector(quer, sg * .06)); p.fuss(sd, yaw + sg * 4, T.heb ? mix(72, -14, weich(T.q * 1.25)) * h : T.last > .55 ? 46 * weich((T.last - .55) / .45) * h : 0); }
    // beide Arme greifen nach vorn, im Takt der Schritte
    const arm = (s_, sg) => () => { const z = sin(2 * PI * c + (sg > 0 ? PI : 0)); return { p: p.brust(sg * (.17 + .05 * ns(t * 2, sg + 4)), .10 + .10 * z, .46 + .14 * z), F: dir.clone().add(v(0, .10 + .2 * z, 0)).addScaledVector(quer, -sg * .12), N: v(0, -1, 0).addScaledVector(dir, .5), pol: quer.clone().multiplyScalar(sg).add(v(0, -.7, 0)), fi: zuck(p, s_, t * 2, FINGER.klaue) }; };
    return { L: arm('Left', 1), R: arm('Right', -1) };
  }
  klettern(t, o, P, setze) {
    const p = this.p, K = p.k, c = o.klettern, D = c.dauer || 5, u = (t - c.t0) / D, von = v(c.von[0], 0, c.von[1]), nach = v(c.nach[0], 0, c.nach[1]), dir = nach.clone().sub(von), S = dir.length(); dir.normalize(); const yaw = Math.atan2(dir.x, dir.z) / G, quer = v(dir.z, 0, -dir.x), b = (c.breite || .84) / 2, ho = c.hoehe || 1.30, tuer = c.tuer ?? .38, bo = c.boden ?? .06;
    const vor = .10 * zw(u, .16, .40) + .42 * zw(u, .36, .66) + .48 * zw(u, .60, .92), q = von.clone().addScaledVector(dir, S * vor), tief = 1 - .35 * zw(u, .36, .62) - .65 * zw(u, .66, .98), beug = mix(8, 50, tief) - 12 * zw(u, .2, .4) * tief; P.ort = [q.x, q.z, yaw]; delete P.weg; P.rumpf = [[0, [beug, 5 * sin(u * 9), 7 * sin(u * 7) * tief, 0, -.30 * tief - .02, 0]]];
    setze((c.hals ?? 1) * zw(u, .14, .42) * mix(.75, 1, zw(u, .8, 1)), [mix(-30, 34, zw(u, .55, .95)), 0, 14 * sin(u * 8)], zw(u, .30, .62) * .85 + .15 * zw(u, .85, 1));
    const fu = (sd, sg, a, e, z0, z1) => { const k = zw(u, a, e), h = sin(PI * cl((u - a) / (e - a))), g = von.clone().addScaledVector(dir, mix(z0, z1, k)).addScaledVector(quer, sg * mix(.10, .15, k)); g.y = p.w0[sd + 'Foot'].y + mix(bo, 0, k) + .22 * h; return [g, h > .02 && u < e ? mix(34, -10, k) * Math.min(1, h * 3) : 0]; };
    const nachher = () => { for (const [sd, sg, a, e, z1] of [['Right', -1, .40, .60, S * .62], ['Left', 1, .64, .82, S + .04], ['Right', -1, .84, .97, S - .06]]) { if (sd === 'Right' && ((a < .5) === (u > .82))) continue; const [g, pi] = a > .8 ? (() => { const k = zw(u, a, e), h = sin(PI * cl((u - a) / (e - a))), y = von.clone().addScaledVector(dir, mix(S * .62, z1, k)).addScaledVector(quer, sg * .15); y.y = p.w0.RightFoot.y + .10 * h; return [y, 20 * h]; })() : fu(sd, sg, a, e, 0, z1); p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', g, dir.clone().add(v(0, .4, 0)).addScaledVector(quer, sg * .18)); p.fuss(sd, yaw + sg * 9, pi); } };
    // Haende: tasten sich an den Rahmen, stuetzen, lassen los
    const griff = (s, sg, a, los) => () => { const da = zw(u, a, a + .10), weg_ = zw(u, los, los + .12), R = von.clone().addScaledVector(dir, tuer + .02).addScaledVector(quer, sg * (b + .02)); R.y = ho + sg * .10; const aussen = R.clone().addScaledVector(dir, -.02), innen = p.brust(sg * .10, .05, .22), hoch = p.brust(sg * .42, -.22, .50), z = innen.lerp(aussen, da).lerp(hoch, weg_); z.addScaledVector(dir, .10 * sin(PI * da)); return { fest: false, p: z, F: v(0, .35, 0).addScaledVector(quer, sg * mix(1, .25, weg_)).addScaledVector(dir, mix(.55, .9, weg_)), N: dir.clone().multiplyScalar(-1 + 1.2 * weg_).addScaledVector(quer, -sg * .2).add(v(0, -weg_, 0)), pol: quer.clone().multiplyScalar(sg).add(v(0, -.6, 0)), fi: mischF(mischF(FINGER.lang, FINGER.kante, zw(u, a + .07, a + .13)), zuck(p, s, t, FINGER.klaue), weg_) }; };
    return { nach: nachher, L: griff('Left', 1, .10, .72), R: griff('Right', -1, .02, .66) };
  }
}
export const mischF = (a, b, k) => ({ f: a.f.map((x, i) => x.map((y, j) => mix(y, b.f[i][j], k))), d: a.d.map((y, j) => mix(y, b.d[j], k)), s: mix(a.s, b.s, k) });

// ============================================================ Das Doppelwesen
// y Huefthoehe, z Huefte vor (+) oder hinter dem Ursprung, n Neigung des Beckens (0 aufrecht, 90 waagrecht), c Rundung des Rueckens, r Kippen, fz/fb Fuesse, hz/hb Haende am Boden, k Haende am Boden 0..1,
// ax/ay/az freie aeussere Hand gegen die Schulter, ix/iy/iz innere Haende im Brustraum, kn Knie nach aussen
const HALTUNG = {
  vier: { y: 1.10, z: -.50, n: 50, c: 42, r: 0, fz: -.48, fb: .36, hz: .42, hb: .52, k: 1, ax: .3, ay: -.8, az: .5, ix: .17, iy: .22, iz: .50, kn: .45, ell: .8 },
  jagd: { y: .98, z: -.58, n: 70, c: 30, r: 0, fz: -.52, fb: .40, hz: .52, hb: .50, k: 1, ax: .3, ay: -.8, az: .5, ix: .19, iy: .16, iz: .52, kn: .6, ell: 1.0 },
  hocken: { y: .66, z: -.72, n: 62, c: 34, r: 0, fz: -.50, fb: .44, hz: .36, hb: .66, k: 1, ax: .3, ay: -.6, az: .5, ix: .20, iy: .26, iz: .40, kn: .9, ell: 1.3 },
  aufrecht: { y: 1.27, z: -.44, n: 4, c: 40, r: 0, fz: -.44, fb: .34, hz: .42, hb: .52, k: 0, ax: .16, ay: -1.08, az: .22, ix: .24, iy: -.12, iz: .46, kn: .25, ell: .5 },
  taumeln: { y: 1.17, z: -.46, n: 12, c: 52, r: 7, fz: -.44, fb: .32, hz: .42, hb: .52, k: 0, ax: .14, ay: -1.05, az: .26, ix: .16, iy: .02, iz: .30, kn: .35, ell: .5 },
  buecken: { y: 1.02, z: -.62, n: 66, c: 66, r: 6, fz: -.46, fb: .40, hz: .40, hb: .60, k: 1, ax: .3, ay: -.7, az: .5, ix: .24, iy: .20, iz: .34, kn: .6, ell: 1.1 },
  kriechen: { y: .30, z: -.62, n: 84, c: 2, r: 0, fz: -1.40, fb: .62, hz: .62, hb: .58, k: 1, ax: .3, ay: -.3, az: .8, ix: .34, iy: .42, iz: .16, kn: 2.2, ell: 1.6 },
  haengt: { y: 1.02, z: -.10, n: 8, c: 22, r: 0, fz: -.34, fb: .22, hz: .42, hb: .52, k: 0, ax: .16, ay: .9, az: .1, ix: .18, iy: .10, iz: .40, kn: .5, ell: .5, luft: .42 },
  geisel: { y: 1.29, z: -.44, n: 2, c: 32, r: 0, fz: -.44, fb: .36, hz: .42, hb: .52, k: 0, ax: .22, ay: -1.0, az: .30, ix: .20, iy: -.10, iz: .50, kn: .2, ell: .5 },
};
const GANG = { galopp: { L: 3.5, du: .26, off: [0, .12, .46, .58], hoch: .34, hin: 1 }, schritt: { L: 1.45, du: .66, off: [0, .5, .25, .75], hoch: .17, hin: .3 }, taumeln: { L: 1.05, du: .68, off: [0, .54, .2, .7], hoch: .10, hin: .2 }, kriechen: { L: 1.05, du: .62, off: [.5, 0, 0, .5], hoch: .11, hin: 0 } };
const mP = (a, b, k) => { const r = {}; for (const q in { ...a, ...b }) r[q] = mix(a[q] || 0, b[q] || 0, k); return r; };
class Doppel {
  constructor(f, reden, art = {}) {
    this.f = f; this.obj = f.obj; const K = f.knochen, kA = {}, kB = {}; for (const n in K) if (n.startsWith('B_')) kB[n.slice(2)] = K[n]; else kA[n] = K[n]; this.K = K; const teil = (k, nm) => { const q = { obj: f.obj, knochen: k, netze: f.netze.filter((o) => (nm === 'B') === (o.name.startsWith('B_') || o.name.endsWith('b'))), info: f.info, nm, mimik: (m) => (q.m = m) }; if (nm === 'B') for (const o of q.netze) if (/^mund\d/.test(o.name)) { o.name = o.name.slice(0, 5); const D = o.morphTargetDictionary; if (D?.B_kiefer !== undefined) D.kiefer = D.B_kiefer; } return q; };   // Gebiss des zweiten Kopfes heisst jetzt wie beim ersten, damit gebiss() es findet
    const a = { tempo: 1.1, atem: .34, blinzeln: 11, unruhe: .7, nick: .4, kopf: .6, ...art }; this.fA = teil(kA, 'wA'); this.fB = teil(kB, 'B'); this.A = new Spieler(this.fA, a, reden); this.B = new Spieler(this.fB, a, (reden || []).map((w) => ({ ...w, a: w.a + .045, b: w.b + .05 })));
    this.ruhe = {}; for (const n in K) this.ruhe[n] = K[n].position.clone(); this.schulterY = this.A.w0.RightArm.y - this.A.w0.Hips.y; this.lk = [[this.fA, kA, this.A, 1], [this.fB, kB, this.B, 4]].map(([g, k, sp, saat]) => new LangKopf(g, { knochen: k, netze: g.netze, ruhe: sp.ruhe, masstab: 1.28, saat }));
  }
  // Schnittstelle des Haupt-Chats: art statt zustand, kralle und gesicht als Fortschritt 0..1
  stelle(t, o) {
    const q = { ...o }, art = wert(o.art, t, 'steht'); q.zustand = o.zustand || { steht: 'vier', geht: 'vier', rennt: 'vier', hocke: 'hocken', sprung: 'vier', kriecht: 'kriechen', liegt: 'kriechen', aufgerichtet: 'aufrecht', taumelt: 'taumeln', bueckt: 'buecken', haengt: 'haengt', geisel: 'geisel' }[art] || 'vier';
    if (o.weg && art === 'sprung' && !o.sprung) { const p3 = (p) => (p.length > 2 ? p : [p[0], wert(o.y, t), p[1]]); q.sprung = { hoch: .9, ...o.weg, von: p3(o.weg.von), nach: p3(o.weg.nach) }; delete q.weg; } else if (o.weg) q.weg = { ...o.weg, gang: o.weg.gang || { rennt: 'galopp', kriecht: 'kriechen', taumelt: 'taumeln', aufgerichtet: 'taumeln' }[art] || 'schritt' };
    for (const [n, d] of [['kralle', 4.4], ['gesicht', 3.6]]) if (typeof o[n] === 'number' || typeof o[n] === 'function') { const k = wert(o[n], t); delete q[n]; if (n === 'gesicht') q.rutsch = Math.max(k, wert(o.rutsch, t)); else if (k > 0) q.kralle = { t0: t - k * d, finger: o.finger || 'Index' }; }
    this.r = this.wesen(t, q); return this;
  }
  wegZ(w, t) { const q = weg({ an: .6, aus: .5, ...w }); return q.pos(q.s(t)).y; }
  haltung(t, z) { z = z || 'vier'; if (typeof z === 'function') z = z(t); if (typeof z === 'string') return HALTUNG[z]; return spur(z.map(([a, n, d]) => [a, HALTUNG[n], d]), t, mP, .9, .05); }
  wesen(t, o) {
    const f = this.f, K = this.K, A = this.A, B = this.B; for (const n in K) { K[n].quaternion.identity(); K[n].position.copy(this.ruhe[n]); K[n].scale.setScalar(1); } f.obj.visible = true;
    let h = { ...this.haltung(t, o.zustand) }, y = wert(o.y, t), w = null, s = 0, vt = 0, yaw, pos, g = GANG[o.weg?.gang] || GANG.schritt, flug = 0, fu = 0; const sp = o.sprung;
    if (sp) { const a = v(sp.von), e = v(sp.nach), T = sp.t1 - sp.t0; fu = (t - sp.t0) / T; const q = cl(fu), H = sp.hoch ?? .9; pos = a.clone().lerp(e, q); y = mix(a.y, e.y, q) + 4 * H * q * (1 - q); yaw = sp.grad ?? Math.atan2(e.x - a.x, e.z - a.z) / G; flug = zw(t, sp.t0 - .04, sp.t0 + .10) * (1 - zw(t, sp.t1 - .10, sp.t1 + .02)); const duck = zw(t, sp.t0 - .55, sp.t0 - .14) * (1 - zw(t, sp.t0 - .12, sp.t0 + .03)), land = zw(t, sp.t1 - .02, sp.t1 + .10) * (1 - .75 * zug((t - sp.t1 - .16) / .55, .12)); h = mP(h, HALTUNG.hocken, Math.max(duck, land * .95)); h = mP(h, { ...HALTUNG.vier, n: mix(34, 66, q), c: mix(8, 46, q), y: 1.12 }, flug); }
    else if (o.weg) { w = weg({ an: o.weg.gang === 'galopp' ? .45 : .6, aus: o.weg.gang === 'galopp' ? .1 : .5, ...o.weg }); s = o.weg.strecke ? o.weg.strecke(t) : w.s(t); vt = o.weg.lauf ? o.weg.lauf(t) : w.tempo(t); const q = w.pos(s); pos = v(q.x, 0, q.y); yaw = w.grad(t); }
    else { const q = o.ort || [0, 0, 0]; pos = v(q[0], 0, q[1]); yaw = q[2] || 0; }
    const vn = cl(vt / ({ galopp: 3.5, schritt: .7, taumeln: .35, kriechen: .3 }[o.weg?.gang] || 1)), L = o.weg?.L ? o.weg.L : o.weg?.gang === 'galopp' ? cl(1.6 + vt * .24, 1.7, 4.2) : g.L, c = s / L, gal = o.weg?.gang === 'galopp' ? vn : 0, tau = o.weg?.gang === 'taumeln' ? vn : 0, kri = o.weg?.gang === 'kriechen' ? vn : 0, sch = o.weg && !gal && !tau && !kri ? vn : 0, zi = wert(o.zittern, t);
    f.obj.position.set(pos.x, y, pos.z); f.obj.rotation.set(0, yaw * G, 0); f.obj.updateMatrixWorld(true); const dir = v(sin(yaw * G), 0, cos(yaw * G)), quer = v(cos(yaw * G), 0, -sin(yaw * G));
    // Takt des Koerpers: Galopp staucht und streckt den Ruecken, Schritt wiegt, Taumeln knickt auf einem Bein ein
    const w2 = 2 * PI * c, wu = (o.wucht ?? 1), hart = o.hart ?? 1, at = sin(t * 2 * PI * .36), al = ns(t * .31, 5), kn = Math.max(0, sin(w2 - .6)) ** 3; h.y += gal * .11 * wu * sin(w2 - 1.9) + sch * .025 * cos(2 * w2) - tau * .11 * kn + at * .008 + zi * .006 * ns(t * 13, 2); h.n += gal * (11 * wu * sin(w2 - .3) - 4) + at * 1.2 + al * 1.5; h.c += gal * 20 * wu * sin(w2 + 1.5) + at * 2.2 + tau * 9 * kn; h.r += sch * 4 * sin(w2) + tau * (7 * sin(w2) - 5 * kn) + kri * 7 * sin(w2) + ns(t * .4, 9) * 1.6; const dreh = sch * 5 * sin(w2 + 1) + kri * 15 * sin(w2 + .4) + tau * 7 * sin(w2 + .5) + gal * (4 + 5 * (wu - 1)) * sin(w2) + ns(t * .33, 11) * 2; h.r += gal * 7 * (wu - 1) * sin(w2 + .8);
    if (o.haltung) h = o.haltung(h, t) || h;
    const T = [['Right', -1, 0], ['Left', 1, 1]].map(([sd, sg, i]) => [sd, sg, tritt(s, L, g.off[i] - g.du / 2, g.du), tritt(s, L, g.off[i + 2] - g.du / 2, g.du)]);
    let sx = tau * .06 * sin(w2 + .3); const bq = eq(h.n, dreh, h.r), H = K.Hips; H.quaternion.copy(bq); H.position.set(sx, h.y, h.z + gal * .10 * sin(w2 + .4)).add(v(this.ruhe.Hips.x, 0, 0).applyQuaternion(bq)); K.B_Hips.quaternion.copy(eq(2 * ns(t * .5, 21), 3 * ns(t * .37, 22), 0));
    const E = (n, x, y1, z) => K[n].quaternion.copy(eq(x, y1, z)); for (const [pre, d, m] of [['', 0, -1], ['B_', .13, 1]]) { const z = 2.4 * ns((t - d) * .6, 31 + m) + zi * ns(t * 11, m); E(pre + 'Spine', h.c * .30 + z, dreh * -.3, m * -2 + h.r * -.2); E(pre + 'Spine1', h.c * .38 + z, dreh * -.35, m * -3 + h.r * -.25); E(pre + 'Spine2', h.c * .32 + z, dreh * -.35, m * -3 + h.r * -.25); }
    f.obj.updateMatrixWorld(true);
    // Hinterbeine: A rechts, B links
    const erde = (z, b, sg, T_) => { const q = w ? w.pos(T_.ort) : new THREE.Vector2(pos.x, pos.z), r = v(q.x, 0, q.y).addScaledVector(dir, z).addScaledVector(quer, sg * b); r.y = y; return r; }, fuesse = [], haende = [];
    for (const [sd, sg, Tf] of T) { const p = sg < 0 ? A : B, y0 = p.w0[sd + 'Foot'].y, lahm = tau && sg > 0 ? .35 : 1, z = sp ? v(...(t < sp.t0 ? sp.von : sp.nach)).addScaledVector(dir, h.fz).addScaledVector(quer, sg * h.fb) : erde(h.fz, h.fb, sg, Tf); let pitch = 0; z.y = (sp ? (t < sp.t0 ? sp.von[1] : sp.nach[1]) : y) + y0; const lift = Tf.heb * vn;
      if (h.luft) { z.y += h.luft * (sg < 0 ? .8 : 1) + .05 * ns(t * .9, sg + 60); z.addScaledVector(dir, .10 * sin(t * 1.9 + sg)); pitch = 38 * cl(h.luft / .3); }
      z.y += lift * g.hoch * lahm; if (lift) { z.addScaledVector(dir, -.22 * g.hin * cl(1 - Tf.q * 1.6) * vn); pitch = mix(62, -8, weich(Tf.q * 1.2)) * lift * (kri ? .3 : 1); } else if (Tf.last > .6 && vn) pitch = 40 * weich((Tf.last - .6) / .4) * vn * (kri ? 0 : 1);
      if (flug) { const q = cl(fu), l = v(0, 0, 0).copy(pos).addScaledVector(dir, mix(-1.42, -.10, zw(q, .30, .95))).addScaledVector(quer, sg * h.fb); l.y = y + mix(.12, .16, q) + .30 * sin(PI * q); z.lerp(l, flug); pitch = mix(pitch, mix(75, 5, zw(q, .3, .95)), flug); }
      const lieg = cl((h.kn - 1) / 1.2); pitch = mix(pitch, 74, lieg); z.y += lieg * .04; const kp = dir.clone().multiplyScalar(1 - lieg * .7).add(v(0, .35 - lieg * .35, 0)).addScaledVector(quer, sg * h.kn); p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', z, kp); p.fuss(sd, yaw + sg * (9 + 26 * h.kn * .5), pitch); fuesse.push(z); }
    // Vorderarme: A rechts, B links. Am Boden: flache Hand, Finger gespreizt, Ellbogen nach aussen
    for (const [sd, sg, , Th] of T) { const p = sg < 0 ? A : B, S = pw(p.k[sd + 'Arm']), hz = sp ? v(...(t < sp.t0 ? sp.von : sp.nach)).addScaledVector(dir, h.hz).addScaledVector(quer, sg * h.hb) : erde(h.hz, h.hb, sg, Th), lift = Th.heb * vn; hz.y = (sp ? (t < sp.t0 ? sp.von[1] : sp.nach[1]) : y) + .115 + lift * g.hoch * .9; const roll = lift ? sin(PI * Th.q) : 0;
      let z = { p: hz, F: dir.clone().addScaledVector(quer, sg * .22).add(v(0, -.05 - .9 * roll * cl(1 - Th.q * 1.3) * vn, 0)), N: v(0, -1, 0), pol: quer.clone().multiplyScalar(sg * h.ell).add(v(0, .35, 0)).addScaledVector(dir, -.8), fi: mischF(FINGER.boden, FINGER.klaue, roll * .8) };
      if (h.k < 1) { const sw = vn * .16 * sin(w2 + (sg > 0 ? 0 : PI)) + .04 * ns(t * .5, sg + 8), l = { p: S.clone().addScaledVector(quer, sg * h.ax).add(v(0, h.ay, 0)).addScaledVector(dir, h.az + sw), F: v(0, -1, 0).addScaledVector(dir, .35 + sw), N: quer.clone().multiplyScalar(-sg).addScaledVector(dir, -.3), pol: quer.clone().multiplyScalar(sg * .8).addScaledVector(dir, -1), fi: zuck(p, sd, t, FINGER.lang) }; z = mH(l, z, h.k); }
      if (flug) { const q = cl(fu), l = pos.clone().addScaledVector(dir, mix(.95, 1.15, q)).addScaledVector(quer, sg * mix(.42, .60, q)); l.y = y + mix(1.75, .25, zw(q, .35, 1)); z = mH(z, { ...z, p: l, F: dir.clone().add(v(0, .2 - q * .6, 0)), N: v(0, -1, 0).addScaledVector(dir, .5), fi: FINGER.klaue }, flug); }
      const gr = o.griff?.[sd] && punkt(o.griff[sd], t); if (gr) { const d = gr.clone().sub(S).normalize(); z = mH(z, { p: gr.clone().addScaledVector(d, -.13), F: d.clone().add(v(0, .3, 0)), N: dir.clone().negate().add(v(0, -.4, 0)), pol: quer.clone().multiplyScalar(sg).addScaledVector(dir, -.5), fi: FINGER.kante }, wert(o.griffK, t, 1)); }
      if (o.greif && sd === 'Right') { const q = o.greif, a = zw(t, q.t0, q.t0 + .16), e = zw(t, q.t1 ?? q.t0 + .5, (q.t1 ?? q.t0 + .5) + .35), k = a * (1 - e), Z = punkt(q.ziel, t), hol = zw(t, q.t0 - .45, q.t0 - .02) * (1 - a); if (hol) z = mH(z, { ...z, p: S.clone().addScaledVector(quer, -.35).addScaledVector(dir, -.10).add(v(0, .45, 0)), F: v(0, 1, 0).addScaledVector(dir, .4), N: dir, fi: FINGER.klaue }, hol); if (k) { const d = Z.clone().sub(S).normalize(); z = mH(z, { ...z, p: Z.clone().addScaledVector(d, -.22), F: d, N: v(0, -1, 0), pol: v(0, 1, 0).addScaledVector(quer, -.6), fi: mischF(FINGER.klaue, FINGER.kante, zw(t, q.t0 + .12, q.t0 + .24)) }, k); } }
      p.schulter = 0; this.zAussen ||= {}; this.zAussen[sd] = z; p.arm(sd, z); haende.push(z.p); }
    f.obj.updateMatrixWorld(true);
    // Koepfe: beide sehen das Ziel, B etwas spaeter und schief
    const hals = wert(o.hals, t), Z = punkt(o.blick, t, null) || pos.clone().addScaledVector(dir, 6).add(v(0, y + 1.1, 0)), Zb = punkt(o.blick2 ?? o.blick, t - .16, null) || Z, grund = .03 + .10 * h.k;
    let rA = wert(o.rutsch, t), rB = wert(o.rutsch2, t, .55); const ge = o.gesicht, gu = ge ? t - ge.t0 : -1; if (ge) rA = Math.max(rA, gu < 0 ? 0 : .95 * zug(gu / 1.1, .04) - .55 * zug((gu - 1.65) / .55, 0) - .40 * zug((gu - 2.3) / .35, .02) + .06 * sin(PI * cl((gu - 2.75) / .4)));
    const sk = h.k, sv = h.k * (o.spreiz ?? .1);   // auf allen vieren stehen die Haelse auseinander, damit man beide Gesichter sieht
    halskette(A, { lang: grund + .30 + hals * .95, ziel: Z, roll: -9 + 7 * ns(t * .37, 3) - (ge ? 7 * zw(gu, 0, 1) * (1 - zw(gu, 1.6, 2.6)) : 0), bogen: [-14 * h.k + 22 * hals + 20 * sv, -10 - 12 * sk, 9 + 9 * sk], max: 135, wellen: 2 + 3 * hals + zi * 2, t }); halskette(B, { lang: grund + .38 + hals * .95, ziel: Zb, roll: 15 + 9 * ns(t * .29, 7), bogen: [-10 * h.k + 26 * hals - 24 * sv, 12 + 12 * sk, -12 - 9 * sk], max: 135, wellen: 2.6 + 3 * hals + zi * 2, t: t + 3 });
    // Innere Arme: A links, B rechts
    for (const [p, sd, sg, zt] of [[A, 'Left', 1, 0], [B, 'Right', -1, 1.7]]) {
      const n = (a, b) => ns(t * a + zt, b), m = pw(A.k.Spine2).lerp(pw(B.k.Spine2), .5), bq2 = qw(p.k.Spine2), R = (...q) => v(...q).applyQuaternion(bq2), greifen = sin(t * 1.3 + zt * 2);
      let z = { p: m.clone().add(R(sg * (h.ix + .03 * n(.7, 4)), h.iy + .05 * n(.6, 6) + gal * .06 * sin(w2 + zt), h.iz + .05 * greifen + .02 * n(.9, 8))), F: R(sg * .10, h.k * .7 - .1 + .2 * n(.5, 2), 1), N: R(-sg * .5, -1, .1), pol: R(sg, -.7, -.1), fi: zuck(p, sd, t * 1.6, mischF(FINGER.klaue, FINGER.lang, .5 + .5 * greifen)) };
      if (o.halte) { const Hp = punkt(o.halte, t), k = wert(o.fest, t, 1), P2 = Hp.clone().addScaledVector(quer, sg * .15).addScaledVector(dir, .10); P2.y += sg > 0 ? .10 : -.12; z = mH(z, { p: P2, F: quer.clone().multiplyScalar(-sg).addScaledVector(dir, .35), N: dir.clone().negate(), pol: quer.clone().multiplyScalar(sg).add(v(0, -.5, 0)), fi: { ...FINGER.kante, f: FINGER.kante.f.map((x) => x.map((y1) => y1 * .55)) } }, k); }
      if (ge && sd === 'Right') { const k = zw(gu, .75, 1.45) * (1 - zw(gu, 2.75, 3.5)); if (k > 0) { const c0 = A.kopfP(.055, A.kinnY * .80 - .074 * rA, A.gesichtsZ(.05, A.kinnY * .75) + .012 + .05 * (1 - zw(gu, 1.2, 1.55))), Fh = A.dir(-.18, .92, -.22, 'Head').normalize(), Nh = A.dir(-.20, .25, -.95, 'Head'); z = mH(z, { p: c0.clone().addScaledVector(Fh, -p.hand.Right.lang * .95), F: Fh, N: Nh, pol: quer.clone().multiplyScalar(-.3).add(v(0, -.6, 0)).addScaledVector(dir, -2), fi: { f: [[4, 14, 10], [4, 12, 10], [6, 14, 10], [10, 18, 12]], d: [-24, 4], s: 9 } }, k); } }
      p.schulter = 0; if (!(o.kralle && sd === 'Left')) p.arm(sd, z); else this.zInnen = z; (this.zIn ||= {})[sd] = z;
    }
    // Eigene Vorgaben je Arm (nach den Koepfen gerechnet): o.arm4 = { AL, AR, BL, BR } -> (z, Hilfen) => neues Ziel. A = rechter Koerper, B = linker; aussen AR und BL, innen AL und BR
    if (o.arm4) for (const [n, p, sd, sg] of [['AR', A, 'Right', -1], ['BL', B, 'Left', 1], ['AL', A, 'Left', 1], ['BR', B, 'Right', -1]]) { const fn = o.arm4[n]; if (!fn) continue; const au = n === 'AR' || n === 'BL', z0 = au ? this.zAussen[sd] : this.zIn[sd], z = fn(z0, { t, p, sd, sg, dir, quer, S: pw(p.k[sd + 'Arm']), D: this }); if (z && z !== z0) { p.schulter = 0; p.arm(sd, z); (this.zWar ||= {})[n] = [z.p.clone(), p, sd]; if (au) haende[n === 'AR' ? 0 : 1] = z.p; } }
    this.krallen(t, o, { y, dir, quer, yaw });
    // Stofffetzen haengen nach unten und wehen gegen die Fahrt
    for (let i = 1; i <= 10; i++) { const b = K['Fetzen' + i], pq = qw(b.parent), weh = cl(vt * 9 + (flug ? 40 : 0), 0, 72), sw = 9 * ns(t * 1.3 + i * .7, 50 + i) + vn * 12 * sin(2 * w2 + i), ra = eq(weh + sw, yaw * 0, 0), welt = new Q().setFromAxisAngle(UP, yaw * G).multiply(ra).multiply(eq(0, 0, 8 * ns(t * 1.1, 60 + i))); const halb = pq.clone().slerp(welt, .82); b.quaternion.copy(pq.invert().multiply(halb)); }
    // Gesichter
    const maul = wert(o.maul, t), maul2 = wert(o.maul2 ?? o.maul, t - .05), M = {}, Z_ = []; for (const [p, fx, pre, z, ma, ru, bl] of [[A, this.fA, '', Z, maul, rA, 0], [B, this.fB, 'B_', Zb, maul2, rB, .3]]) { p.t = t; p.o = { zittern: 0 }; p.e = p.gefuehl(t, o.emo); p.gang = null; p.blickW = z; p.gesicht(t, { dazu: o.dazu, blick: [] }); const m = { ...fx.m }, l = p.lippen(t), zu = schluss(l, ma), auf = cl((ma + (l ? .30 * l.laut * l.kiefer * (.5 + ma) : 0) + (ma > .1 ? .05 * ns(t * 2.3, 70 + bl * 10) : 0)) * (1 - zu)); if (ma > .12) for (const q of ['kiefer', 'spalt', 'press', 'spitz']) m[q] = (m[q] || 0) * (q === 'press' ? mix(1 - cl(ma * 2), 1, zu) : 1 - cl(ma * 2)); m.maul = auf; m.ekel = o.ekel !== undefined ? wert(o.ekel, t) : cl(.45 + .55 * weich(auf / .6) + .5 * weich(ru)); m.finger = o.finger !== undefined ? wert(o.finger, t) : fingerAus(auf); m.rutsch = cl(ru + .03 * ns(t * 1.9, 80 + bl * 10) * (ru > .1 ? 1 : 0), 0, 1.15); for (const q in m) M[pre + q] = m[q]; Z_.push([p, m]); }
    M.schwarz = wert(o.schwarz, t); f.mimik(M); for (const [p, m] of Z_) p.gebiss(m.kiefer > .6 ? .6 + .16 * (1 - Math.exp((.6 - m.kiefer) / .16)) : m.kiefer || 0, m); for (const [p, m] of Z_) zungeTief(p, m.kiefer || 0); for (const q of [K.Head, K.B_Head]) q.scale.setScalar(o.kopfG ?? 1.12); f.obj.updateMatrixWorld(true); Z_.forEach(([p, m], i) => this.lk[i].stelle({ gross: .91, t: t + i * 2.3, maul: m.maul, eng: 1, blick: p.blickW, rutsch: Math.min(1.1, (i ? rB : rA) * 1.0), glut: o.glut ?? 1, hell: o.hell ?? .14, boese: i ? -.5 : -.9 })); f.obj.updateMatrixWorld(true); A.kopfW = this.lk[0].augeW.clone(); B.kopfW = this.lk[1].augeW.clone(); this.kopfW = A.kopfW; this.kopf2W = B.kopfW;
    return { kopf: A.kopfW, kopf2: B.kopfW, mund: A.mundP(), haende, fuesse, tempo: vt, auftritt: g.off.reduce((n, a) => n + Math.max(0, Math.floor(s / L - a + g.du / 2) + 1), 0) };
  }
  // Kralle ziehen: B streckt die linke Hand vor, die innere linke Hand von A greift eine Kralle, zwei Rucke, heraus, zeigen, fallen lassen
  krallen(t, o, { y, dir, quer, yaw }) {
    const K = this.K, A = this.A, B = this.B, weg_ = (n) => K['B_Kralle_Left' + n]?.scale.setScalar(1e-4); for (const n of o.ohneKralle || []) weg_(n); const kr = o.kralle; if (!kr) return; const n = kr.finger || 'Index', u = t - kr.t0, b = K['B_Kralle_Left' + n];
    const hin = zw(u, 0, .75) * (1 - zw(u, 3.7, 4.4)), m = pw(A.k.Spine2).lerp(pw(B.k.Spine2), .5), ruck = (a) => (u > a && u < a + .34 ? sin(PI * (u - a) / .34) : 0), zieh = ruck(1.15) + ruck(1.52) * 1.3, los = zug((u - 1.86) / .16, .15), zeig = zw(u, 2.15, 2.75);
    const S = pw(B.k.LeftArm), pB = m.clone().addScaledVector(quer, .30).addScaledVector(dir, .66).add(v(0, -.30 + zieh * .015 - los * .05 * (1 - zeig), 0)).addScaledVector(quer, los * .05 * (1 - zeig)); let zB = { p: pB, F: dir.clone().addScaledVector(quer, -.55).add(v(0, -.02, 0)), N: v(0, 1, 0).addScaledVector(quer, -.30), pol: quer.clone().add(v(0, -.8, 0)), fi: { f: ['Index', 'Middle', 'Ring', 'Pinky'].map((q, i) => (q === n ? [2, 6, 4] : [44 + i * 4, 40, 26])), d: [-10, 6], s: 6 } };
    B.arm('Left', mH(this.zAussen.Left, zB, hin)); K.B_Hips.updateWorldMatrix(true, true); const wur = pw(b), kq = qw(b), F3 = pw(B.k['LeftHand' + n + '3']), kd = wur.clone().sub(F3).normalize(), griffP = wur.clone().addScaledVector(kd, .065);
    const F = quer.clone().multiplyScalar(.30).addScaledVector(dir, .35).add(v(0, .55, 0)).sub(kd.clone().multiplyScalar(.75)).normalize(), N = kd.clone().multiplyScalar(-.2).add(v(0, -.55, 0)).addScaledVector(quer, .8), reich = A.hand.Left.m3 + .045, h0 = griffP.clone().addScaledVector(F, -reich).addScaledVector(N.clone().normalize(), -.055), frei = h0.clone().addScaledVector(kd, .06 * zieh * .5 + .34 * los).lerp(m.clone().addScaledVector(dir, .80).addScaledVector(quer, .02).add(v(0, -.16, 0)), zeig);
    const anf = zw(u, .25, .95), end = zw(u, 3.75, 4.4), kz = anf * (1 - end), offen = zw(u, 3.52, 3.64), zA = { p: frei, F: F.clone().lerp(dir.clone().add(v(0, .8, 0)), zeig), N: N.clone().lerp(dir.clone().negate().add(v(0, .2, 0)), zeig * .8), pol: quer.clone().multiplyScalar(.6).add(v(0, -1, 0)), fi: mischF(mischF(FINGER.lang, FINGER.spitz, zw(u, .8, 1.05)), FINGER.lang, offen) }; A.arm('Left', mH(this.zInnen, zA, kz));
    // Fingerspitzen genau an die Kralle setzen
    const spitze = () => { const i = pw(A.k.LeftHandIndex3), d = pw(A.k.LeftHandThumb3), q = qw(A.k.LeftHand); return [i.lerp(d, .5).add(A.hand.Left.F.clone().applyQuaternion(q).multiplyScalar(.03)), q]; };
    if (kz > 0 && zeig < 1) for (let i = 0; i < 3; i++) { K.Hips.updateWorldMatrix(true, true); const soll = griffP.clone().addScaledVector(kd, .34 * los + .03 * zieh), d = soll.sub(spitze()[0]).multiplyScalar((1 - zeig) * zw(u, .55, .98)); if (u < .98) d.multiplyScalar(.6); zA.p = zA.p.clone().add(d); A.arm('Left', mH(this.zInnen, zA, kz)); }
    if (u < 1.86) return; K.Hips.updateWorldMatrix(true, true); // Kralle sitzt jetzt in der ziehenden Hand
    const [gp] = spitze(), e = zw(u, 1.86, 2.0), wo = griffP.clone().addScaledVector(kd, .34 * los).lerp(gp, e), dreh = kq.clone().slerp(new Q().setFromUnitVectors(kd.clone().applyQuaternion(kq.clone().invert()), v(0, 1, 0).addScaledVector(quer, .3).normalize()), zeig);
    let p = wo, fall = u - 3.56; const kdN = kd.clone().applyQuaternion(kq.clone().invert()).applyQuaternion(dreh); p = p.addScaledVector(kdN, -.05); let q2 = dreh; if (fall > 0) { if (this.fallP?.t0 !== kr.t0 || !kr.boden) { /* reine Funktion: Startpunkt ist die Hand im selben Augenblick, danach nur noch Hoehe */ } const hoehe = p.y - 4.9 * fall * fall; p = p.clone(); p.y = Math.max(y + .02, hoehe); q2 = eq(fall * 300 * (hoehe > y + .02 ? 1 : 0) + (hoehe > y + .02 ? 0 : 88), yaw + 30, 0).multiply(dreh); if (fall > .75) { b.scale.setScalar(1e-4); return; } }
    const pa = b.parent; pa.updateWorldMatrix(true, false); b.position.copy(p.clone().applyMatrix4(pa.matrixWorld.clone().invert())); b.quaternion.copy(qw(pa).invert().multiply(q2));
  }
}
export function mH(a, b, k) { if (k <= 0) return a; if (k >= 1) return b; const r = (x, y) => { const q = v(x).normalize().lerp(v(y).normalize(), k); return q.lengthSq() < 1e-4 ? v(y) : q.normalize(); }, p = a.p.clone().lerp(b.p, k); p.y += sin(PI * k) * a.p.distanceTo(b.p) * .10; return { p, F: r(a.F, b.F), N: r(a.N, b.N), pol: r(a.pol, b.pol), fi: mischF(a.fi, b.fi, k) }; }

// Hand umschliesst ein rundes Ding (Arm, Handgelenk, Stange): m Mitte, achse Laengsrichtung, N Richtung der Handflaeche, r Halbmesser, zu 0 offen .. 1 fest
export const umfass = (p, sd, m, achse, N, r = .045, zu = 1, vor = .46) => { const h = p.hand[sd], d = v(achse).normalize(), n = v(N); n.addScaledVector(d, -n.dot(d)).normalize(); const hd = new V3().crossVectors(h.F, h.N).dot(h.D) > 0 ? 1 : -1, F = new V3().crossVectors(n, d).multiplyScalar(hd), k = cl(1 - (r - .02) / .10, .3, 1), z = (a) => mix(4, a * k, zu); return { p: v(m).addScaledVector(F, -h.m3 * vor).addScaledVector(n, -(r + .022)), F, N: n, fi: { f: [0, 1, 2, 3].map((i) => [z(52 + i * 2), z(74), z(52)]), d: [mix(-20, 14, zu), mix(4, 30, zu)], s: mix(8, 1, zu) } }; };
// Handflaeche auf eine Stelle legen (Ohr, Brust, Wunde): P Stelle, F Fingerrichtung, N in die Flaeche hinein
export const auflegen = (p, sd, P, F, N, fi, vor = .52) => { const f = v(F).normalize(), n = v(N); n.addScaledVector(f, -n.dot(f)).normalize(); return { p: v(P).addScaledVector(f, -p.hand[sd].m3 * vor).addScaledVector(n, -.022), F: f, N: n, fi: fi || { f: [[14, 24, 16], [16, 26, 18], [18, 28, 18], [22, 30, 20]], d: [-8, 14], s: 7 } }; };

// ============================================================ Krallenhand allein
// Unterarm und Hand des Doppelwesens. zu(k) 0..1 schliesst die Finger; durch(w, punkt, richtung, k, t): Finger schieben sich in richtung durch einen Spalt an punkt 
class Krallen {
  constructor(f, mensch) {
    this.f = f; const s = this.s = mensch ? 'Right' : 'Left', nah = (n) => (mensch ? !n.startsWith('B_') : n.startsWith('B_')) && n.includes(s) && /Hand|ForeArm|Kralle/.test(n); this.k = {}; for (const n in f.knochen) if (n.startsWith('B_') !== !!mensch) this.k[n.replace(/^B_/, '')] = f.knochen[n]; this.nm = 'krallen';
    for (const o of f.netze) { if (!o.skeleton || !o.geometry.index) { o.visible = false; continue; } const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, bn = o.skeleton.bones.map((b) => nah(b.name.replace(/mixamorig:?/, ''))), ok = new Uint8Array(si.count); for (let i = 0; i < si.count; i++) { let w = 0; for (let q = 0; q < 4; q++) if (bn[si.getComponent(i, q)]) w += sw.getComponent(i, q); ok[i] = w > .6; } const a = g.index.array, n = []; for (let i = 0; i < a.length; i += 3) if (ok[a[i]] && ok[a[i + 1]] && ok[a[i + 2]]) n.push(a[i], a[i + 1], a[i + 2]); if (!n.length) { o.visible = false; continue; } g.setIndex(n); }
    this.sp = new Spieler({ obj: f.obj, knochen: this.k, netze: f.netze.filter((o) => o.visible), info: f.info, nm: 'krallen', mimik() {} }, {}, []); this.obj = f.obj; this.k_ = 0; f.obj.visible = false; }
  zu(k) { this.k_ = k; return this; }
  // p = Handgelenk, F = Fingerrichtung, N = Handflaeche (Welt)
  lege(p, F, N, t = 0, fi = null) {
    const sp = this.sp, s = this.s, sg = s === 'Left' ? 1 : -1; for (const n in this.f.knochen) this.f.knochen[n].quaternion.identity(); this.k[s + 'HandThumb1'].scale.setScalar(1); this.obj.visible = true; this.obj.position.set(0, 0, 0); this.obj.rotation.set(0, 0, 0); this.obj.updateMatrixWorld(true); const f = v(F).normalize(), S = pw(this.k[s + 'Arm']), L = sp.ruhe[s + 'ForeArm'].length() + sp.ruhe[s + 'Hand'].length(), ziel = v(p); this.obj.position.copy(ziel).addScaledVector(f, -L * .985).sub(S); this.obj.updateMatrixWorld(true); sp.schulter = 0;
    sp.arm(s, { p: ziel, F: f, N: v(N), pol: v(N).negate().addScaledVector(UP, -.4), fi: fi || mischF({ ...FINGER.lang, s: 9 }, FINGER.klaue, this.k_) }); this.obj.updateMatrixWorld(true); return this; }
  durch(w, punktP, richtung, k, t = 0, quer = null) {   // quer = Richtung, in der der Spalt lang ist (Vorgabe: waagerecht)
    if (w && this.obj.parent !== w.s) w.s.add(this.obj); const F = v(richtung).normalize(), z = quer ? v(quer).normalize() : Math.abs(F.y) > .8 ? v(1, 0, 0) : new V3().crossVectors(UP, F), N = new V3().crossVectors(z, F).normalize(), reich = this.sp.hand[this.s].m3 + .20, tast = (i) => 5 * ns(t * 1.9 + i * .8, 7 + i), zu = this.k_;
    // im Spalt liegen die Finger flach uebereinander, erst dahinter kruemmen sie sich
    const vor = mix(-reich - .02, -this.sp.hand[this.s].lang - .012, k), kr = zw(k, .55, 1), fi = { f: [0, 1, 2, 3].map((i) => [-7 - 13 * kr, -12 + 46 * kr + tast(i) * kr + 14 * zu, -24 + 34 * kr + tast(i + 4) * kr + 14 * zu]), d: [-10, -10], s: 2 + 4 * kr }; if (k <= 0) { this.obj.visible = false; return this; } this.lege(v(punktP).addScaledVector(F, vor), F, N, t, fi); this.k[this.s + 'HandThumb1'].scale.setScalar(.02); this.obj.updateMatrixWorld(true); return this; }   // Daumen bleibt hinter dem Spalt
}
export async function krallen(o = {}) { const f = await M.ladeFigur('/modelle/mm-doppel.glb'); return new Krallen(f, o.seite === 'rechts'); }
export function neuesWesen(f, reden = [], art = {}) { f.nm ||= 'wesen'; return f.info.doppel ? new Doppel(f, reden, art) : new Falsch(f, reden, art); }
export async function wesenLaden(plan, woerter) { const [a, b, d] = await Promise.all(['falsch', 'falsch', 'doppel'].map((n) => M.ladeFigur(`/modelle/mm-${n}.glb`))); a.nm = 'wesen'; b.nm = 'wesen2'; d.nm = 'doppel'; for (const f of [a, b, d]) f.obj.visible = false; const W = plan && woerter ? woerter(plan, 'wesen') : []; return { falsch: neuesWesen(a, W), falsch2: neuesWesen(b, W, { tempo: 1.4 }), doppel: neuesWesen(d, W) }; }
