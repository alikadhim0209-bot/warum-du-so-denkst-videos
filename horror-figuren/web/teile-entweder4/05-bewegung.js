// ============================================================ Fassung 3: Werkzeuge fuer lange, durchgehende Einstellungen
// Weiche Kurve durch Stuetzstellen [[t, Zahl | Liste], ...], schwingt nicht ueber
const kur = (K, t) => { const n = K.length - 1; if (t <= K[0][0]) return K[0][1]; if (t >= K[n][0]) return K[n][1]; let i = 0; while (t > K[i + 1][0]) i++; const f = (g) => { const d = (j) => (g(j + 1) - g(j)) / (K[j + 1][0] - K[j][0]), m = (j) => (j === 0 || j === n ? 0 : d(j - 1) * d(j) <= 0 ? 0 : 2 * d(j - 1) * d(j) / (d(j - 1) + d(j))), h = K[i + 1][0] - K[i][0], u = (t - K[i][0]) / h, w = 1 - u; return g(i) * w * w * (1 + 2 * u) + g(i + 1) * u * u * (3 - 2 * u) + h * u * w * (w * m(i) - u * m(i + 1)); }; return Array.isArray(K[0][1]) ? K[0][1].map((_, q) => f((j) => K[j][1][q])) : f((j) => K[j][1]); };
// Kamerafahrt: [[t, [Ort], [Ziel], Winkel], ...]
let KOV = null; const fahrt = (t, K, o = {}) => { if (KOV) return cam(t, ...KOV, { wackel: .3 }); const q = kur(K.map(([z, p, a, f]) => [z, [...p, ...a, f]]), t); return cam(t, q.slice(0, 3), q.slice(3, 6), q[6], { wackel: .7, ...o }); };
// Wege hintereinander: start [x, z, Grad], Etappen { t0, t1, nach: [x, z], blick, richtung, art }. Zwischen den Etappen steht die Figur fest
const wege = (start, L) => { let v_ = [start[0], start[1]], g = start[2]; const W_ = L.map((q) => { const w = { von: v_, start: g, ...q, nach: q.nach || v_ }; if (q.richtung !== undefined) w.richtung = q.richtung; const ri = Math.atan2(w.nach[0] - w.von[0], w.nach[1] - w.von[1]) / RAD; w.blick = q.blick ?? (Math.hypot(w.nach[0] - w.von[0], w.nach[1] - w.von[1]) > .01 ? ri : g); if (Math.hypot(w.nach[0] - w.von[0], w.nach[1] - w.von[1]) < .01) w.richtung ??= w.blick; v_ = w.nach; g = w.blick; return w; }); return (t) => { if (!W_.length || t < W_[0].t0) return { ort: start }; let i = 0; while (i < W_.length - 1 && t >= W_[i + 1].t0) i++; const w = W_[i]; return t >= w.t1 ? { ort: [w.nach[0], w.nach[1], w.blick] } : { weg: w }; }; };
const HW = {}; const hueft = (p) => (HW[p.f.nm] ||= p.ruhe.Hips.y - .014);
// Fuss auf einer festen Stelle der Welt: q = [x, y, z, Grad, Kipp]
const fussAuf = (p, sd, q, pol) => { const sg = sd === 'Left' ? 1 : -1, r = q[3] * RAD, w = (q[4] || 0) * RAD; p.kette(sd + 'UpLeg', sd + 'Leg', sd + 'Foot', v(q[0], q[1] + .088 + sin(w) * .13, q[2]), pol || v(sin(r) + sg * .06 * cos(r), .25, cos(r) - sg * .06 * sin(r))); p.fuss(sd, q[3], q[4] || 0); };
// Uebergang zwischen Stehen, Sitzen, Knien: Huefthoehe h und beide Fuesse frei
const frei = (p, t, o, h, FL, FR, L, Re, pl, pr) => { rein(p.f.obj); p.gegen = o.gegen || []; p.koerper(t, { ...o, sitz: h }); fussAuf(p, 'Left', FL, pl); fussAuf(p, 'Right', FR, pr); p.f.obj.updateMatrixWorld(true); p.arme(t, L || [[0, 'haengen']], Re || [[0, 'haengen']]); p.gesicht(t); p.nach?.(p, t); return p; };
// Stelle neben der Figur: vorn/links in Metern
const neben = (ort, l, vn) => { const r = ort[2] * RAD; return [ort[0] + sin(r) * vn + cos(r) * l, ort[1] + cos(r) * vn - sin(r) * l]; };
const standF = (ort, sg, a = .105) => { const [x, z] = neben(ort, sg * a, 0); return [x, 0, z, ort[2] + sg * 9, 0]; };
const tritt = (A, C, k, hoch = .05) => A.map((q, i) => mix(q, C[i], weich(k)) + (i === 1 ? hoch * sin(PI * cl(k)) : 0));
const VOR_ = {}; const einmal = (key, fn) => { if (!VOR_[key]) { VOR_[key] = 1; fn(); } };
// Milas Verfall je Abschnitt. Wer spaeter kommt, blinzelt seltener und atmet kaum
const MART = { ...mi.art }; const stufe = (s, x = {}) => { K_.TOD.stufe(s); mi.art = { ...MART, blinzeln: s < 1.5 ? 3.1 : s < 2.5 ? 6 : 60, atem: s < 3.5 ? .24 : .10, unruhe: s < 2.5 ? .7 : s < 3.5 ? .3 : .12, leben: s < 1.5 ? 1 : s < 2.5 ? .7 : s < 3.5 ? .3 : .05, tempo: s < 2.5 ? .95 : 1.35, ...x }; };
// Blut: bis zum ersten Stich keines. SPM = Mila traegt die Spange (bis Tag 3), SPH = Hana traegt sie
const STICH1 = D('LACHT', 7.7), SPW = D('TRAG', 1.15);
mi.nach = (p, t) => { if (t < SPW && !p.ohneSp) spAm(p, [.118, .062, .062], [.86, .25, .55], [.1, 1, .1]); };
// Von schraeg hinten (Tuer, 42 bis 46 s) klafft zwischen Pony und langem Haar eine Luecke: dahinter liegt dunkles Haar
const HPOL = window.HPOL_ ||= (() => { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: '#141210' })); n.scale.set(.026, .062, .042); n.visible = false; R.kueche.s.add(n); return n; })(); RAUM.push(() => { HPOL.visible = false; });
const haarLuecke = (p, t) => { const n_ = t > 50.05 && t < 51.3; if (!n_ && (t < 42.0 || t > 45.75)) return; HPOL.material.color.set(n_ ? '#04060f' : '#141210'); rein(HPOL); HPOL.position.copy(p.kopfP(...(window.HPO || [-.049, .0, -.035]))); HPOL.quaternion.copy(p.k.Head.getWorldQuaternion(new Q())); };
ha.nach = (p, t) => { haarLuecke(p, t); if (t >= SPW) haarSp(p); if (t > STICH1 + 6) blut(p, 1.15, 1.1, .75, .9); };
// Kens Mantel: der Aermelsaum hat ein Loch, ein umgeschlagener Aufschlag deckt es zu
const KMA = window.KMA_ ||= ['Left', 'Right'].map((s) => { const n = new THREE.Mesh(new THREE.CylinderGeometry(.052, .048, .086, 28, 1, true), stoff('#37281c', { tx: 'stoff', gl: 6, k: .4 })); n.material.side = THREE.DoubleSide; n.castShadow = true; n.visible = false; n.userData.s = s; const f = new THREE.Mesh(new THREE.CircleGeometry(.0485, 28), stoff('#1a120c', { gl: 2, k: .2 })); f.material.side = THREE.DoubleSide; f.rotation.x = PI / 2; f.position.y = -.026; n.add(f); R.flur.s.add(n); return n; }); RAUM.push(() => { for (const n of KMA) n.visible = false; });
kj.nach = (p) => { for (const n of KMA) { const h = kP(p, n.userData.s + 'Hand'), d = kP(p, n.userData.s + 'ForeArm').sub(h).normalize(); rein(n); n.position.copy(h).addScaledVector(d, -.010); n.quaternion.setFromUnitVectors(v(0, 1, 0), d); } };
const HPOB = window.HPOB_ ||= (() => { const n = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'), r = zuf(5); g.fillStyle = '#202a54'; g.fillRect(0, 0, 512, 64); for (let i = 0; i < 260; i++) { g.fillStyle = r() < .6 ? 'rgba(10,14,40,' + (.15 + .35 * r()) + ')' : 'rgba(46,58,112,' + (.12 + .22 * r()) + ')'; g.fillRect(r() * 512, 0, 1 + 2.4 * r(), 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() })); n.scale.set(.026, .062, .042); n.visible = false; n.userData.lose = true; R.wohn.s.add(n); return n; })(); RAUM.push(() => { HPOB.visible = false; });
const haarLueckeB = (p, t) => { if (t < 12.3 || t > 13.3) return; rein(HPOB); HPOB.position.copy(p.kopfP(...(window.HPB || [.049, 0, -.035]))); HPOB.quaternion.copy(p.k.Head.getWorldQuaternion(new Q())); };
hb.nach = (p, t) => { haarSpB(p, t); haarLueckeB(p, t); };
const haarSpB = (p, t) => { haarSp(p); void t; };
RAUM.push(() => { mi.ohneSp = 0; ha.art = HART; hb.art = HART; });
const HART = { ...ha.art };
// Reif auf der Spange: weisse Kristalle, k = 0..1
const REIF = window.REIF_ ||= (() => { const g = new THREE.Group(), r = zuf(8), m = stoff('#e8f4ff', { gl: 60, sp: .5, k: .2 }); for (let i = 0; i < 70; i++) { const h = .0025 + .006 * r() * r(), n = new THREE.Mesh(new THREE.ConeGeometry(.0009 + .0008 * r(), h, 4), m), a = r() * 6.28, x = -.030 + .060 * r(); n.position.set(x, sin(a) * .0065, .0045 + cos(a) * .0045); n.rotation.set(1.57 - a + (r() - .5), 0, (r() - .5) * 1.6); n.userData.i = r(); g.add(n); } return g; })();
RAUM.push(() => { REIF.visible = false; });
const reif = (k) => { if (k <= 0 || !SP.visible) return; rein(REIF); REIF.position.copy(SP.position); REIF.quaternion.copy(SP.quaternion); REIF.scale.copy(SP.scale); for (const n of REIF.children) { const q = cl((k - n.userData.i * .75) / .25); n.visible = q > 0; n.scale.setScalar(.2 + .8 * q); } };
