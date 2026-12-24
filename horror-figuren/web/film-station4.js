// "Station vier" – Nachtwache auf der letzten Station: Wer ist Pfleger, wer sitzt in Zimmer 9? Drehbuch: film/station4.md, alle Zeiten aus plan.json.
import { THREE, M, R, v, ns, cl, zug, spur, umStab, plan, Z, zt, weich, mix, V, zw, an, SP, lena, vera, tobias, wolff, anheften, hand, inZange, lageQ, lageZ, leseLage, leseHand, rolle, schnitte } from '/regie-station4.js';
import { schwesternzimmer, flur, zimmerNeun } from '/orte-station4.js'; import { LOOKS } from '/paare.js'; import { amKopf, handAm, inHand, kabel, tief } from '/hoerer.js'; import { GRIFF } from '/griffe-station4.js';
const W = 1080, H = 1920, PI = Math.PI, GR = PI / 180, sin = Math.sin, cos = Math.cos; await document.fonts.load('800 60px Mont');
const ma = new M.Maschine(document.getElementById('c'), { w: W, h: H, ss: 1, erhalten: true }), kam = new THREE.PerspectiveCamera(36, W / H, .04, 60), G = document.getElementById('o').getContext('2d');
const foto = await new THREE.TextureLoader().loadAsync('/bilder/s4-ines.jpg'); foto.colorSpace = THREE.SRGBColorSpace;
const sz = schwesternzimmer(foto), fl = flur(), z9 = zimmerNeun(), ORT = { sz, fl, z9 }, D = zt;

// ------------------------------------------------------------ Anbauteile und Handrequisiten
const gr = (bau, ...a) => { const g = new THREE.Group(); bau(sz.w, g, ...a); return g; };
const verkehrt = anheften(vera, 'Spine2', .088, vera.auge0 - .385, (w, g) => { const h = R.gruppe(w, 0, 0, 0, 0, g); h.rotation.z = .10; R.ausweisVerkehrt(w, h); }), veraKarte = anheften(vera, 'Spine2', .088, vera.auge0 - .385, (w, g) => { R.karte(w, g); R.clip(w, g); }), bund = anheften(wolff, 'Hips', -.115, wolff.w0.Hips.y + .035, (w, g) => { const q = R.wz(w, g); q.b(.022, .040, .010, 0, .010, 0, '#15171a', { r: .003 }); const h = R.gruppe(w, 0, -.030, .006, .5, g); R.schluesselbund(w, h); });
{ const g = R.gruppe(sz.w, 0, 0, 0, 0, veraKarte); g.position.y = 0; }
const taschenZettel = anheften(lena, 'Spine2', .070, lena.auge0 - .292, (w, g) => { const q = R.wz(w, g); q.b(.058, .040, .003, 0, .004, 0, '#f3efe1', { r: .0008, rz: .06 }); q.b(.057, .0012, .0034, 0, .0235, .0002, '#cfc8b2', { r: .0004, rz: .06, kante: .4 }); }, .002);
const gruenTex = R.zettelTex('gruen'), blauTex = R.zettelTex('blau'), blattG = R.blatt(sz.w, gruenTex), blattB = R.blatt(sz.w, blauTex), schnipsel = R.blatt(sz.w, R.schnipselTex(), .090, .045), stift = gr(R.stift), handy = gr(R.handy), karte = gr((w, g) => { R.karte(w, g); R.clip(w, R.gruppe(w, 0, -.012, 0, 0, g)); }), tasse = gr(R.tasse), band = gr(R.armband), ho = gr(R.hoerer4), kab = new THREE.Mesh(new THREE.BufferGeometry(), M.mat('#c9c1aa', { kante: .35 })); kab.castShadow = true; kab.frustumCulled = false; const LOSE = { blattG, blattB, schnipsel, stift, handy, karte, tasse, band, ho, kab }; blattB.userData.v.material.emissiveIntensity = .3;
let fortAlt = -1; const blauBis = (n) => { n = Math.round(n); if (n !== fortAlt) { SPITZE = blauTex.mal(n); fortAlt = n; } return SPITZE; }; let SPITZE = [0, 0]; const zeichenBis = (r) => R.REGELN.slice(0, r).flat().join('').length;
const leg = (g, p, q) => { g.visible = true; g.position.copy(p); if (q) g.quaternion.copy(q); }, flach = (ry = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, ry, 0, 'YXZ')), dq = (rx, ry, rz) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'));

// ------------------------------------------------------------ Zustaende ueber die Zeit
const TI = .7525, SB = v(-.30, TI, -.535), GZ0 = v(.18, TI, -.98), GZ1 = v(-.02, TI + .0006, -.78);   // Tischhoehe, blaues Blatt, gruener Zettel vorher/nachher
const druckF = an('KNOPF+.75~ABRISS+.05; KNOPF2+.45~LOS+.10; LOS+3.45~T6e+.35; L14-.35~KRACH+.10; DRUECK+.55~T21e+.10'), GED = (t) => weich(druckF(t));
const KLP = an('KLAPPEAUF+.75~TUER+.9; V17-.75~BLATTe+20', .55), TU9 = (t) => .95 * (zw(t, 'TUER+1.25', 'TUER+2.0') - zw(t, 'TUER+3.15', 'TUER+3.85')), KN9 = (t) => zw(t, 'TUER+.45', 'TUER+1.05') - zw(t, 'TUER+1.6', 'TUER+2.0');
const LADE = (t) => (t < D('SCHUBLADE') ? 0 : t < D('L6') ? .24 * (1 - zw(t, 'SCHUBLADE+.7', 'SCHUBLADE+1.75')) : .30 * zug((t - D('LADE+.55')) / .42, .04)), HAHN = (t) => zw(t, 'HAHN+.9', 'HAHN+2.0'), WASSER = (t) => t > D('WASSER+6.1') && HAHN(t) < .8, WZ = .6;
const DUNKEL = [D('LICHTAUS+2.35'), D('LICHTAN+1.05')], dunkel = (t) => t > DUNKEL[0] && t < DUNKEL[1], AUF = (t) => (t < D('ZUMAUFZUG') ? 0 : t < D('RUNDE') ? 1 - zw(t, 'TUERZU+.4', 'TUERN+.9') : t < D('LICHT') ? zw(t, 'AUFZUG+2.35', 'AUFZUG+3.5') : 1 - zw(t, 'GEHT+3.0', 'GEHT+4.6')), KARTE_ROT = (t) => t > D('KARTENROT+.55') && t < D('L28') && (t - D('KARTENROT')) % .7 < .5;
const lampen = (t) => { if (t < D('RUNDE')) return [1, 1, 1, 1, 1, 1]; if (t > D('PLING') && t < D('STILLE')) return [1, 1, 1, 1, 1, 1]; if (dunkel(t)) return [0, 0, 0, 0, 0, 0]; const L = [.8, .8, .8, .8, .8, .8], fl2 = (z) => (t > D(z) ? 0 : t > D(z) - .28 && Math.floor(t * 19) % 2 ? .25 : .8); if (t > D('LADE')) { L[0] = fl2('LAMPE+.75'); L[1] = fl2('LAMPE2+.55'); L[2] = fl2('LAMPE3+.55'); L[3] = fl2('GESTALT-.2'); if (t > D('GESTALT-.2')) L[4] = .45; } return L; };
const RUF = an('TITEL+.85~L0; RUFLICHT+.45~KNOPF+1.2; KAFFEE~KNOPF2+.9; L14-1~KRACH+3; KLAPPEAUF-3~KLAPPEAUF+1.2; LICHT~GEHT+5', .05);
const beben = (t) => { let m = 0; for (const [z, k] of [['FAUST+.55', 1], ['FAUST+1.35', 1], ['FAUST+2.15', 1], ['KRACH+.02', 2.2], ['KRACH+1.0', 1], ['KRACH+1.7', 1], ['KRACH+2.4', 1], ['V13-.6', .6], ['V13+1.2', .6], ['W7+.2', .6], ['V15+1.0', .6], ['V15+2.4', .6]]) { const x = t - D(z); if (x > 0 && x < .35) m = Math.max(m, k * Math.exp(-x * 13)); } return m; };
const KLINKE = (t) => weich(an('SCHATTEN+4.2~SCHATTEN+7.6', .8)(t)), SCH = (t) => { const s = t < D('KLAPPE') ? [D('SCHLURF+1.0'), 2.5] : null; if (s) return t < s[0] ? null : t < s[0] + s[1] ? mix(-.75, .75, (t - s[0]) / s[1]) : null; if (t < D('SCHATTEN')) return null; const a = D('SCHATTEN+.5'), b = D('SCHATTEN+9.6'); return t < a ? null : t < b ? mix(.75, 0, zug((t - a) / 1.9, 0)) : t < b + 2.2 ? mix(0, -.8, weich((t - b) / 2.2)) : null; };

// ------------------------------------------------------------ Orte zum Greifen
const SP9 = v(.84, 1.278, -7.967), knopfP = (t) => SP9.clone().add(v(0, 0, -.0058 * GED(t) + .035 * (1 - cl(druckF(t) * 1.6)))), KNAUF = v(.4250, 1.02, -7.918), klappP = (t) => { const a = 1.25 * KLP(t), y = -(R.K9.h - .012), z = .026; return v(0, R.K9.y + R.K9.h / 2 + .004 + y * cos(a) + z * sin(a), -8 + R.K9.dick / 2 + .009 - y * sin(a) + z * cos(a)); };
const tuerP = (p, a) => v(p).add(v(.51, 0, 8)).applyAxisAngle(v(0, 1, 0), -a).add(v(-.51, 0, -8));
const stiftDir = v(.30, .82, .42).normalize(), schreibP = (t) => { const s = blauBis(schreibN(t)), z = .5 + .5 * sin(t * 17); return SB.clone().add(v((s[0] - .5) * R.BLATT[0] + .0012 * sin(t * 31), .001 + .0006 * z, (s[1] - .5) * R.BLATT[1])); };
const schreibN = (t) => t < D('SCHREIBEN+.4') ? 0 : t < D('L3') ? mix(0, zeichenBis(1) + 22, (t - D('SCHREIBEN+.4')) / 4.2) : t < D('L4') ? zeichenBis(2) : t < D('KARTE') ? mix(zeichenBis(2), zeichenBis(3), zw(t, 'V6', 'V6e')) : t < D('L6#8') ? mix(zeichenBis(3), zeichenBis(4), zw(t, 'SCHUBLADE', 'L6#8')) : mix(zeichenBis(4), zeichenBis(5), zw(t, 'L6#8', 'L7#8')) + (t > D('L7#8') ? 1e9 : 0);
const pack = (t, i) => .175 * zw(t, 'DOSE+1.55', 'DOSE+2.75') * (i % 2 ? 1 : 1.02), packW = (x, y, z) => v(-1.77 + z, y, -1.12 - x);
const uOhr = (t) => zug((t - D('HOERER+1.35')) / 1.15, 0) * (1 - zug((t - D('TOT+3.0')) / 1.0, 0)), HAKEN = { p: v(.486, 1.34, 2.292), q: new THREE.Quaternion() }, hoLage = (t) => { const o = lena.lage(amKopf(lena, 'Right')), u = cl(uOhr(t)); return { p: HAKEN.p.clone().lerp(o.p, u).add(lena.dir(0, -.05, .22).multiplyScalar(sin(PI * u))), q: HAKEN.q.clone().slerp(o.q, u) }; };
const LS = v(-.40, 1.088, 2.374), schalterP = (t) => LS.clone().add(v(0, 0, -.05 * (1 - an('LICHTAUS+2.2~LICHTAUS+2.75; LICHTAN+.9~LICHTAN+1.4', .15)(t))));
const TASTE = v(1.176, 1.095, 2.67), ETAST = v(1.2 + .485 + .004, 1.015, 1.9 + .618 - .012), HW = v(-2.465, .925, -1.42);
const papierP = (t) => V([-.012, 1.515, -8.055], [-.012, 1.505, -7.885], zw(t, 'PAPIER+.3', 'PAPIER+1.35')), papierWeg = (t) => zw(t, 'PAPIER+2.0', 'PAPIER+3.0');
const HA = {
  haengen: 'haengen',
  schieb: hand((t) => GZ0.clone().lerp(GZ1, zw(t, 'ZETTEL+.35', 'ZETTEL+1.6')).add(v(.01, .004, -.065)), [-.12, -.22, 1], [0, -1, -.2], [-.7, .2, -.6], 'flach'),
  schreib: hand((t) => schreibP(t).addScaledVector(stiftDir, .030), [-.42, -.42, -.80], [-.55, -.72, .30], [1, -.25, .6], 'pinzette'), halt: hand(() => SB.clone().add(v(-.040, .003, -.055)), [.40, -.16, -1], [0, -1, .05], [-1, -.1, .5], 'flach'),
  gibKarte: hand((t) => kartP(t).add(v(.0, 0, .040)), [.12, .10, -1], [.35, -1, 0], [-.4, -1, .4], 'zange'), nimmKarte: hand((t) => kartP(t).add(v(.0, 0, -.040)), [-.15, -.15, 1], [.3, -1, 0], [.5, -1, -.5], 'zange'), halteKarte: hand((t, q) => q.brust(.02, .02, .30), (t, q) => q.dir(.5, .75, .30), (t, q) => q.dir(.7, -.1, -.55), (t, q) => q.dir(-1, -1, 0), 'zange'),
  lade: hand((t) => v(.45, .665, -.395 + LADE(t)), [.05, -.55, -.85], [0, -.85, .5], [-.8, -.2, .9], 'haken'), ladeZu: hand((t) => v(.42, .700, -.398 + LADE(t)), [.05, -.30, -1], [0, -.9, -.45], [.9, -.3, .8], 'flach'),
  druck: hand(knopfP, [.16, -.10, -1], [-.25, -1, .1], [.5, -1, .4], 'druck'), klappe: hand(klappP, [-.12, .55, -.85], [.1, -.85, -.55], [.9, -1, .4], 'zange'),
  knauf: (t, s, q) => { const a = KN9(t) * 1.0, C = tuerP(KNAUF, TU9(t)), F = v(-.62, .74, -.22).applyAxisAngle(v(0, 0, 1), -a).applyAxisAngle(v(0, 1, 0), -TU9(t)), N = v(.05, .05, -1).applyAxisAngle(v(0, 1, 0), -TU9(t)); return { p: C.addScaledVector(F, -.082).addScaledVector(N, -.040), F, N, pol: v(1, -.9, .5), fi: FIK, fest: true }; },
  schalter: hand(schalterP, [.05, -.06, 1], [0, -1, -.1], [-.4, -1, -.3], 'druck'), taste: hand((t) => TASTE.clone().add(v(-.05 * (1 - an('AUFZUG+1.55~AUFZUG+2.1', .15)(t)), 0, 0)), [1, -.05, .15], [0, -1, 0], [-.3, -1, .4], 'druck'), etaste: hand((t) => ETAST.clone().add(v(0, 0, -.05 * (1 - an('AUFZUG+5.5~KARTENROT+1.0', .15)(t)))), [.05, -.06, 1], [0, -1, 0], [-.4, -1, -.3], 'druck'),
  hahn: (t) => { const a = HAHN(t) * 1.5, F = v(.05, -.30, -1).applyAxisAngle(v(0, 1, 0), -a * .55); return { p: HW.clone().addScaledVector(F, -.080).add(v(0, .040, 0)), F, N: v(0, -1, .15), pol: v(.8, -.6, .7), fi: 'griff', fest: true }; },
  pack: hand((t) => packW(.085 + pack(t, 0), R_FACH + .062, .148), [-1, -.12, .10], [.15, -.30, -1], [.2, -1, .6], 'flach'), tuerS: hand(() => v(-1.42, 1.10, -1.02), [-1, .1, .1], [0, -.2, 1], [.2, -1, .8], 'flach'),
taschL: (t, s, q) => ({ p: q.brust(.115, lena.auge0 - .30 - q.w0.Spine2.y - .115, .150), F: q.dir(-.36, .93, .02), N: q.dir(-.05, 0, -1), pol: q.dir(.8, -1, .1), fi: 'flach' }),
  tasse: (t, s, q) => umStab(tasseM(t, q), [0, 1, 0], q.dir(1, 0, .15), q.dir(-1, -1, .2))(t, s, q), blattLies: leseHand(), blattTisch: hand(() => v(.13, TI + .005, -.56), [-.25, -.2, -1], [0, -1, 0], [-1, -.2, .6], 'flach'),
  hoerer: (t, s, q) => handAm(hoLage, GRIFF.lena, (x, y) => y.dir(-.8, -1, .3))(t, s, q), knieU: (t, s, q) => { const e = s === 'Left' ? 1 : -1, a = q.k.LeftLeg.getWorldPosition(v(0, 0, 0)).lerp(q.k.RightLeg.getWorldPosition(v(0, 0, 0)), .5); return { p: a.add(q.dir(e * .085, -.10, .075, 'Hips')), F: q.dir(-e, -.12, .05, 'Hips'), N: q.dir(0, 0, -1, 'Hips'), pol: q.dir(e, -.3, -.2, 'Hips'), fi: 'locker' }; },
  nimmPapier: hand((t) => v(papierP(t)).add(v(.03, -.004, .052)), [-.25, .10, -1], [-.2, -1, .1], [.8, -1, .5], 'zange'), schnipselHalt: hand((t, q) => q.brust(-.045, -.04, .34), (t, q) => q.dir(.55, .70, .30), (t, q) => q.dir(.55, -.1, -.65), (t, q) => q.dir(-1, -1, 0), 'zange'), gibPapier: hand((t) => v(papierP(t)).add(v(-.012, 0, -.042 - .16 * papierWeg(t))), [.05, -.03, 1], [0, -1, 0], [-.3, -1, -.4], 'zange'),
  tuerL: (t, s, q) => { const e = s === 'Left' ? 1 : -1, y = 1.25 + .16 * sin(t * 2.3 + e), x = .18 * e * -1 + .10 * sin(t * 1.7 + e * 2); return { p: v(.02 + x, y - .10, -1.60), F: v(-.12 * e * -1, 1, -.10), N: v(0, .05, -1), pol: v(-e, -1, .5), fi: 'gespreizt', fest: true }; },
  haemmer: (t, s, q) => { const e = s === 'Left' ? 1 : -1, k = Math.pow(Math.abs(sin((t * 2.6 + (e > 0 ? 0 : .5)) * PI)), .7); return { p: v(-.16 * e, 1.40 + .03 * k, -1.555 + .13 * k), F: v(0, 1, -.25), N: v(0, -.2, -1), pol: v(-e, -1, .4), fi: 'faust', fest: true }; },
  bandHalt: hand((t, q) => q.brust(-.055, .03, .29), (t, q) => q.dir(.55, .60, .40), (t, q) => q.dir(.6, -.2, -.6), (t, q) => q.dir(-1, -1, 0), 'zange'), bandNimm: hand(() => v(-1.225, .785, -.29), [-1, -.55, .25], [.25, -.8, -.4], [.4, -.6, -.9], 'zange'),
  offenKlappe: (t) => { const u = zw(t, 'HAND+.2', 'HAND+1.7'); return { p: v(-.02, 1.478 + .004 * sin(t * 1.3), mix(-1.95, -1.64, u)), F: v(.04, .03, 1), N: v(0, 1, -.03), pol: v(-.25, -1, -.5), fi: { f: [[4, 12, 8], [5, 13, 9], [7, 15, 10], [10, 18, 12]], d: [-12, 6], s: 4 }, fest: true }; },
  vorM: (t, s, q) => ({ p: q.kopfP(-.26, -.10, .20), F: q.dir(.25, .95, .05), N: q.dir(.5, -.1, -.8), pol: q.dir(-1, -.6, .1), fi: 'flach' }), muetze: (t, s, q) => ({ p: q.kopfP(-.125, .055, .155), F: q.dir(.50, .80, -.10, 'Head'), N: q.dir(.5, -.1, -.8, 'Head'), pol: q.dir(-1, -.4, .3), fi: 'flach', geraet: true }), guertel: (t, s, q) => { const h = q.k.Hips.getWorldPosition(v(0, 0, 0)), e = s === 'Left' ? 1 : -1; return { p: h.add(q.dir(e * .20, .09, .15, 'Hips')), F: q.dir(-e * .8, -.25, .25, 'Hips'), N: q.dir(0, 0, -1, 'Hips'), pol: q.dir(e, -.2, -.8, 'Hips'), fi: 'locker' }; },
  gefaltet: (t, s, q) => { const e = s === 'Left' ? 1 : -1; return { p: q.brust(e * .082, -.215 + (e > 0 ? .012 : 0), .225 + (e > 0 ? .030 : 0)), F: q.dir(-e * 1, -.12, .10), N: q.dir(0, -.05, -1), pol: q.dir(e, -.9, -.2), fi: 'locker' }; },
  uhrHand: (t, s, q) => ({ p: q.brust(.02, .02, .27), F: q.dir(-1, .12, .10), N: q.dir(.05, -.55, -1), pol: q.dir(1, -.6, .1), fi: 'faust' }), mund2: (t, s, q) => { const F = q.dir(.86, .42, -.10, 'Head').normalize(); return { p: q.mundP(-.012, -.030, .078).addScaledVector(F, -.078), F, N: q.dir(.1, .05, -1, 'Head'), pol: q.dir(-.7, -1, .25), fi: { f: [[10, 14, 8], [10, 16, 10], [12, 18, 10], [14, 20, 12]], d: [2, 6], s: 1 } }; },
  klinkeT: (t, s, q) => { const e = s === 'Left' ? 0 : 1, r = .010 * sin(t * 38) * (t > D('TREPPE+.4') && t < D('TREPPE+3') ? 1 : 0); return { p: v(-1.045 + r, 1.075 + .035 * e, 5.905 + .055 * (1 - e) + .02), F: v(-.9, -.15, -.28 + .3 * e), N: v(0, -1, .1), pol: v(.6, -1, .3 - .6 * e), fi: 'griff', fest: true }; }, faustT: (t, s) => { const e = s === 'Left' ? -1 : 1; return { p: v(-1.10, 1.36, 6.22 + e * -.15), F: v(-.35, 1, 0), N: v(-1, 0, 0), pol: v(.4, -1, -e * .5), fi: 'faust', fest: true }; },
  taschV: (t, s, q) => ({ p: q.brust(.13, vera.auge0 - .385 - q.w0.Spine2.y - .10, .165), F: q.dir(-.36, .93, .02), N: q.dir(-.05, 0, -1), pol: q.dir(.8, -1, .1), fi: 'flach' }), winkV: (t, s, q) => ({ p: q.brust(-.24, .02, .26), F: q.dir(.05 + .12 * sin(t * 5), 1, .10), N: q.dir(.1, .05, 1), pol: q.dir(-.8, -1, 0), fi: 'flach' }),
};
const FIK = { f: [[30, 44, 26], [26, 46, 28], [28, 46, 28], [36, 46, 28]], d: [2, 26], s: 7 }, R_FACH = 1.228, kartP = (t) => v(-.04 + .01 * sin(t), .97, -.77), tasseM = (t, q) => { const u = zw(t, 'KAFFEE+.8', 'KAFFEE+1.7') - zw(t, 'KAFFEE+3.0', 'KAFFEE+4.0'), a = q.brust(-.085, -.10, .30), b = q.mundP(-.062, -.045, .055); return a.lerp(b, u); };
const BL = { tisch: v(-.15, .78, -.70), blattS: SB, tafel: v(-.56, 1.55, -2.2), wuhr: v(.2, 2.12, -2.2), fotoP: v(.66, 1.60, -2.2), tuerSz: v(-1.12, 1.0, 2.4), klinke: v(-1.53, 1.06, 2.35), band: v(-.5, 1.1, -.4), blattL: v(-.1, 1.15, -1), spalt: v(-1.12, .02, 2.35), neun: v(0, 1.6, -8), schild9: v(-.86, 1.52, -8), sprech: SP9, ruf: v(0, 2.36, -8), klappe9: v(0, R.K9.y, -8), flurTief: v(0, 1.4, 6), flurHin: v(.1, 1.3, -8), anzeige: v(1.15, 2.345, 1.9), becken: v(-2.55, 1.0, -1.3), schrankI: v(-1.6, 1.29, -1.26), tel: v(.45, 1.35, 2.3), ladeP: v(.45, .60, -.2), tuerIn: v(0, 1.35, -1.7), klappeIn: v(0, R.K9.y, -1.7), leer: v(-.4, 1.2, 1.2), boden: v(.2, .2, .8), spindP: v(1.7, 1.2, -1.3), bandP: v(-1.2, .77, -.29), hinten6: v(.2, 1.5, 1.5) };

// ------------------------------------------------------------ Teile: wer steht wo und tut was
const akt = (ort, nm, rollen, dazu) => { const L = Object.entries(rollen).map(([n, r]) => [SP[n], rolle(r, HA, BL, nm + '/' + n)]), f = (t) => { for (const n in SP) SP[n].zk = null; L.forEach(([q, r]) => r.vorab(q, t)); L.forEach(([q, r]) => r.spiele(q, t)); if (dazu) dazu(t); }; f.ort = ort; f.wer = Object.keys(rollen); return f; };
const nix = (o) => Object.assign(() => {}, { ort: o, wer: [], nix: 1 }), LEER = { sz: nix('sz'), fl: nix('fl'), z9: nix('z9') };
const stiftIn = () => { const g = inZange(lena, 'Right', 'pinzette').p; leg(stift, g.addScaledVector(stiftDir, -.030), new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), stiftDir)); };
const tischDinge = (t) => { if (t < D('V10')) { const u = zw(t, 'ZETTEL+.35', 'ZETTEL+1.6'), p = GZ0.clone().lerp(GZ1, u); if (t < D('SCHREIBEN')) { leg(blattG, p, flach()); blauBis(0); leg(blattB, p.clone().add(v(-.175, -.0004, .015)).lerp(SB, zw(t, 'V3', 'V3e')), flach(.03)); leg(stift, p.clone().add(v(-.175, .0045, .06)), dq(0, .4, PI / 2)); } else { leg(blattG, v(-.085, TI + .0004, -.80), flach(-.06)); leg(blattB, SB, flach(0)); } } if (t > D('L4e') && t < D('SCHUBLADE')) leg(handy, v(.09, TI + .005, -.56), flach(-.25)); };
const T1 = akt('sz', 'T1', {
  vera: { pos: '0 .30,-1.42,-23', emo: '0 freude:.55; V0#4 traurig:.35; V0#8 freude:.45; L0 ruhig; V1 ruhig:.8; V1#3 freude:.95; L1 freude:.6; V2 freude:.4; V2#11 traurig:.4; V2#15 freude:.4; V3 freude:.5; L2 freude:.35; V4 spott:.35; V4#4 freude:.7', blick: '0 lena; V2#4 -1.2,1.5,1.5; V2#8 lena; V2#11 -.6,1.3,2.2; V2#15 lena; ZETTEL tisch; V3#2 lena; V3#5 tisch; V3#8 lena; SCHREIBEN+1.2 blattS; SCHREIBEN+3 lena', rumpf: '0 6; V1 2; ZETTEL 40,-6,0,0,-.09,.10:.7; V3-.1 24,-3:.7; V3 8; V4 5; V4#4 10', R: '0 gefaltet; V2#4 offen:.8; V2#8 gefaltet; ZETTEL-.5 schieb:.6; V3#2 gefaltet:.8; V4#2 zahl:.6; V4#4 gefaltet:.8', L: '0 gefaltet; V1#6 offen:.7; V2 gefaltet', starr: '0 0; V4#5 1' },
  lena: { pos: '0 -.35,.12,157; SCHREIBEN-.05 -.32,-.09,180', sitz: '0 0; SCHREIBEN-.05 .52', knie: '0 .36', emo: '0 nervoes:.7; L0 nervoes; L0e+.2 angst:.4; V1#5 hoffnung:.5; L1 freude:.5; V2 nervoes:.5; V2#13 verwirrt:.6; V3 konzentriert:.4; L2 hoffnung:.7; V4 erstaunt:.35; V4#4 nervoes:.5; SCHREIBEN konzentriert:.8', blick: '0 vera; V2#5 tafel; V2#9 vera; ZETTEL+.4 tisch; L2 vera; V4#7 tisch; SCHREIBEN blattS', rumpf: '0 3; L0 6; V1 2; SCHREIBEN-.05 21', L: '0 brust; V1#5 haengen:.8; L2 offen:.6; V4 brust:.7; SCHREIBEN-.05 halt', R: '0 haengen; L1 offen:.6; L1e brust:.7; L2 brust; SCHREIBEN-.05 schreib' } }, (t) => { tischDinge(t); if (t >= D('SCHREIBEN')) stiftIn(); });
const T2 = akt('sz', 'T2', {
  vera: { pos: '0 .30,-1.42,-23; V7-.12 .46,.02,180; SCHUBLADE-.05 .48,.07,180; L6-.15 .52,.06,-92', emo: '0 freude:.5; V5 freude:.35; L4 ruhig; V6 traurig:.4; V6#4 traurig:.5; V6#11 freude:.95; KARTE freude:.3; KARTE+1.6 nachdenklich:.35; V7 erstaunt:.35; L5 freude:.4; V8 freude:1.1:.6; SCHUBLADE ruhig; L6 freude:.5; V9 freude:.6; L7 freude:.75; LAECHELN falsch:.62:1.2; V10 falsch:.55', blick: '0 lena; L4#4 tisch; V6 lena; KARTE tisch; V7#2 lena; SCHUBLADE ladeP; L6 lena', rumpf: '0 8; V5 5; V6#11 11; KARTE 32,-4,0,0,-.06,.08:.6; KARTE+1.6 9:.6; V7-.12 7; SCHUBLADE-.3 40,0,0,0,-.14,.03:.3; L6-.1 9,-4; V9 13; L7 8; V10 13:1', R: '0 gefaltet; KARTE+.35 nimmKarte:.7; KARTE+1.55 halteKarte:.8; SCHUBLADE-.3 ladeZu:.3; L6-.15 gefaltet:.3', L: '0 gefaltet; V6#8 offen:.8; V6#11 gefaltet', starr: '0 0; KARTE+1.6 1; V7-.12 0; L7#8 1; V10e 1' },
  lena: { pos: '0 -.32,-.09,180', sitz: '0 .52', knie: '0 .36', emo: '0 konzentriert:.7; L3 verwirrt:.9; V5#4 ruhig; L4 verwirrt; V6#2 nervoes:.6; V6#11 hoffnung:.4; KARTE nervoes:.5; V7 erstaunt:.4; L5 freude:.4; V8 nervoes:.5; SCHUBLADE konzentriert:.6; L6 verwirrt:.9; V9 nervoes:.5; L7 misstrauen:.7; L7#8 verwirrt; LAECHELN angst:.5; V10 angst:.65', blick: '0 blattS; L3 blattS; L3+.6 vera; V5e blattS; L4#2 vera; V6#10 vera; KARTE tisch; V7 vera; SCHUBLADE blattS; L6#2 blattS; L6#11 vera; L7 blattS; L7#8 vera', rumpf: '0 21; L3+.4 7; L4 12; L4#2 7; KARTE 36:.5; KARTE+1.4 14; V7 5; SCHUBLADE 21; L6#11 6,6; L7 21; L7#7 5,8', L: '0 halt; V6#8 brust; KARTE+.1 brust; SCHUBLADE halt', R: '0 schreib; L4#4 offen:.5; V6#8 brust; KARTE+.05 gibKarte:.5; KARTE+1.35 brust:.7; SCHUBLADE schreib' } }, (t) => { tischDinge(t); if (t > D('L4#4') && t < D('SCHUBLADE')) leg(stift, SB.clone().add(v(.03, .0045, .03)), dq(0, 1.1, PI / 2)); else stiftIn(); if (t > D('KARTE') && t < D('SCHUBLADE')) { const h = t > D('KARTE+1.5') ? inZange(vera, 'Right', 'zange') : null; if (h) { const z = vera.kopfW.clone().sub(h.p); leg(karte, h.p.clone().add(vera.dir(.034, .010, 0)), lageZ(z, v(0, 1, 0))); } else leg(karte, kartP(t), flach(PI / 2)); } });
// zum Aufzug (Flur)
const T2f = akt('fl', 'T2f', {
  vera: { pos: '0 -.10,4.55,175; ZUMAUFZUG-.3>ZUMAUFZUG+5.3 .10,2.15,160/.33; V11-.4 .35,2.05,-28; L9-.1 1.92,1.90,-90', emo: '0 freude:.3; V11 lachen:.3; V11#4 freude:.8; L9 freude:.7; V12 freude:1.0; TUERN falsch:.45', blick: '0 anzeige; V11-.5 lena; TUERZU lena', rumpf: '0 4; V11 4,8; L9 3; V12 7:1', R: '0 haengen; V11-.3 gefaltet; L9-.1 gefaltet', L: '0 haengen; V11-.3 gefaltet; V11#4 offen:.7; V11e gefaltet; L9-.1 gefaltet', starr: '0 0; TUERZU 1' },
  lena: { pos: '0 -.45,4.75,160; L9-.1 -.62,2.25,102; ANZEIGE+1.6>ANZEIGE+4.6 -.35,4.9,0/.46', emo: '0 nervoes:.4; L8 verwirrt:.7; V11 hoffnung:.4; L9 nervoes:.9; V12 erstaunt:.6; TUERN angst:.5; ANZEIGE nervoes:.6', blick: '0 vera; L8-.8 .2,.1,2.4; L8+.7 vera; ANZEIGE anzeige; ANZEIGE+1.6 -.4,1.3,8', rumpf: '0 2; L8 6; L9 5', L: '0 brust; L9 brust', R: '0 haengen; L9 offen:.5; L9e brust; ANZEIGE+1.4 haengen' } }, (t) => { if (t < D('L9-.1')) { const h = vera.inHand('Right', .13, .02); leg(blattG, h.p.clone().add(v(.0, -.07, 0)), lageZ(vera.dir(-1, 0, .1), v(0, 1, 0))); } });
// Runde und Sprechanlage
const T3 = akt('fl', 'T3', {
  lena: { pos: '0 .05,5.6,180; RUNDE-.4>RUNDE+9.3 .05,-3.2,180/.60; RUFLICHT .05,-3.6,180; KNOPF-.4 .60,-7.50,168; FAUST-.2>FAUST+1.2 .72,-6.15,172/.42/20', emo: '0 nervoes:.6; RUNDE+3 angst:.35; RUNDE+6 nervoes:.6; RUFLICHT+.5 schreck:.55:.2; RUFLICHT+1.6 angst:.6; KNOPF entschlossen:.5; T0 angst:.4; T0#2 erstaunt:.6; L10 nervoes; T1 misstrauen:.4; T1#6 erstaunt:.6; TASCHE angst:.6; L11 angst:.8; T2 erstaunt:.8; T2#8 verwirrt:.8; ERSTARRT schreck:.55:.6; T3 angst:.9; ABRISS panik:.5:.2; FAUST schreck:.7:.2; FAUST+2.6 angst:.9', blick: '0 -.8,1.3,2.5; RUNDE+2.2 -2.6,1.0,0; RUNDE+3.6 flurHin; RUNDE+5 2,1,-2.4; RUNDE+6.4 flurHin; RUFLICHT+.5 ruf; KNOPF-.4 sprech; KNOPF+1.6 neun; T0#2 sprech; L10 neun; T1#4 sprech; TASCHE .55,.9,-7.6; TASCHE+1.4 sprech; T2 neun; T2#7 sprech; ERSTARRT .3,1.35,-9; T3 sprech; ABRISS sprech; FAUST neun', rumpf: '0 3; RUFLICHT+.5 -3:.3; KNOPF-.4 7; T0#2 3; L10 6; T1#6 3; TASCHE 8; L11 7; ERSTARRT 0; ABRISS -5:.25; FAUST-.2 -4', L: '0 haengen; RUFLICHT+.5 brust:.4; KNOPF-.4 haengen; TASCHE+.1 taschL:.6; T2#4 brust; FAUST abwehr:.4; FAUST+2.4 brust', R: '0 haengen; KNOPF-.4 brust; KNOPF+.1 druck:.6; ABRISS+.05 brust:.25; FAUST abwehr:.4; FAUST+2.4 brust', zit: '0 0; RUFLICHT+.5 .3; L11 .6; ERSTARRT .3; ABRISS 1' } });
const T4s = akt('sz', 'T4s', { lena: { pos: '0 -.32,-.09,180; UHR-.1 .10,-1.35,180; DOSE-.1 -1.05,-1.20,-92; EINS-.1 -.60,-1.15,150', sitz: '0 .52; UHR-.1 0', knie: '0 .36', emo: '0 muede:.6; KAFFEE+2.6 nervoes:.6; KAFFEE+5 angst:.45; UHR-1 konzentriert:.8; UHR+3.4 verwirrt:.9; DOSE konzentriert:.7; DOSE+2.9 erstaunt:.8; EINS angst:.5', blick: '0 .1,.8,-.7; KAFFEE+2.4 .13,.76,-.62; KAFFEE+4.6 tuerSz; UHR-1 wuhr; UHR+2.1 -.05,1.25,-1.7; UHR+4.2 wuhr; DOSE schrankI; EINS wuhr', rumpf: '0 10; KAFFEE+4.6 2,14; UHR-1 0; DOSE 7', L: '0 bauch; UHR-1 brust; UHR+1.5 uhrHand:.7; DOSE-.1 brust', R: '0 tasse; UHR-1 haengen; DOSE-.1 brust; DOSE+.95 pack:.5; DOSE+2.9 brust:.7' } }, (t) => { if (t < D('SCHILD')) { leg(tasse, tasseM(t, lena).add(v(-.052 * 1, -.045, 0)), dq(0, 0, 0)); blauBis(1e9); leg(blattB, v(.05, TI, -.62), flach(-.12)); stift.visible = false; } });
const T4 = akt('fl', 'T4', { lena: { pos: '0 .15,-4.6,180; SCHILD-.8>SCHILD+2.2 -.42,-7.20,190/.55; KNOPF2-.1 .60,-7.50,168; LOS+1.0 .30,-7.25,60; LOS+3 .60,-7.50,168; L14-.5 .60,-7.50,168; KRACH+.08 .45,-7.0,172; L16-.3 .50,-6.7,172', emo: '0 genervt:.5; SCHILD+2 verwirrt:.8; SCHILD+3.8 angst:.5; KNOPF2-.1 entschlossen:.6; T4 misstrauen:.7; T4#8 verwirrt:.7; T4#12 erstaunt:.6; L12 misstrauen:.9; T5 misstrauen:.8; T5#4 verwirrt:.6; LOS angst:.6; LOS+1.4 nachdenklich:.7; LOS+3 entschlossen:.6; L13 misstrauen:.8; T6 misstrauen:.7; T6#7 verwirrt:.7; T6#20 angst:.5; L14-.5 misstrauen:.9; T7 nervoes; L15 entschlossen:.7; T8 erstaunt:.7; T8#7 angst; T8#12 panik:.5; KRACH schreck:1:.12; KRACH+1.4 panik:.6; L16-.3 angst', blick: '0 ruf; SCHILD+1.8 schild9; KNOPF2-.1 sprech; T4 neun; T4#8 sprech; T4#12 neun; L12 schild9; T5 sprech; T5#4 neun; LOS+1 .9,1.0,-5; LOS+2.1 neun; LOS+3 sprech; L13 neun; T6 sprech; T6#8 neun; T6#20 -.4,1.3,-6.5; L14-.5 neun; T7 sprech; L15 neun; T8 sprech; T8#7 neun', rumpf: '0 3; SCHILD+2 10; KNOPF2-.1 6; L12 5,14; T5 3; LOS+1 8; L13 7; T6#20 2; L15 7; T8#7 -2; KRACH -9:.15; L16-.3 0', L: '0 haengen; SCHILD+2 brust; T4 haengen; T4#12 brust; L13 offen:.6; L13e brust; T6#14 haengen:.02; T6#22 brustfest:.02; L15 brust; KRACH abwehr:.18; L16-.3 brust', R: '0 haengen; KNOPF2-.1 brust; KNOPF2 druck:.4; LOS+.05 brust:.3; LOS+3 druck:.45; L14-.5 druck; KRACH+.03 abwehr:.18; L16-.3 brust', zit: '0 0; T8#7 .5; KRACH 1.2' } });
const T4w = akt('fl', 'T4w', { lena: { pos: '0 -.65,.02,-90; WASSER-.1>WASSER+1.6 -1.42,.0,-95/.4; WASSER+4.3 -1.42,0,-95; WASSER+4.4>WASSER+6.0 -1.05,.0,78/.3; WASSER+6.35>WASSER+7.3 -1.40,-.05,-110/.4; HAHN-.3 -2.50,-.95,180', emo: '0 angst:.6; WASSER+2.8 nervoes:.6; WASSER+3.4 lachen:.55; WASSER+4.7 erleichtert:.7; WASSER+6.12 schreck:1:.12; WASSER+7.6 angst:1; HAHN panik:.45; HAHN+2.4 angst:.8', blick: '0 becken; WASSER+3.4 -2.4,.6,.2; WASSER+4.4 1,1.3,.3; WASSER+6.15 becken; HAHN -2.46,.9,-1.4; HAHN+2.6 -2.55,1.45,-1.5', rumpf: '0 5; WASSER+3.4 0; WASSER+6.15 -8:.2; HAHN-.3 21; HAHN+2.6 6', L: '0 brust; WASSER+3.5 haengen; WASSER+6.12 abwehr:.2; HAHN-.3 haengen', R: '0 brust; WASSER+3.4 stirn:.5; WASSER+4.5 haengen; WASSER+6.12 abwehr:.2; HAHN-.3 brust; HAHN+.05 hahn:.7; HAHN+2.7 brust:.8', zit: '0 .3; WASSER+6.1 1.2' } });
// Drei Uhr
const T5 = akt('sz', 'T5', { lena: { pos: '0 -.30,1.93,5; SITZEN-1.05 -.20,2.12,182; LICHTAN-.05 -.32,1.95,8', sitz: '0 0; SITZEN-1.05 .135; LICHTAN-.05 0', knie: '0 .47', emo: '0 angst:.5; LICHTAUS+1.2 entschlossen:.6; SITZEN-1 angst:.7; SITZEN+3.5 nervoes:.8; SCHLURF+1.5 angst:1; KLAPPE angst:.8; L17-.6 erstaunt:.8; T9 schreck:.6; KLAPPEZU angst:1; SCHATTEN+1.6 panik:.7; SCHATTEN+4.3 panik:1; MUND panik:.8; LICHTAN-.05 angst:.8; LICHTAN+2 entschlossen:.8', blick: '0 -.40,1.10,2.4; LICHTAUS+1.5 wuhr; LICHTAUS+2.1 -.40,1.10,2.4; SITZEN-1 .2,.3,.6; SITZEN+3 spalt; SITZEN+5.5 leer; SCHLURF+1.4 spalt; KLAPPE .6,.9,.4; L17-.8 .1,1.0,.2; T9 -.6,.9,1; SCHATTEN+.6 spalt; SCHATTEN+4.4 klinke; SCHATTEN+8.6 spalt; MUND .1,.7,.2; LICHTAN-.05 -.4,1.1,2.4; LICHTAN+1.9 .0,1.0,2.0', rumpf: '0 3; SITZEN-1.05 14; KLAPPE 10; L17-.8 5; SCHATTEN+.6 2; SCHATTEN+4.3 -2; MUND 10; LICHTAN-.05 4', L: '0 brust; SITZEN-1.05 knieU; SCHATTEN+4.4 mund:.35; LICHTAN-.05 brust', R: '0 brust; LICHTAUS+1.5 schalter:.6; SITZEN-1.05 knieU; SCHATTEN+4.6 pulli:.45; LICHTAN-.05 schalter; LICHTAN+1.6 haengen', zit: '0 .2; SITZEN .4; SCHLURF+1 .7; SCHATTEN+1 1.2; LICHTAN+2 .4', starr: '0 0; SCHATTEN+1.5 1; MUND+1 0' } }, (t) => { if (t > D('LICHTAN')) { blauBis(1e9); leg(blattB, v(-.27, TI, -.60), flach(-.05)); } });
// Telefon, Tafel, Foto, Spind
const T6 = akt('sz', 'T6', { lena: { pos: '0 .28,1.86,10; W0-.2 .12,1.80,158; TAFEL .12,1.80,182; TOT-.1 .24,1.84,28; FOTO-.1 .60,-1.38,176; NAH .62,-1.62,178; L24e+.4>L24e+1.7 1.02,-1.32,176/.3/90; SPIND+1.7 .92,-1.12,108; BLICKNEUN-.1 .85,-1.05,-25', emo: '0 entschlossen:.6; HOERER angst:.5; W0 hoffnung:.6; L18 angst:.7; W1 nervoes:.8; L19 nervoes:.6; W2 verwirrt; L20 verwirrt:.9; W3 misstrauen:.6; W3#12 erstaunt:.7; W3#17 angst:.7; L21 verwirrt; W4 erstaunt:.7; TAFEL angst:.8; L22 misstrauen:.8; W5 angst:.6; W5#4 hoffnung:.7; W5#12 angst:.8; TOT schreck:.6:.2; TOT+1.6 angst; FOTO angst:.7; L23 schreck:.55:.6; NAH konzentriert:.8; L24 verwirrt; SPIND schreck:.8:.15; SPIND+2 erstaunt:.7; L25 traurig:.7; BLICKNEUN angst:.8; L26 misstrauen:.8; L26#8 angst', blick: '0 tel; W0-.2 leer; L18 .3,1.3,-.8; W1 .5,1.1,.3; L19 leer; W2 .6,1.2,0; L20 .1,1.2,-.6; W3 -.4,1.0,.2; W3#13 leer; L21 .2,1.3,-.8; W4 leer; TAFEL-.3 tafel; W5 tafel; W5#5 leer; TOT tel; TOT+1.4 .8,1.2,2.4; TOT+2.4 tel; FOTO-.1 fotoP; SPIND spindP; BLICKNEUN .5,1.2,-.5; BLICKNEUN+1.0 tuerSz', rumpf: '0 4; W0-.2 4; L19 7; W3#12 0; TAFEL 6; W5#4 5; TOT-.1 5; FOTO-.1 2; NAH 9; SPIND -2; SPIND+1.7 10; BLICKNEUN-.1 1', L: '0 haengen; W0-.2 haengen; L18 brust; L20 offen:.6; W3 brust; TOT-.1 haengen; FOTO-.1 brust; L24 zeigen:.6; L24e brust; SPIND abwehr:.2; SPIND+1.7 brust; BLICKNEUN-.1 brust', R: '0 haengen; HOERER+.3 hoerer:.7; TOT+4.0 haengen:.6; FOTO-.1 haengen; NAH brust; SPIND abwehr:.2; SPIND+1.7 offen; L25e haengen', zit: '0 .3; TOT .6; SPIND .8' } }, (t) => { if (t < D('FOTO-.1')) { ho.visible = kab.visible = true; const u = uOhr(t); if (u > .01) { const h = inHand(lena, 'Right', GRIFF.lena); ho.position.copy(h.p); ho.quaternion.copy(h.q); } else leg(ho, HAKEN.p, HAKEN.q); const e = v(0, -.118, .015).applyQuaternion(ho.quaternion).add(ho.position), y = v(0, -1, 0).applyQuaternion(ho.quaternion), b = v(.486, 1.215, 2.372); if (e.distanceTo(b) > .02) { const tiefP = v((e.x + b.x) / 2, Math.min(e.y, b.y) - .22, (e.z + b.z) / 2 - .02); kabel(kab, [e, e.clone().addScaledVector(y, .03), tiefP.clone().lerp(e, .35), tiefP, tiefP.clone().lerp(b, .5), b.clone().add(v(0, -.03, -.004)), b]); } } });
const T7s = akt('sz', 'T7s', { lena: { pos: '0 .34,.08,176', emo: '0 entschlossen:.7; LADE+.95 schreck:.6; LADE+2.6 panik:.5', blick: '0 ladeP; LADE+3.2 .3,1.1,-1.5; LADE+3.8 tuerSz', rumpf: '0 26; LADE+3 6', L: '0 brust; LADE+1.1 abwehr:.5', R: '0 brust; LADE+.05 lade:.35; LADE+1.6 brust:.6', zit: '0 .5' } });
const T7 = akt('fl', 'T7', { lena: { pos: '0 -.68,6.20,-92; AUFZUG-.7>AUFZUG+1.3 .72,2.62,92/.75; AUFZUG+3.5>AUFZUG+4.9 1.78,2.02,18/.4/110; L27-.15 .05,2.0,92; LAMPE+.6 .05,1.95,8; LAMPE2+1.0>LAMPE2+5.0 .30,-6.6,180/.85/180', emo: '0 panik:.5; TREPPE+3 verzweifelt:.6; AUFZUG entschlossen:.6; AUFZUG+2.6 erstaunt:.6; AUFZUG+5 hoffnung:.5; KARTENROT+.6 verzweifelt:.6; L27 verwirrt:.8; L27#4 erstaunt:.8; L27#8 angst; LAMPE schreck:.8:.2; L28 angst:1; LAMPE2 panik:.9:.2', blick: '0 -1.2,1.05,6.0; TREPPE+1.4 -1.1,1.2,5.6; TREPPE+3 -1.2,1.1,6.3; AUFZUG-.7 .9,1.3,2.0; AUFZUG+3.5 1.7,1.1,2.5; KARTENROT 1.75,1.0,2.5; L27-.15 anzeige; LAMPE+.5 flurTief; LAMPE2+.9 flurHin', rumpf: '0 5; AUFZUG 6; AUFZUG+5 9; L27-.15 2; LAMPE+.5 -3; LAMPE2 -5', L: '0 klinkeT; TREPPE+3.2 faustT:.4; AUFZUG-.7 haengen; AUFZUG+3.5 brust; LAMPE+.5 abwehr:.4; LAMPE2+1 haengen', R: '0 klinkeT; TREPPE+3.2 faustT:.4; AUFZUG-.7 haengen; AUFZUG+1.0 taste:.5; AUFZUG+2.2 brust; AUFZUG+4.8 etaste:.6; KARTENROT+1.1 brust; LAMPE+.5 abwehr:.4; LAMPE2+1 haengen', zit: '0 .6; LAMPE 1' } });
// Der Beweis
const T8 = akt('fl', 'T8', { lena: { pos: '0 .08,-7.54,184; TUER-.3 .36,-7.53,180; ~TUER+1.38 .60,-7.02,190; TUER+1.95>TUER+3.0 .15,-8.75,195/.5/200', emo: '0 entschlossen:.6; KLAPPEAUF+1.5 erstaunt:.5; L29 misstrauen:.9; T10 verwirrt:.8; T10#4 erstaunt:.7; L30 misstrauen; T11 erstaunt:.9; T11#4 verwirrt:.8; L31 wut:.5; T12 misstrauen:.7; PAPIER verwirrt:.7; PAPIER+3 erstaunt:.9; L32 erstaunt; T13 angst:.8; T13#8 erstaunt:.8; L33 schreck:.45:.8; LAMPE3+.5 angst; T14 angst; GESTALT schreck:1:.3; TUER panik:.9', blick: '0 klappe9; PAPIER+.4 .0,1.5,-7.8; PAPIER+2.2 .05,1.25,-7.7; L32 klappe9; L33 .1,1.2,-7.7; T14 klappe9; T14#2 .2,1.4,-6; GESTALT .3,1.4,2; TUER-.3 .42,1.02,-7.9', rumpf: '0 6; KLAPPEAUF 14:.5; KLAPPEAUF+1.6 6; L29 9; T10 6; L30 9; L31 11; PAPIER 9; PAPIER+.9 14; PAPIER+2.4 5; L32 7; T14#2 0,-10; TUER-.3 14; TUER+1.2 9; TUER+1.95 5', L: '0 brust; L30 offen:.6; L30e brust; L31 zeigen:.5; L31e brust; GESTALT abwehr; TUER-.3 brust', R: '0 brust; KLAPPEAUF+.1 klappe:.5; KLAPPEAUF+1.5 brust:.6; PAPIER+.9 nimmPapier:.7; PAPIER+2.0 schnipselHalt:.7; L33e brust; GESTALT brust; TUER-.3 brust; TUER knauf:.4; TUER+1.52 haengen', zit: '0 .4; GESTALT 1.2' },
  tobias: { pos: '0 .0,-8.50,0', y: '0 0', emo: '0 muede:.7; L29 traurig:.6; T10 flehen:.5; T11 verzweifelt:.6; T11#4 wut:.45; L31 flehen:.6; T12 konzentriert:.6; PAPIER flehen:.5; T13 traurig:.8; T13#4 wut:.4; T13#6 traurig:.7; L33 traurig:.6; LAMPE3+.4 erstaunt:.6; T14 panik:.6; TUER panik:.7', blick: '0 lena; T10#2 .3,1.2,-7; T10#4 lena; PAPIER+.4 0,1.5,-7.9; PAPIER+2 lena; T13#3 .4,1.0,-7; T13#6 lena; LAMPE3+.4 .1,1.45,2; T14#1 lena; T14#2 .1,1.45,2', rumpf: '0 7,0,0,0,-.175,0', L: '0 haengen', R: '0 haengen; PAPIER-.2 gibPapier:.5; PAPIER+3 haengen:.5' } }, (t) => { if (t > D('PAPIER+.05') && t < D('L33e')) { if (t > D('PAPIER+1.95')) { const h = inZange(lena, 'Right', 'zange'), z = lena.kopfW.clone().sub(h.p); leg(schnipsel, h.p.clone().add(lena.dir(.036, .008, 0)), lageZ(z, v(0, 1, 0))); } else leg(schnipsel, papierP(t), flach(0)); } });
const GEST = akt('fl', 'GEST', { vera: { pos: '0 .05,1.3,180; TUER-.1 .05,-1.2,180; KLACK .30,-5.0,184', emo: '0 freude:.35; KLACK freude:.6', blick: '0 .2,1.4,-7', rumpf: '0 0', L: '0 gefaltet', R: '0 gefaltet', starr: '0 1' }, lena: { pos: '0 .30,-6.95,10; TUER-.3 .36,-7.53,180; ~TUER+1.38 .60,-7.02,190; TUER+1.95>TUER+3.0 .15,-8.75,195/.5/200', emo: '0 schreck', blick: '0 vera; TUER-.3 .42,1.02,-7.9', rumpf: '0 -3; TUER 14; TUER+1.2 9; TUER+1.95 5', L: '0 abwehr', R: '0 abwehr; TUER-.1 knauf:.3; TUER+1.52 haengen:.4', zit: '0 1' } });
// Zimmer neun
const T9 = akt('z9', 'T9', { lena: { pos: '0 -.02,-1.22,180; BETT .02,-1.20,180; ARMBAND-.9 -.84,-.50,-66; L34 -.62,-.55,-40; T17 -.55,-.50,55; L38-1.6 -.02,-1.17,180', emo: '0 schreck; TASTEN panik:.7; T16 verzweifelt:.6; BETT angst:.8; BETT+3 verwirrt:.6; ARMBAND konzentriert:.8; L34 verwirrt:.9; T17 erstaunt:.7; T17#4 schreck:.5; RUECK angst; L35 angst:.8; T18 traurig:.6; T18#16 erstaunt:.5; L36 angst:.6; T19 angst:.6; T19#18 erstaunt:.6; T19#32 angst:.9; L37 angst:.9; BLICKE erstaunt:.6; T20 angst:1; PLING erstaunt:.8:.2; PLING+1.2 hoffnung:1; L38-.5 panik:.7', blick: '0 tuerIn; T15 tobias; TASTEN tuerIn; T16 tobias; BETT tuerIn; ARMBAND-.9 bandP; L34-.7 band; L34#1 band; L34#4 tobias; T17 tobias; T18#8 tuerIn; T18#16 tobias; T19#8 .2,.8,.6; T19#16 tobias; BLICKE+1 tuerIn; T20 tobias; PLING+.3 tuerIn', rumpf: '0 5; TASTEN 7; BETT 8; ARMBAND-.9 32; L34 6; T17 3; L36 6; L38-.5 9', L: '0 tuerL; T16 brust; BETT tuerL; ARMBAND-.9 brust; T19 brust; L38-.5 haemmer', R: '0 tuerL; T16 abwehr; BETT tuerL; ARMBAND-.9 brust; ARMBAND+.2 bandNimm:.6; ARMBAND+1.7 bandHalt:.7; RUECK+5 bandHalt; T19#4 brust; L38-.5 haemmer', zit: '0 .9; ARMBAND .4; PLING .6' },
  tobias: { pos: '0 .35,-.25,196; BETT-.05 .78,.30,-90; PLING+1.0 .62,-.72,196', sitz: '0 0; BETT-.05 .66; PLING+1.0 0', knie: '0 .43', emo: '0 panik:.9; T16 muede:.9; BETT traurig:.6; L34 traurig:.6; T17 muede:.6; T17#1 traurig:.8; T18 traurig:.7; T18#8 schmerz:.4; T18#16 verzweifelt:.5; L36 muede:.6; T19 muede:.7; T19#12 traurig:.6; T19#18 wut:.4; T19#24 verachtung:.6; T19#30 wut:.45; T19#36 angst:.6; L37 erstaunt:.4; BLICKE nachdenklich:.7; T20 angst:.7; T20#5 schreck:.4; PLING erstaunt:.7; PLING+1.2 entschlossen:.7', blick: '0 lena; T16 tuerIn; BETT+1 .1,.1,.3; L34 lena; T18 .2,.2,.2; T18#4 lena; T18#8 tuerIn; T18#16 lena; T19 klappeIn; T19#4 lena; T19#12 .1,.3,.1; T19#17 lena; T19#30 .2,.7,-.4; T19#36 klappeIn; BLICKE lena; BLICKE+1.0 tuerIn; T20#6 lena; PLING+.3 tuerIn', rumpf: '0 5; BETT-.05 18; T17 12; T18 14; T19 11; T20 13; PLING 4; PLING+1.0 6', L: '0 abwehr; T16 haengen; BETT-.05 knie; T18#4 offen:.7; T18#12 knie; T19#18 offen:.6; T19#24 knie; PLING+1 abwehr', R: '0 abwehr; T16 haengen; BETT-.05 knie; T18#16 zahl:.6; T18#20 knie; T19#4 erklaeren:.6; T19#12 knie; T19#24 erklaeren:.6; T19#36 knie; PLING+1 haengen', zit: '0 .5; BETT .25' } }, (t) => { if (t > D('ARMBAND+1.6') && t < D('T19#4')) { const h = inZange(lena, 'Right', 'zange'), z = lena.kopfW.clone().sub(h.p); leg(band, h.p.clone().addScaledVector(z.clone().normalize(), -.030).add(v(0, .008, 0)), lageZ(z, v(0, 1, 0))); BL.band.copy(h.p); } });
// Zwei Stimmen
const T10 = akt('fl', 'T10', { vera: { pos: '0 -.30,-7.18,22; W9-.05 .42,-6.72,-140; W10#12 .30,-6.55,30; GEHT-.1 .05,-6.9,5', emo: '0 freude:.5; V13 freude:.8; V13#4 traurig:.35; V13#6 freude:.8; W7 freude:.5; W7+.6 ruhig:.5; V14 freude:.7; KARTE2 ruhig:.4; W8 freude:.5; V15 freude:.75; V15#4 ruhig:.6; V15#11 traurig:.5; DRUECK ruhig:.5; L39 freude:.3; W9 traurig:.35; V16 freude:.6; BEUGEN freude:.4; W10 falsch:.4; W10#12 freude:.8; GEHT freude:.6; GEHT+6 falsch:.7', blick: '0 .2,1.55,-4; W6 wolff; V13#4 .5,1.0,-6; V13#6 wolff; V15#1 .6,1.5,-4; V15#3 wolff; V15#13 neun; DRUECK wolff; GEHT .5,1.5,0', rumpf: '0 1; V13 4; V14 3; V15 4; V16 7; W10#12 5', L: '0 gefaltet; V13#1 taschV:.7; V13#6 gefaltet; V15 offen:.7; V15#4 gefaltet', R: '0 gefaltet; W10#16 winkV:.7; GEHT+2 gefaltet', starr: '0 0; KARTE2 1; W8 0; DRUECK 1; V16 0; GEHT 1' },
  wolff: { pos: '0 .55,.6,180; LICHT-.5>LICHT+4.2 .30,-5.95,188/.62; DRUECK-.9>DRUECK+.35 .53,-7.48,166/.4; W9 .20,-7.10,120; BEUGEN-.1 -.52,-7.32,196; W10#11 -.48,-7.02,60; GEHT-.1 -.05,-6.0,0; GEHT>GEHT+2.8 .42,.6,0/.66; GEHT+2.85 1.92,1.90,-90', emo: '0 ruhig; W6 ruhig; V13 nachdenklich:.5; W7 misstrauen:.6; V14 nachdenklich:.5; KARTE2 konzentriert:.7; KARTE2+2 erleichtert:.4; W8 ruhig; V15 ruhig; DRUECK konzentriert:.6; L39 schreck:.8:.2; T21 schreck:.9; LOSLASS schreck:.7; W9 erstaunt:.9; V16 verwirrt:.6; BEUGEN konzentriert; W10#6 erstaunt:.6; W10#8 lachen:.25; W10#12 freude:.6; GEHT ruhig; GEHT+2.85 muede:.4', blick: '0 .1,1.4,-7; W6 vera; KARTE2 -.22,1.35,-7.0; KARTE2+2.1 vera; V15#13 neun; DRUECK-.8 sprech; T21 neun; LOSLASS sprech; W9 vera; BEUGEN schild9; W10#8 vera; GEHT-.1 .3,1.4,3; GEHT+2.85 -.5,1.5,1.9', rumpf: '0 3; KARTE2 12; KARTE2+2.1 3; DRUECK 6; L39+.2 -4:.2; LOSLASS -7:.2; W9 0; BEUGEN 20,0,0,0,-.05,0; W10#7 3; W10#12 7', L: '0 haengen; W6 guertel; DRUECK haengen; L39+.1 abwehr:.25; W9 offen; BEUGEN guertel; GEHT-.1 haengen', R: '0 haengen; W6 haengen; W7 offen:.6; W7e haengen; W8 offen; W8e haengen; DRUECK-.1 druck:.5; LOSLASS abwehr:.2; W9 haengen; W10#12-0.28 vorM:.3; W10#12 muetze:.25; W10e+.1 haengen; GEHT+2.82 vorM:.3; GEHT+3.1 muetze:.25; GEHT+4.4 haengen', zit: '0 0; L39 .4; W9 0' } });
const T11 = akt('z9', 'T11', { lena: { pos: '0 -.10,-.80,182; BLATT-.1 -.10,-.62,182', emo: '0 verzweifelt:.6; STILLE+2 angst:.6; V17-.7 erstaunt:.8:.2; V17 angst:.9; V17#4 schreck:.45; V17#7 verzweifelt:.6; HAND angst:.9; HAND+3 traurig:.8; BLATT traurig:.9; BLATT+2 verzweifelt:.7', blick: '0 tuerIn; STILLE+1.5 .1,.6,-1.3; V17-.7 klappeIn; HAND 0,1.5,-1.4; HAND+2.6 -.05,1.0,-1.2; HAND+4.2 0,1.5,-1.4; HAND+5.2 blattL; BLATT blattL', rumpf: '0 7; V17-.7 0; HAND+2.6 6; HAND+5.2 5', L: '0 haengen; V17-.6 brust:.4; HAND+2.5 taschL:.7; HAND+4.6 blattLies:.7', R: '0 haengen; V17-.6 brust:.4; HAND+4.6 blattLies:.7', zit: '0 .3; V17 .7; HAND .8', starr: '0 0; V17-.5 1; HAND+2 0' },
  tobias: { pos: '0 .78,.30,-100', sitz: '0 .66', knie: '0 .43', emo: '0 verzweifelt:.6; V17-.7 schreck:.8:.2; HAND angst:.9', blick: '0 .1,.2,.1; V17-.7 klappeIn; HAND+3 lena', rumpf: '0 20; V17-.7 6', L: '0 knie', R: '0 knie; V17-.6 brust:.5' },
  vera: { pos: '0 .0,-2.19,0', emo: '0 freude:.5; V17 freude:.7; V17#8 falsch:.45; HAND falsch:.4', blick: '0 lena', rumpf: '0 5,0,0,0,-.19,0; HAND 9,0,0,0,-.17,0', L: '0 haengen', R: '0 haengen; HAND-.3 offenKlappe:.5', starr: '0 1' } }, (t) => { if (t > D('HAND+4.7')) { const l = leseLage(lena); blauBis(1e9); leg(blattB, l.p, l.q); BL.blattL.copy(l.p); } });

// ------------------------------------------------------------ Kamera
const cam = (q, z, fov, wack = 1) => { const t = cam.t; kam.fov = fov; kam.position.set(q[0] + ns(t * .6, 21) * .008 * wack, q[1] + ns(t * .5, 22) * .008 * wack, q[2]); kam.up.set(ns(t * .3, 23) * .006 * wack, 1, 0); kam.lookAt(...z); kam.setViewOffset(W, H, 0, cam.hoch ?? 95, W, H); kam.updateProjectionMatrix(); cam.ziel = z; };
const S = [], E_ = (z, akt, fn, o = {}) => S.push([zt(z), { ort: akt.ort, akt, fn, ...o }]);
// N: nah an einer Figur, Winkel gegen ihre Blickrichtung (Grad, + = ihre linke Seite), Abstand; folge = Kamera geht mit
const N = (z, akt, n, yaw, d, o = {}) => E_(z, akt, (t, u, s, X) => { const q = SP[n], h = o.folge ? q.zk : X[n].k, g = (o.folge ? q.hd : X[n].h), y = [].concat(yaw), e = [].concat(d), a = (g + mix(y[0], y[1] ?? y[0], u)) * GR, r = mix(e[0], e[1] ?? e[0], u), ox = (o.x || 0), zx = h.x + cos(g * GR) * ox, zz = h.z - sin(g * GR) * ox; cam([zx + sin(a) * r, h.y + (o.y ?? -.05) + (o.h || 0), zz + cos(a) * r], [zx, h.y + (o.y ?? -.05), zz], o.fov || 37, o.w); }, { wer: n, ...o });
// P: feste Kamerafahrt von a nach b, Blick von c nach d
const P = (z, akt, a, c, fov, o = {}) => E_(z, akt, (t, u) => { cam.hoch = o.hoch ?? 40; const k = o.linear ? u : weich(u), A = Array.isArray(a[0]) ? V(a[0], a[1], k) : a, C = Array.isArray(c[0]) ? V(c[0], c[1], k) : c; cam(A, C, fov, o.w ?? .6); }, o);
const SPR = [.84, 1.29, -7.96], sprK = (z, a, o = {}) => P(z, a, [[.20, 1.36, -7.60], [.25, 1.35, -7.63]], SPR, 40, { key: .8, hoch: 30, ...o }), TK = [[[[-.05, 1.50, -5.9], [-.03, 1.50, -6.25]], [0, 1.50, -8], 40], [[[-.66, 1.36, -6.75], [-.56, 1.38, -6.92]], [.05, 1.50, -8], 44], [[[.30, 1.62, -6.75], [.24, 1.60, -7.0]], [-.02, 1.55, -8], 34]], TUERK = (z, a, o = {}) => { const k = TK[o.art || 0]; return P(z, a, k[0], k[1], k[2], o); }, LUG = (z, a, o = {}) => P(z, a, o.eng ? [[.05, 1.445, -7.25], [.04, 1.445, -7.33]] : [[.10, 1.44, -7.0], [.07, 1.44, -7.10]], [0, 1.495, -8.2], 34, { weg: ['lena'], hoch: 60, w: .8, augen: 1, ...o }), PAPO = (z, a, o = {}) => P(z, a, [[-.325, 1.13, -.52 + (o.dz || 0)], [-.315, 1.09, -.54 + (o.dz || 0)]], [-.315, .755, -.605 + (o.dz || 0)], 38, { key: .6, ...o });

// Teil 1
N(0, T1, 'vera', [20, 8], [.98, .74]);
P('TITEL', LEER.fl, [[.05, 1.42, -2.3], [.03, 1.46, -3.5]], [0, 1.72, -8], 42, { titel: 1, linear: 1, key: 0 });
P('TITEL+2.35', T1, [[-1.25, 1.50, 1.55], [-1.12, 1.48, 1.40]], [.02, 1.30, -1.3], 44);
N('L0-.12', T1, 'lena', [-24, -20], [1.10, 1.02]);
N('V1-.15', T1, 'vera', [24, 16], [1.25, 1.10], { y: -.09 });
N('L1-.12', T1, 'lena', [24, 30], [1.25, 1.15], { y: -.08 });
N('V2-.12', T1, 'vera', [-20, -14], [1.35, 1.22], { y: -.12 });
P('V2#9', T1, [[.98, 1.62, -1.98], [.92, 1.60, -1.95]], [-.56, 1.24, -.11], 50);
N('V2#14', T1, 'vera', [12, 8], [1.08, .98]);
P('ZETTEL', T1, [[-.42, 1.42, -.10], [-.36, 1.36, -.16]], [[.06, .76, -.84], [-.06, .76, -.72]], 34, { key: .7 });
N('V3-.05', T1, 'vera', [6, 2], [1.12, 1.0], { y: -.07 });
N('L2-.1', T1, 'lena', [-18, -22], [1.10, 1.0]);
N('V4-.15', T1, 'vera', [16, 5], [1.05, .70]);
PAPO('SCHREIBEN', T1);
// Teil 2
N('L3-.15', T2, 'lena', [22, 16], [1.15, 1.05], { y: -.08 });
N('V5-.1', T2, 'vera', [-8, -4], [1.15, 1.08], { h: -.10 });
N('L4-.12', T2, 'lena', [-28, -22], [1.30, 1.20], { y: -.14, weg: ['vera'] });
N('V6-.12', T2, 'vera', [14, 8], [1.15, .95]);
N('V6#8', T2, 'lena', [18, 14], [1.12, 1.04], { weg: ['vera'] });
P('KARTE', T2, [[.50, 1.36, .10], [.44, 1.32, .02]], [-.13, .97, -.62], 44, { key: .7 });
N('KARTE+1.5', T2, 'vera', [16, 12], [1.10, 1.0], { y: -.14 }); N('V7-.12', T2, 'vera', [26, 20], [1.15, 1.02], { y: -.10 });
N('L5-.1', T2, 'lena', [-34, -28], [1.12, 1.04]);
N('V8-.12', T2, 'vera', [34, 28], [.95, .78]);
P('SCHUBLADE', T2, [[.02, 1.60, 2.15], [.08, 1.55, 1.95]], [.38, 1.16, -.15], 46);
PAPO('L6-.12', T2); N('L6#8', T2, 'lena', [-20, -26], [1.12, 1.04]);
N('V9-.12', T2, 'vera', [22, 18], [1.05, .98]);
PAPO('L7-.1', T2, { dz: .055 }); N('L7#7', T2, 'lena', [-36, -28], [1.15, 1.05]);
N('LAECHELN', T2, 'vera', [8, 3], [.98, .66], { w: .3, fuell: 2.6 });
E_('ZUMAUFZUG', T2f, (t) => { const z = vera.zk.z, x = vera.zk.x; cam.hoch = 40; cam([x + .72, .24, z - .95], [x, .20, z + .05], 42, .6); }, { key: .8 });
N('ZUMAUFZUG+2.7', T2f, 'vera', [24, 20], [2.95, 2.8], { y: -.72, h: .15, fov: 44, folge: 1 });
N('L8-.12', T2f, 'lena', [-20, -14], [1.25, 1.15], { y: -.08 });
N('V11-.12', T2f, 'vera', [16, 10], [1.15, 1.0]);
N('L9-.05', T2f, 'lena', [-24, -28], [1.15, 1.05]);
P('TUERZU', T2f, [[-.85, 1.55, 2.02], [-.62, 1.56, 1.98]], [1.95, 1.52, 1.90], 36, { weg: ['lena'] });
N('V12-.1', T2f, 'vera', [0, 0], [1.55, 1.40], { fov: 30, weg: ['lena'] });
P('ANZEIGE', T2f, [[-.75, 1.30, .10], [-.70, 1.32, .25]], [.75, 1.72, 2.2], 48);
P('ANZEIGE+2.9', T2f, [[.05, 1.98, 1.90], [.30, 2.06, 1.90]], [1.16, 2.28, 1.90], 32, { key: 0, linear: 1 });
// Teil 3
P('RUNDE', T3, [[.35, 1.35, -1.9], [.30, 1.38, -2.2]], [0, 1.18, 4.5], 44, { linear: 1 });
N('RUNDE+3.3', T3, 'lena', [158, 166], [1.55, 1.45], { folge: 1, y: -.02, h: .10, fov: 44, x: .22 });
N('RUNDE+6.4', T3, 'lena', [18, 10], [1.45, 1.30], { folge: 1, y: -.10, fov: 40 });
P('RUFLICHT', T3, [[.42, 1.52, -2.35], [.40, 1.52, -2.6]], [-.10, 1.58, -8], 42);
N('RUFLICHT+1.7', T3, 'lena', [-14, -8], [1.12, .98]);
sprK('KNOPF-.1', T3);
N('T0-.05', T3, 'lena', [22, 16], [1.15, 1.02]);
P('T0#4', T3, [[-.72, 1.42, -6.25], [-.62, 1.42, -6.4]], [.50, 1.32, -7.8], 42);
N('L10-.12', T3, 'lena', [30, 26], [1.08, 1.0]);
TUERK('T1-.1', T3, { weg: ['lena'] }); N('T1#5', T3, 'lena', [16, 12], [1.10, .95]);
N('TASCHE', T3, 'lena', [28, 24], [1.02, .95], { y: -.24, h: .10 });
N('L11-.1', T3, 'lena', [-12, -8], [1.0, .92]);
sprK('T2-.1', T3); N('T2#4', T3, 'lena', [20, 12], [1.02, .88]); N('T2#11', T3, 'lena', [8, 4], [1.0, .80]);
N('ERSTARRT', T3, 'lena', [4, 2], [.78, .66], { w: .3 });
P('T3-.05', T3, [[-.72, 1.45, -6.5], [-.62, 1.45, -6.62]], [.60, 1.28, -7.6], 42);
sprK('ABRISS-.15', T3, { w: 1.6 });
P('FAUST+.45', T3, [[-.32, 1.46, -3.0], [-.28, 1.46, -3.2]], [.52, 1.24, -7.9], 42, { w: 1.6 });
N('FAUST+2.4', T3, 'lena', [18, 12], [1.10, .92]);
// Teil 4
N('KAFFEE', T4s, 'lena', [24, 18], [1.45, 1.28], { y: -.16, fov: 38 });
P('KAFFEE+2.7', T4s, [[-.12, 1.28, -.12], [-.08, 1.22, -.18]], [.03, .755, -.60], 32, { key: .6 });
N('KAFFEE+4.5', T4s, 'lena', [30, 24], [1.10, .98]);
N('SCHILD', T4, 'lena', [14, 20], [1.70, 1.45], { folge: 1, y: -.14, fov: 40 });
P('SCHILD+2.1', T4, [[-.74, 1.54, -7.10], [-.80, 1.53, -7.24]], [-.86, 1.52, -8], 28, { weg: ['lena'], key: .9, w: .3 });
N('SCHILD+5.2', T4, 'lena', [-16, -10], [1.05, .95]);
sprK('KNOPF2-.05', T4);
N('T4-.1', T4, 'lena', [18, 14], [1.12, 1.02]); TUERK('T4#6', T4, { art: 1, weg: ['lena'] }); N('T4#13', T4, 'lena', [26, 20], [1.10, .95]);
P('L12-.1', T4, [[-.80, 1.55, -7.24], [-.84, 1.52, -7.24]], [[-.86, 1.54, -8], [-.86, 1.50, -8]], 27, { weg: ['lena'], key: .9, w: .3 });
N('L12#4', T4, 'lena', [26, 30], [1.10, 1.0]);
sprK('T5-.1', T4); N('T5#6', T4, 'lena', [12, 6], [1.0, .86]);
P('LOS', T4, [[-.75, 1.42, -5.7], [-.65, 1.42, -5.85]], [.36, 1.26, -7.6], 42);
sprK('LOS+3.0', T4);
N('L13-.05', T4, 'lena', [28, 22], [1.08, 1.0]);
TUERK('T6-.1', T4, { art: 2, weg: ['lena'] }); N('T6#5', T4, 'lena', [18, 12], [1.10, 1.0]); P('T6#14', T4, [[-.62, 1.26, -7.36], [-.54, 1.27, -7.38]], [.58, 1.27, -7.70], 46, { fuell: .7 }); N('T6#22', T4, 'lena', [8, 4], [1.0, .82]);
P('UHR', LEER.sz, [[.10, 1.95, -1.15], [.14, 1.99, -1.32]], [.20, 2.12, -2.2], 30, { key: .7 });
N('UHR+1.4', T4s, 'lena', [30, 24], [1.10, 1.0], { y: -.14, h: .08 });
P('UHR+4.4', T4s, [[.52, 1.42, -.05], [.46, 1.44, -.18]], [.12, 1.66, -2.1], 46);
P('DOSE', T4s, [[-.55, 1.62, -.42], [-.70, 1.56, -.52]], [-1.62, 1.26, -1.18], 44);
P('DOSE+2.7', T4s, [[-1.08, 1.40, -1.20], [-1.16, 1.37, -1.24]], [-1.77, 1.29, -1.27], 32, { weg: ['lena'], key: .8 });
P('EINS', LEER.sz, [[.16, 2.02, -1.40], [.18, 2.05, -1.52]], [.20, 2.12, -2.2], 30, { key: .7 });
P('WASSER', T4w, [[-3.9, 1.45, .95], [-3.7, 1.42, .85]], [-1.5, 1.12, -.15], 46);
N('WASSER+3.0', T4w, 'lena', [18, 14], [1.12, 1.02]);
P('WASSER+4.6', T4w, [[.30, 1.42, .38], [.22, 1.42, .34]], [-1.45, 1.22, -.25], 42);
P('WASSER+6.02', T4w, [[-2.35, 1.42, -.45], [-2.40, 1.38, -.55]], [-2.55, .98, -1.45], 40, { w: 1.6, weg: ['lena'], key: .9 });
N('WASSER+7.4', T4w, 'lena', [14, 8], [1.10, .92], { w: 1.4 });
P('HAHN-.3', T4w, [[-3.02, 1.34, -.75], [-2.98, 1.30, -.82]], [-2.52, .95, -1.42], 38, { key: .9 });
N('HAHN+2.3', T4w, 'lena', [68, 66], [1.0, .95], { fuell: 1.0 });
N('L14-.12', T4, 'lena', [18, 14], [1.05, .96]); sprK('T7-.08', T4); N('L15-.1', T4, 'lena', [30, 24], [1.05, .98]);
TUERK('T8-.1', T4, { art: 1, weg: ['lena'] }); N('T8#6', T4, 'lena', [10, 4], [1.0, .78]);
P('KRACH-.05', T4, [[-.68, 1.40, -5.55], [-.62, 1.40, -5.65]], [.28, 1.30, -8], 44, { w: 2.4 });
P('KRACH+1.7', T4, [[-.25, 1.45, -6.9], [-.20, 1.45, -7.0]], [.02, 1.45, -8], 36, { weg: ['lena'], w: 2 });
N('L16-.2', T4, 'lena', [14, 10], [.95, .85]);
// Teil 5
N('LICHTAUS', T5, 'lena', [24, 18], [1.15, 1.05]);
P('LICHTAUS+1.45', T5, [[-.92, 1.24, 1.62], [-.86, 1.22, 1.68]], [-.40, 1.10, 2.38], 34, { key: .8 });
P('LICHTAUS+3.2', T5, [[1.10, 1.10, -.10], [1.0, 1.0, .05]], [-.55, .72, 2.3], 48);
N('SITZEN+2.6', T5, 'lena', [26, 20], [1.35, 1.15], { y: -.10 });
P('SCHLURF-.6', T5, [[-.62, .30, 1.05], [-.70, .24, 1.20]], [-1.05, .10, 2.4], 42);
N('SCHLURF+3.6', T5, 'lena', [-18, -14], [1.05, .90]);
P('KLAPPE', T5, [[.85, .72, .55], [.75, .70, .68]], [-.40, .62, 2.2], 42);
N('L17-.5', T5, 'lena', [12, 8], [.92, .82]); N('T9-.1', T5, 'lena', [-24, -16], [.95, .76]);
P('SCHATTEN', T5, [[-.80, .26, 1.35], [-.90, .20, 1.50]], [-1.10, .06, 2.38], 40);
P('SCHATTEN+3.9', T5, [[-1.12, 1.18, 1.62], [-1.18, 1.15, 1.70]], [-1.52, 1.04, 2.35], 34, { key: .8 });
P('SCHATTEN+6.3', T5, [[.45, .85, 1.05], [.38, .82, 1.12]], [-.55, .74, 2.3], 46);
P('SCHATTEN+9.0', T5, [[-.75, .22, 1.45], [-.80, .20, 1.50]], [-1.18, .05, 2.38], 38);
N('MUND+.3', T5, 'lena', [14, 6], [.98, .76]);
N('LICHTAN', T5, 'lena', [28, 22], [1.18, 1.05], { y: -.08 });
P('LICHTAN+2.9', T5, [[-.18, 1.20, -.12], [-.20, 1.10, -.24]], [-.27, .755, -.60], 28, { weg: ['lena'], key: .6 });
// Teil 6
P('HOERER', T6, [[1.15, 1.50, 1.12], [1.05, 1.48, 1.18]], [.36, 1.28, 2.15], 44);
N('W0-.15', T6, 'lena', [-26, -20], [1.18, 1.05]);
N('L18-.05', T6, 'lena', [20, 14], [1.15, 1.02], { y: -.08 });
P('W1-.1', T6, [[-.95, 1.45, -.75], [-.80, 1.42, -.55]], [.10, 1.22, 1.9], 42); N('W1#8', T6, 'lena', [-30, -24], [1.05, .95]);
N('L19-.1', T6, 'lena', [10, 6], [1.05, .98]);
N('W2-.05', T6, 'lena', [30, 26], [1.12, 1.05]);
N('L20-.05', T6, 'lena', [-16, -12], [1.12, 1.0], { y: -.10 });
P('W3-.1', T6, [[1.15, 1.42, .35], [1.0, 1.40, .55]], [.10, 1.24, 1.85], 40); N('W3#9', T6, 'lena', [18, 8], [1.10, .80]);
N('L21-.1', T6, 'lena', [-8, -6], [.88, .84]); N('W4-.05', T6, 'lena', [-28, -20], [1.10, .95]);
P('TAFEL', LEER.sz, [[-.30, 1.56, .30], [-.45, 1.57, -.25]], [-.56, 1.57, -2.2], 38, { key: .7 });
N('L22-.1', T6, 'lena', [22, 26], [1.05, .98]);
N('W5-.1', T6, 'lena', [-14, -18], [1.15, 1.0]); N('W5#12', T6, 'lena', [16, 8], [1.05, .82]);
N('TOT', T6, 'lena', [-30, -34], [1.12, 1.05]); P('TOT+2.8', T6, [[1.05, 1.42, 1.25], [1.0, 1.42, 1.32]], [.38, 1.30, 2.2], 42);
P('FOTO', T6, [[.10, 1.48, .15], [.30, 1.52, -.25]], [.64, 1.46, -2.2], 40);
P('FOTO+2.4', LEER.sz, [[.60, 1.56, -1.30], [.64, 1.57, -1.48]], [.66, 1.565, -2.2], 30, { key: .7, linear: 1 });
N('L23-.1', T6, 'lena', [16, 10], [.95, .85]);
P('NAH', LEER.sz, [[.66, 1.60, -1.62], [.66, 1.605, -1.74]], [.66, 1.62, -2.2], 30, { key: .7, linear: 1 });
N('L24-.1', T6, 'lena', [-20, -26], [1.02, .95]);
P('SPIND-.25', T6, [[-.15, 1.48, .35], [-.05, 1.46, .20]], [1.40, 1.12, -1.35], 44);
P('SPIND+2.0', T6, [[.82, 1.45, -1.12], [.88, 1.42, -1.16]], [1.80, 1.16, -1.31], 50, { weg: ['lena'], key: .8 });
N('SPIND+4.4', T6, 'lena', [-24, -20], [1.05, .98]);
P('L25-.1', T6, [[1.05, .74, -.88], [1.08, .66, -.95]], [1.76, .22, -1.32], 38, { weg: ['lena'], key: .8 }); N('L25#2', T6, 'lena', [18, 14], [1.05, .95]);
N('BLICKNEUN', T6, 'lena', [30, 22], [1.12, 1.0], { warm: .35 }); N('L26-.1', T6, 'lena', [12, 4], [1.02, .74], { warm: .35 });
// Teil 7
P('LADE-.2', T7s, [[.86, 1.42, .38], [.80, 1.38, .30]], [.44, .72, -.20], 42, { key: .8 });
N('LADE+2.7', T7s, 'lena', [22, 28], [1.12, 1.0], { warm: .45 });
P('TREPPE', T7, [[.62, 1.45, 4.75], [.50, 1.44, 4.95]], [-.95, 1.18, 6.25], 44, { w: 1.6 });
P('TREPPE+2.6', T7, [[-.62, 1.32, 6.72], [-.70, 1.28, 6.80]], [-1.18, 1.16, 6.98], 30, { weg: ['lena'], key: .6 });
N('TREPPE+3.7', T7, 'lena', [74, 66], [1.25, 1.12]);
N('AUFZUG-.3', T7, 'lena', [28, 34], [1.55, 1.45], { folge: 1, fov: 42, y: -.12, w: 2 });
P('AUFZUG+1.35', T7, [[.42, 1.35, 2.15], [.48, 1.32, 2.22]], [1.18, 1.10, 2.66], 38, { key: .8 });
P('AUFZUG+2.35', T7, [[-.70, 1.45, 1.05], [-.62, 1.45, 1.15]], [1.35, 1.25, 1.95], 46);
P('AUFZUG+5.05', T7, [[2.14, 1.42, 2.02], [2.12, 1.38, 2.08]], [1.68, 1.08, 2.50], 42, { key: .6, hoch: 30 });
P('KARTENROT+.35', T7, [[1.62, 1.40, 1.92], [1.64, 1.36, 2.0]], [1.69, 1.05, 2.50], 38, { key: .4, weg: ['lena'], hoch: 30 });
N('L27-.12', T7, 'lena', [-22, -18], [1.12, 1.02], { h: -.05 });
P('L27#4', T7, [[.15, 1.98, 1.90], [.30, 2.04, 1.90]], [1.16, 2.28, 1.90], 32, { key: 0, weg: ['lena'] });
N('L27#9', T7, 'lena', [14, 10], [1.02, .92]);
P('LAMPE', T7, [[.20, 1.45, -.95], [.18, 1.45, -.7]], [0, 1.52, 8.5], 42);
N('L28-.6', T7, 'lena', [12, 6], [1.0, .86]);
P('LAMPE2', T7, [[-.35, 1.50, .55], [-.32, 1.50, .75]], [.05, 1.55, 8.5], 42);
N('LAMPE2+1.5', T7, 'lena', [16, 8], [1.75, 1.55], { folge: 1, y: -.16, fov: 42, w: 2 });
// Teil 8
P('KLAPPEAUF', T8, [[-.78, 1.52, -6.45], [-.68, 1.52, -6.6]], [.10, 1.42, -7.9], 44);
LUG('KLAPPEAUF+1.5', T8); N('L29-.1', T8, 'lena', [18, 14], [1.02, .95], { weg: ['tobias'] });
LUG('T10-.1', T8); N('L30-.1', T8, 'lena', [-20, -24], [1.02, .95], { weg: ['tobias'] }); LUG('T11-.1', T8, { eng: 1 }); N('L31-.08', T8, 'lena', [10, 8], [.92, .88], { weg: ['tobias'] }); LUG('T12-.1', T8);
P('PAPIER', T8, [[-.52, 1.40, -7.30], [-.46, 1.40, -7.36]], [0, 1.50, -7.93], 42, { key: .8 });
E_('PAPIER+2.2', T8, (t, u) => { cam.hoch = 20; const p = schnipsel.position; const d = lena.kopfW.clone().sub(p).normalize(); cam([p.x + d.x * .20 - .02, p.y + d.y * .20, p.z + d.z * .20], [p.x + .004, p.y, p.z], 44, .4); }, { zeit: 'PAPIER+2.6', nach: 1, key: .6, weg: ['tobias'] });
P('PAPIER+3.6', T1, [[.02, 1.10, -.50], [0, 1.03, -.56]], [-.02, .755, -.79], 30, { zeit: 'ZETTEL+2.2', key: .6 });
N('L32-.1', T8, 'lena', [16, 12], [1.02, .92], { weg: ['tobias'] }); LUG('T13-.1', T8); LUG('T13#5', T8, { eng: 1 });
N('L33-.1', T8, 'lena', [8, 4], [.86, .70], { w: .3, weg: ['tobias'] });
P('LAMPE3', T8, [[.35, 1.50, -6.3], [.33, 1.50, -6.1]], [0, 1.50, 8.5], 42, { weg: ['lena'] });
LUG('T14-.1', T8, { eng: 1 });
N('GESTALT-.1', GEST, 'lena', [28, 22], [1.05, .95]);
P('GESTALT+1.2', GEST, [[.30, 1.50, -6.4], [.24, 1.50, -5.8]], [.05, 1.35, 1.3], 38, { weg: ['lena'], linear: 1, key: 0 });
P('GESTALT+2.9', GEST, [[.12, 1.50, -1.6], [.10, 1.50, -1.35]], [.05, 1.48, 1.3], 34, { weg: ['lena'], key: .25 });
P('TUER', T8, [[-.34, 1.16, -7.46], [-.30, 1.14, -7.50]], [.40, .98, -7.90], 42, { key: .8 });
P('TUER+1.3', GEST, [[-.65, 1.48, -4.9], [-.58, 1.48, -5.1]], [.10, 1.18, -8], 44);
N('T15-.15', T9, 'tobias', [12, 6], [1.10, .95]);
P('KLACK', GEST, [[-.22, 1.55, -2.5], [-.18, 1.55, -2.8]], [.20, 1.38, -7.6], 42, { key: .3 });
// Teil 9
P('TASTEN', T9, [[-1.15, 1.50, -.05], [-1.0, 1.48, -.2]], [.02, 1.22, -1.62], 46);
N('TASTEN+2.4', T9, 'lena', [-16, -10], [1.05, .90], { weg: ['tobias'] });
N('T16-.1', T9, 'tobias', [16, 12], [1.15, 1.05]);
P('BETT', T9, [[-.24, 1.55, 2.02], [-.20, 1.53, 1.95]], [.46, 1.02, -.35], 62);
N('BETT+2.6', T9, 'lena', [158, 152], [1.25, 1.15], { x: .06, fov: 42, y: -.05 });
P('ARMBAND-.4', T9, [[-.72, 1.22, .22], [-.78, 1.16, .12]], [-1.20, .80, -.30], 40, { key: .8 });
E_('ARMBAND+2.0', T9, (t, u) => { cam.hoch = 20; const p = band.position, d = lena.kopfW.clone().sub(p).normalize(); cam([p.x + d.x * .22 - .02, p.y + d.y * .22 + .01, p.z + d.z * .22], [p.x, p.y, p.z], 45, .4); kam.up.set(0, 1, 0).applyQuaternion(band.quaternion); kam.lookAt(p.x, p.y, p.z); }, { nach: 1, key: .6, weg: [] });
N('L34-.1', T9, 'lena', [22, 16], [1.08, .95]);
N('T17-.1', T9, 'tobias', [-14, -20], [1.12, .95]);
E_('RUECK', T2f, () => { const z = vera.zk.z, x = vera.zk.x; cam.hoch = 40; cam([x + .55, .30, z - .75], [x, .18, z + .05], 36, .4); }, { zeit: 'ZUMAUFZUG+1.4', rueck: 1 });
N('RUECK+1.5', T2f, 'vera', [12, 8], [.80, .74], { y: -.38, x: .09, fov: 30, zeit: 'V11+1.2', rueck: 1 });
N('RUECK+3.0', T9, 'lena', [8, 3], [.92, .72], { w: .3 });
N('L35-.05', T9, 'lena', [-20, -16], [1.0, .92]);
N('T18-.1', T9, 'tobias', [-10, -16], [1.20, 1.10], { y: -.08 }); P('T18#6', T9, [[-1.15, 1.34, 1.05], [-1.0, 1.32, .95]], [.70, 1.0, .26], 46); N('T18#16', T9, 'tobias', [-16, -10], [1.05, .90]);
N('L36-.1', T9, 'lena', [18, 14], [1.02, .96]);
N('T19-.1', T9, 'tobias', [-26, -22], [1.15, 1.05]); N('T19#8', T9, 'tobias', [-14, -10], [1.10, 1.0]); N('T19#17', T9, 'lena', [14, 10], [1.05, .95]); N('T19#24', T9, 'tobias', [-24, -30], [1.05, .90]); N('T19#30', T9, 'lena', [-18, -12], [1.0, .86]); N('T19#37', T9, 'tobias', [-42, -36], [1.02, .85]);
N('L37-.1', T9, 'lena', [8, 4], [.92, .84]);
P('BLICKE', T9, [[.16, 1.55, 2.05], [.16, 1.53, 1.92]], [.12, 1.08, -.5], 64);
N('T20-.1', T9, 'tobias', [-34, -26], [1.0, .78]);
N('PLING', T9, 'lena', [40, 48], [1.05, .95]); P('PLING+1.6', T9, [[-1.10, 1.52, .30], [-1.0, 1.50, .15]], [.15, 1.28, -1.6], 48, { w: 1.6, weg: ['tobias'] });
// Teil 10
P('LICHT', T10, [[.55, 1.50, -4.7], [.50, 1.50, -4.95]], [-.22, 1.42, -8], 44);
P('LICHT+2.0', T10, [[-.12, 1.52, -7.15], [-.10, 1.52, -7.05]], [.40, 1.42, -3.0], 42, { weg: ['vera'], linear: 1 });
N('W6-.12', T10, 'wolff', [18, 14], [1.18, 1.08]);
N('V13-.12', T10, 'vera', [-16, -10], [1.18, 1.0], { y: -.09 });
N('W7-.1', T10, 'wolff', [-18, -14], [1.10, 1.0]); N('V14-.12', T10, 'vera', [10, 6], [.98, .90]);
N('KARTE2', T10, 'vera', [8, 4], [.80, .70], { y: -.38, x: .09, fov: 30 }); N('KARTE2+1.7', T10, 'wolff', [20, 16], [1.05, .98]);
N('V15-.12', T10, 'vera', [18, 12], [1.15, 1.05]); P('V15#5', T10, [[-.80, 1.58, -4.7], [-.74, 1.58, -4.85]], [.02, 1.42, -7.2], 40); N('V15#11', T10, 'vera', [4, 0], [.98, .88]);
sprK('DRUECK-.05', T10);
N('L39-.05', T10, 'wolff', [18, 12], [1.08, .95]); TUERK('L39#5', T10, { art: 2, weg: ['wolff', 'vera'], w: 1.4 });
P('T21-.05', T10, [[-.75, 1.52, -5.6], [-.68, 1.52, -5.75]], [.35, 1.42, -7.8], 42);
sprK('LOSLASS-.12', T10, { w: 1.4, weg: ['wolff'] });
N('W9-.1', T10, 'wolff', [-14, -10], [1.05, .95], { weg: ['vera'] }); N('V16-.15', T10, 'vera', [6, 2], [.95, .78], { w: .4, weg: ['wolff'] });
P('BEUGEN', T10, [[.42, 1.48, -6.35], [.36, 1.48, -6.45]], [-.62, 1.40, -7.7], 42, { weg: ['vera'] });
P('W10-.05', T10, [[-.80, 1.55, -7.24], [-.84, 1.52, -7.24]], [[-.86, 1.54, -8], [-.86, 1.50, -8]], 27, { weg: ['wolff', 'vera'], key: .9, w: .3 });
N('W10#7', T10, 'wolff', [20, 26], [1.15, 1.08], { weg: ['vera'] }); N('W10#12', T10, 'wolff', [-12, -8], [1.12, 1.05], { weg: ['vera'] });
P('GEHT', T10, [[.42, 1.52, -7.75], [.40, 1.52, -7.6]], [.10, 1.32, 2.0], 42, { weg: ['vera'] });
P('GEHT+2.9', T10, [[-.85, 1.50, 2.02], [-.75, 1.50, 1.98]], [1.6, 1.52, 1.90], 40);
P('GEHT+4.5', LEER.fl, [[.20, 2.0, 1.90], [.34, 2.05, 1.90]], [1.16, 2.28, 1.90], 32, { key: 0, linear: 1 });
N('GEHT+6.4', T10, 'vera', [8, 2], [1.0, .76], { w: .3 });
P('STILLE', T11, [[-.24, 1.55, 2.02], [-.20, 1.53, 1.90]], [.44, 1.02, -.35], 62);
P('STILLE+3.6', T11, [[-.12, 1.42, -.30], [-.08, 1.44, -.42]], [0, 1.50, -1.70], 38, { weg: ['lena'], w: .3 });
N('V17-.1', T11, 'lena', [12, 8], [1.02, .92]); P('V17#3', T11, [[.10, 1.44, -.62], [.07, 1.45, -.72]], [0, 1.50, -1.9], 34, { weg: ['lena'], w: .3 });
P('HAND-.05', T11, [[-.42, 1.54, -.72], [-.38, 1.52, -.80]], [0, 1.45, -1.62], 38, { weg: ['lena'], w: .4 });
N('HAND+2.3', T11, 'lena', [20, 16], [1.10, 1.0], { y: -.16 });
N('HAND+4.8', T11, 'lena', [-36, -30], [1.02, .92], { y: -.17, h: .34 });
E_('HAND+6.4', T11, (t, u) => { cam.hoch = 60; const h = lena.kopfW, l = blattB.position; cam([mix(l.x, h.x, 1.0) + .10, h.y + .02, h.z - mix(.92, .80, u)], [h.x, h.y - .15, h.z], 36, .4); }, { nach: 1 });
E_('BLATT+1.1', T11, (t, u) => { cam.hoch = 0; const k = weich(cl(u * 1.25)), n = v(0, 0, 1).applyQuaternion(blattB.quaternion), o = v(0, 1, 0).applyQuaternion(blattB.quaternion), z = blattB.position.clone().addScaledVector(o, mix(0, -.040, k)).addScaledVector(v(1, 0, 0).applyQuaternion(blattB.quaternion), -.010), q = z.clone().addScaledVector(n, mix(.25, .225, k)); cam(q.toArray(), z.toArray(), 52, .3); }, { nach: 1, blatt: 1, key: .5 });
const SCHWARZ = D('BLATTe'); S.push([SCHWARZ, null]); window.gleiter = schnitte(S.map((x) => x[0])); S.forEach((s, i) => { if (i && s[0] <= S[i - 1][0]) throw new Error('Schnittfolge ' + i + ' ' + s[0]); });
LOOKS.film = { kontrast: 1.04, vig: .72, linie: 2.7 }; LOOKS.nacht = { kontrast: 1.08, vig: .85, linie: 2.7, tint: '#e6edff' };

// ------------------------------------------------------------ Licht und Zustand der Orte
const UHRZ = [[0, 22, 2], ['L3', 22, 6], ['KAFFEE', 0, 49], ['UHR', 0, 58], ['EINS-3', 0, 59], ['EINS+.8', 1, 0], ['LICHTAUS', 3, 3], ['HOERER', 3, 12], ['LADE', 3, 17]].map(([z, h, m]) => [zt(z), h, m]);
const wandS = { sz: (p, W) => { W.hinten.visible = p.z > -2.12; W.vorn.visible = p.z < 2.33; W.links.visible = p.x > -1.93; W.rechts.visible = p.x < 1.93; }, fl: (p, W) => { W.links.visible = p.x > -1.14; W.rechts.visible = p.x < 1.14; W.ende.visible = p.z < 8.8; W.neun.visible = p.z > -7.93; }, z9: (p, W) => { W.tuer.visible = p.z > -1.63; W.vorn.visible = p.z < 2.13; W.links.visible = p.x > -1.63; W.rechts.visible = p.x < 1.63; } };
const RAUM = { sz: [-1.8, 1.8, -2.0, 2.2], fl: [-1.05, 1.05, -7.85, 8.6], z9: [-1.55, 1.55, -1.55, 2.0] };
function zustand(ort, t, fn) {
  const T = ORT[ort]; T.w.spiegelung(ort === 'sz' ? (dunkel(t) ? .14 : .8) : ort === 'fl' ? .08 + .8 * lampen(t).reduce((a, b) => a + b, 0) / 6 : .4); const ruf = RUF(t) * (.55 + .45 * (sin(t * 7.2) > -.2 ? 1 : 0));
  if (ort === 'sz') { const dk = dunkel(t), an_ = dk ? 0 : 1; T.w.hemi.intensity = dk ? .42 : .92; T.w.hemi.color.set(dk ? '#7088c4' : '#c9b898'); T.w.hemi.groundColor.set(dk ? '#12151f' : '#3a332c'); T.warm.intensity = (fn.warm ?? 1) * 2.8 * an_; T.schein.visible = !dk; T.lampe.an(an_); T.deck(an_); T.oben.intensity = 1.5 * an_; T.mond.intensity = dk ? 2.4 : 0; T.spaltL.intensity = dk ? 1.5 : 0; T.spalt.visible = dk || t < 1e9; T.stuhl.position.set(...(t < D('SCHREIBEN-.05') ? [-.95, 0, .35] : [-.32, 0, -.10])); T.stuhl.rotation.y = t < D('SCHREIBEN-.05') ? PI * .8 : PI; T.schalter.rotation.x = t > D('LICHTAUS+2.35') && t < D('LICHTAN+1.05') ? -.09 : .09; T.tuer.druck(KLINKE(t)); { const x = SCH(t); T.schatten.forEach((g, i) => { g.visible = x !== null; if (x !== null) { g.position.x = x + (i ? .10 : -.10) + .02 * sin(t * 6 + i * PI) * (t > D('SCHATTEN+2.6') && t < D('SCHATTEN+9.6') ? 0 : 1); } }); } T.tisch.lade.position.z = LADE(t); T.pack.forEach((g, i) => { g.userData.x ??= g.position.x; g.position.x = g.userData.x + pack(t, i); }); const so = t > D('DOSE-1') && t < D('EINS') ? 1 : 0; T.schrank.tuer[0].rotation.y = -1.75 * so; T.schrank.tuer[1].rotation.y = 1.75 * so; T.spind.tuer.rotation.y = t > D('SPIND') ? -1.9 * zug((t - D('SPIND+.10')) / .55, .06) : 0; let u = UHRZ[0]; for (const x of UHRZ) if (t >= x[0]) u = x; T.uhr.stell(u[1], u[2], Math.floor(t) % 60); }
  if (ort === 'fl') { const L = lampen(t), hell = L.reduce((a, b) => a + b, 0) / 6, dk = hell < .55; T.lampen.forEach((f, i) => { const k = L[i] * (i === 3 && L[i] === .8 ? .92 + .16 * (ns(t * 9, 4) > .25 ? 0 : .5) : 1); f(k > .1); T.lampL[i].intensity = 1.9 * k; }); T.w.hemi.intensity = mix(.32, .78, hell); T.w.hemi.color.set(dk ? '#8398c4' : '#aebfb8'); T.rufL.intensity = (t < D('KNOPF') ? 3.2 : t < D('KNOPF2+1') ? 1.8 : t < D('T10') ? 1.1 : .10) * ruf; T.ruf(ruf); T.mond.intensity = dk ? 2.2 : .8; T.szL.intensity = dunkel(t) ? 0 : 1.2; const bs = beben(t); T.t9.blatt.position.z = (T.t9.blatt.userData.z ??= T.t9.blatt.position.z) + .010 * bs * sin(t * 160); T.t9.blatt.rotation.y = -TU9(t); T.t9.knauf.rotation.z = -KN9(t); T.t9.klappe.rotation.x = -(t > D('L29-1.45') ? 2.5 : 1.25) * (t > D('TUER+3.8') && t < D('V17-1') ? 0 : KLP(t)); T.sprech.druck(GED(t)); const kl = KLP(t); T.hinter.visible = kl > .02 || TU9(t) > .01; T.innenL.intensity = 1.0 * Math.max(kl, TU9(t)); const a = AUF(t); T.auf.auf(a); T.kab.intensity = 2.4 * Math.max(a, fn && fn.ort === 'fl' && a > 0 ? a : 0); const g = t - D('GEHT+4.9'); T.auf.zahl(g > 1.9 ? '2' : g > .9 ? '3' : '4', g > 0 && g < 6); T.auf.karte(KARTE_ROT(t) ? 1 : 0); T.auf.taste.visible = true; T.kasten.gezogen(t > D('TOT') ? 1 : 0); T.becken.strahl.visible = WASSER(t); T.becken.strahl.scale.set(1 - .6 * HAHN(t), 1, 1 - .6 * HAHN(t)); T.becken.strahl.position.z = .206 * .6 * HAHN(t); T.becken.griffe[0].rotation.y = HAHN(t) * 1.5; T.schildG.visible = true; }
  if (ort === 'z9') { const k = KLP(t) * (t > D('V17-1') ? 1 : 0), hl = t > D('PLING') && t < D('STILLE') || k > 0; T.t9.klappe.rotation.x = -1.2 * k; T.aussen.visible = k > .02; T.streif.intensity = 26 * k; T.strahl.visible = k > .1; T.nacht.intensity = 2.6 - .8 * k; T.mond.intensity = 1.2; T.w.hemi.intensity = .80; T.band.visible = t < D('ARMBAND+1.0'); void hl; }
}
const KEY = { sz: 6.5, fl: 5.5, z9: 5 }, FARBE = { sz: '#ffe2b8', fl: '#eef6e6', z9: '#ffdcae' };
function hauptlicht(ort, t, fn) { if (ort === 'z9' && kam.position.z > v(cam.ziel).z) ORT.z9.strahl.visible = false; const T = ORT[ort], p = kam.position, z = v(cam.ziel), d = p.clone().sub(z).setY(0), ab = d.length(); d.normalize(); const s = v(d.z, 0, -d.x), sd = fn.seite || 1, R_ = [...RAUM[ort]], m = Math.min(1.15, Math.max(.75, ab)), q = z.clone().addScaledVector(d, m).addScaledVector(s, sd * .62); q.y = Math.min(2.42, z.y + .72); R_[0] = Math.min(R_[0], p.x - .3); R_[1] = Math.max(R_[1], p.x + .3); R_[2] = Math.min(R_[2], p.z - .3); R_[3] = Math.max(R_[3], p.z + .3); q.x = Math.min(R_[1], Math.max(R_[0], q.x)); q.z = Math.min(R_[3], Math.max(R_[2], q.z));
  T.key.position.copy(q); T.key.target.position.copy(z); const L = ort === 'fl' ? lampen(t).reduce((a, b) => a + b, 0) / 6 : 1, dk = ort === 'sz' && dunkel(t) || ort === 'fl' && L < .55; T.key.color.set(dk ? '#a9bdf0' : FARBE[ort]); T.key.intensity = KEY[ort] * (dk ? .5 : 1) * (fn.key ?? 1); T.extra.intensity = 1.1 * (fn.key ?? 1); T.extra.position.copy(z).addScaledVector(d, -.7).addScaledVector(s, -sd * .8); T.extra.position.y = z.y + .4; T.extra.color.set(fn.fuell ? (ort === 'fl' ? '#d3def6' : FARBE[ort]) : '#9db8ff'); if (fn.fuell) { T.extra.intensity = fn.fuell; T.extra.position.copy(z).addScaledVector(d, .75).addScaledVector(s, -sd * (fn.fuellS ?? .45)); T.extra.position.y = z.y - .12; } }

// ------------------------------------------------------------ Bild zeichnen
const UF = { lena: '#ffffff', vera: '#8ff0dc', tobias: '#ffc861', wolff: '#a9c8ff' }; let letzter = '';
function text(z, y, gr, farbe, o = {}) { G.font = `800 ${gr}px Mont`; G.textAlign = 'center'; G.lineJoin = 'round'; G.lineWidth = gr * .24; G.strokeStyle = 'rgba(6,5,8,.96)'; if (o.kontur !== false) G.strokeText(z, W / 2, y); G.fillStyle = farbe; G.fillText(z, W / 2, y); }
const mitteX = {}, FIG = Object.values(SP), leer = () => { FIG.forEach((q) => (q.f.obj.visible = false)); for (const k in LOSE) LOSE[k].visible = false; }, nummer = (t) => { let i = S.length - 1; while (i > 0 && S[i][0] > t + 1e-4) i--; return i; };
const spiel = (fn, t) => { const s = ORT[fn.ort].w.s; for (const k in LOSE) s.add(LOSE[k]); verkehrt.visible = t < D('PLING'); veraKarte.visible = !verkehrt.visible; taschenZettel.visible = t > D('ANZEIGE') && t < D('HAND+4.4') && !(t > D('KAFFEE-.1') && t < D('SCHILD')); for (const n of fn.akt.wer) { s.add(SP[n].f.obj); SP[n].f.obj.visible = true; } fn.akt(t); for (const n of fn.weg || []) if (SP[n]) SP[n].f.obj.visible = false; };
window.spieler = { ...SP, a: lena }; window.geraetTief = tief; window.telAb = [zt('HOERER+2.2'), zt('TOT+3')];
window.probe = (nr) => { const t = nr / plan.fps, i = nummer(t), fn = S[i][1]; if (!fn || fn.akt.nix) return [i]; const tt = fn.zeit ? zt(fn.zeit) + t - S[i][0] : t; cam.t = tt; leer(); spiel(fn, tt); return [i, Object.entries(SP).filter(([, q]) => q.f.obj.visible), ho.visible ? ho : null, null]; };
window.bildAt = (nr) => {
  const t0 = nr / plan.fps, i = nummer(t0), [a0, fn] = S[i], b0 = S[i + 1]?.[0] ?? plan.dauer; G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
  if (fn) { const ver = fn.zeit ? zt(fn.zeit) - a0 : 0, t = t0 + ver; cam.t = t; cam.hoch = 95; leer();
    if (!fn.akt.nix && !mitteX[i]) { const m = (a0 + b0) / 2 + ver; spiel(fn, m); mitteX[i] = Object.fromEntries(fn.akt.wer.map((n) => [n, { k: SP[n].kopfW.clone(), h: SP[n].hd }])); leer(); }
    const w = ORT[fn.ort].w, u = cl((t0 - a0) / (b0 - a0)); zustand(fn.ort, t, fn); spiel(fn, t); fn.fn(t, u, t0 - a0, mitteX[i]); hauptlicht(fn.ort, t, fn); if (fn.augen && fn.ort === 'fl') { const T = fl; T.innenL.position.set(-.25, 1.75, -8.12); } wandS[fn.ort](kam.position, ORT[fn.ort].waende); w.zeit(t); w.s.traverse((o) => { if (o.isSprite) { o.userData.an ??= 1; if (fn.ort === 'fl') o.visible = o.position.distanceTo(kam.position) > 1.1; } });
    const lk = fn.ort === 'sz' && dunkel(t) || fn.ort === 'fl' && t > D('LAMPE2') && t < D('PLING') ? 'nacht' : 'film'; if (lk !== letzter) { ma.look(LOOKS[lk]); letzter = lk; } if (window.ohneBild) return kam; ma.zeichne(w.s, kam, t); G.drawImage(ma.r.domElement, 0, 0, W, H); for (const g of Object.values(ORT[fn.ort].waende)) g.visible = true;
    if (fn.rueck) { G.fillStyle = 'rgba(225,232,240,.16)'; G.fillRect(0, 0, W, H); } if (fn.blatt) { const k = zw(t0, 'BLATT+6.6', 'BLATTe-.1'); G.fillStyle = `rgba(0,0,0,${k})`; G.fillRect(0, 0, W, H); }
    if (fn.titel && t0 > D('TITEL+.3')) { G.globalAlpha = cl((t0 - D('TITEL+.3')) / .25); text('STATION VIER', 640, 118, '#f3ead8'); G.globalAlpha = 1; } }
  else { const s = t0 - SCHWARZ; if (s > .9) { G.globalAlpha = cl((s - .9) / .4); text('Wem hättest DU', 900, 84, '#f3ead8', { kontur: false }); text('geglaubt?', 1010, 96, '#c8232c', { kontur: false }); G.globalAlpha = 1; } }
  { const t = t0, c = plan.unter.find((u) => t >= u.a - .03 && t < u.b); if (c && fn) { const q = cl((t - c.a + .03) / .1), k = mix(.86, 1, weich(q)); let gr = 74; G.font = `800 ${gr}px Mont`; const wd = G.measureText(c.t).width; let z = [c.t]; if (wd > 900) { const w = c.t.split(' '), m = Math.ceil(w.length / 2); z = [w.slice(0, m).join(' '), w.slice(m).join(' ')].filter(Boolean); const mx = Math.max(...z.map((s) => G.measureText(s).width)); if (mx > 940) gr *= 940 / mx; } z.forEach((s, j) => text(s, 1440 + (j - (z.length - 1) / 2) * 88, gr * k, UF[c.wer])); } }
};
window.HA = HA; window.greif = () => [['ZETTEL+1.2', 'vera', 'Right', 'schieb'], ['SCHREIBEN+2', 'lena', 'Right', 'schreib'], ['SCHREIBEN+2', 'lena', 'Left', 'halt'], ['KARTE+1.0', 'lena', 'Right', 'gibKarte'], ['KARTE+1.3', 'vera', 'Right', 'nimmKarte'], ['SCHUBLADE+1', 'vera', 'Right', 'ladeZu'], ['KNOPF+1.3', 'lena', 'Right', 'druck'], ['T1+1', 'lena', 'Right', 'druck'], ['L12+1', 'lena', 'Right', 'druck'], ['T6+3', 'lena', 'Right', 'druck'], ['T8+2', 'lena', 'Right', 'druck'], ['KAFFEE+2.2', 'lena', 'Right', 'tasse'], ['DOSE+2', 'lena', 'Right', 'pack'], ['HAHN+1.4', 'lena', 'Right', 'hahn'], ['LICHTAUS+2.5', 'lena', 'Right', 'schalter'], ['LICHTAN+1.1', 'lena', 'Right', 'schalter'], ['SITZEN+3', 'lena', 'Left', 'knieU'], ['SITZEN+3', 'lena', 'Right', 'knieU'], ['HOERER+2.0', 'lena', 'Right', 'hoerer'], ['LADE+.8', 'lena', 'Right', 'lade'], ['TREPPE+1.5', 'lena', 'Left', 'klinkeT'], ['TREPPE+1.5', 'lena', 'Right', 'klinkeT'], ['AUFZUG+1.8', 'lena', 'Right', 'taste'], ['KARTENROT+.4', 'lena', 'Right', 'etaste'], ['KLAPPEAUF+1.2', 'lena', 'Right', 'klappe'], ['PAPIER+.8', 'tobias', 'Right', 'gibPapier'], ['PAPIER+1.4', 'tobias', 'Right', 'gibPapier'], ['PAPIER+1.8', 'lena', 'Right', 'nimmPapier'], ['TUER+.8', 'lena', 'Right', 'knauf'], ['TUER+1.7', 'lena', 'Right', 'knauf'], ['TASTEN+1', 'lena', 'Left', 'tuerL'], ['TASTEN+1', 'lena', 'Right', 'tuerL'], ['ARMBAND+1.0', 'lena', 'Right', 'bandNimm'], ['L38+.5', 'lena', 'Left', 'haemmer'], ['L38+.5', 'lena', 'Right', 'haemmer'], ['L39+1', 'wolff', 'Right', 'druck'], ['HAND+2', 'vera', 'Right', 'offenKlappe'], ['BLATT+1', 'lena', 'Left', 'blattLies'], ['BLATT+1', 'lena', 'Right', 'blattLies']];
window.jpg = () => document.getElementById('o').toDataURL('image/jpeg', .96).slice(23);
window.schnitte = S.map((s) => s[0]); window.szenen = S.map((s) => [s[0], s[1] ? s[1].ort : 'schwarz']); window.bereit = true;
