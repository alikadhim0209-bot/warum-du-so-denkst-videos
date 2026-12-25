// Kapitel 14 "heft": Beide sehen alles. EDDA schreibt es auf, DU sagt es. Donnerstag, vor der ersten Stunde (KL.c), dann Kantine (KL.k).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 14), { Z, A, RE, LI, halt, SCHOSS, FARBE, mixc, schein, fl } = H, { P, line, shape, poly, ell, clamp } = T;
  require('./_suchbild_c')(H, T);
  const RUHT = [.18, .93, 'relax'], TI = { L: [-.05, .5, 'relax', 0, 'front', undefined, .62], R: [-.05, .5, 'relax', 0, 'front', undefined, .62] };
  // ---------- Klassenzimmer ----------
  const PDU = H.PL.KL.DU, PED = H.PL.KL.EDDA, EST = [.64, .72, 0]; // EST: EDDA steht neben dem Tisch
  const rot = (n, u) => ({ skin: mixc(require('../cast.js')[n].skin, '#e8432e', .5 * clamp(u)) });
  const KLASSE = [['mit5', -1.55, 1.98, .46, -80], ['mit3', 1.55, 1.98, .46, -100], ['mit9', 2.6, 2.5, .46, -110], ['mit2', -1.95, 1.75, 0, -50], ['mit8', -2.4, 1.1, 0, -20], ['mit7', -2.55, .05, 0, -30]];
  const klasse = (k, je = () => ({})) => KLASSE.forEach(([n, x, y, si, b], i) => { const q = je(n); if (q === null) return; A(k, n, [x, y, 0], b, { talk: false, phase: i * .7, emo: ['calm', 'neutral', 'doest', 'neutral', 'calm', 'smile'][i], look: [i % 2 ? .3 : -.3, .1], arms: si ? TI : i % 2 ? 'behind' : 'down', ...(si ? { legs: 'sit', seat: H.sitzhoehe(n, si) } : {}), ...(n === 'mit7' ? { sp: { stache: 'big', stacheC: '#7a4524' } } : {}), ...q }); }); // mit7 traegt seinen Kakaobart in jedem Bild
  const du = (k, o = {}) => H.sitz(k, 'du14', PDU, { arms: TI, ...o });
  const edda = (k, o = {}) => H.sitz(k, 'edda', PED, { arms: TI, grau: 1, ...o });
  const eddaSteht = (k, o = {}) => { const { welt = EST, blick = -158, ...q } = o; return A(k, 'edda', welt, blick, { arms: H.GEBEN, ...q }); };
  // Heft aufgeschlagen auf einer Tischplatte: Mitte (x, y, z), Seitenbreite b; vom = 1: lesbar fuer jemanden bei +y
  const heftFlach = (k, [x, y, z], o = {}) => { const { b = .42, seite = 'liste', um = 1, spitze, ...q } = o, m = b / 1260, s = um ? -1 : 1, p0 = k.p3(x, y, z), px = k.p3(x + s * 100 * m, y, z), py = k.p3(x, y - s * 100 * m, z); k.draw((c, t) => { c.save(); c.transform((px.x - p0.x) / 100, (px.y - p0.y) / 100, (py.x - p0.x) / 100, (py.y - p0.y) / 100, p0.x, p0.y); P.draw(c, 'e8_heft', { seite, grundlos: 1, ...q }, t); if (spitze) { c.translate(...spitze); c.rotate(-.9); shape(c, poly([[0, 0], [52, -20], [52, 20]]), '#f4d3a4', { lw: 9, sh: false }); shape(c, k => k.rect(52, -20, 300, 40), '#ffc93a', { lw: 10, shW: 12 }); shape(c, k => k.rect(352, -20, 40, 40), '#ff9ab0', { lw: 9, sh: false }); fl(c, poly([[0, 0], [16, -6], [16, 6]]), '#3b3560'); } c.restore(); }); };

  // 1 Eine dunkle Hand, flach hingehalten; DUs Hand zoegert
  H.bild(1, k => {
    const w = k.w('Edda'), v = { rechts: 'edda', links: 'du', grund: 'morgen', zoom: 1.4 };
    H.voll(k, 'e8_haendedruck', { ...v, nur: 'rechts', zu: .42, y: [[0, 548], [w, 534, 'lin']] });
    H.voll(k, 'e8_haendedruck', { ...v, nur: 'links', grundlos: 1, zu: .42, x: [[0, 380], [.3, 380], [.9, 960, 'out'], [1.25, 885, 'io'], [w + .1, 905, 'io']], y: [[0, 575], [.9, 555], [w, 562]] });
  }, { mood: 'neugierig', cam: [[0, 960, 540, 1.04], [2, 960, 540, 1, 'lin']] });
  // 2 EDDA am Tisch, wischt die Hand vorher noch einmal ab
  Z([1, 'Edda'], 'KL.c_fenster', k => {
    klasse(k, n => n === 'mit5' ? {} : null);
    du(k, { blick: -38, emo: [[0, 'neutral'], [.7, 'surprised']], look: [.7, -.25] });
    eddaSteht(k, { welt: [.36, 1.08, 0], dick: .5, blick: -112, arms: [[0, { [RE]: [-.05, .6, 'open', 0, 'front', undefined, .4], [LI]: RUHT }], [.28, { [RE]: [.08, .72, 'open', 0, 'front', undefined, .4], [LI]: RUHT }], [.72, H.GEBEN]], emo: [[0, 'neutral'], [.9, 'determined']], look: [-.6, k.t < .55 ? .8 : .1] });
  }, { scharf: [3, 4], cam: [1010, 555, 1.06] });
  // 3 DU ueberrumpelt und geschmeichelt
  Z([1, 'Trotz'], 'KLALT.e2k2', k => {
    klasse(k, n => n === 'mit5' || n === 'mit3' ? {} : null);
    eddaSteht(k, { look: [-.5, .1] });
    du(k, { noblink: true, blick: -62, kopf: [[0, 24], [.55, 6, 'io']], emo: [[0, 'surprised'], [.6, 'proud']], look: [k.t < .5 ? .6 : .15, 0] });
  }, { scharf: [2.1, 5] });
  // 4 DU nimmt die Hand noch nicht
  Z(2, 'KL.c_fenster', k => {
    klasse(k, n => n === 'mit5' ? {} : null);
    du(k, { blick: -36, emo: 'curious', tilt: [[0, 0], [k.d * .5, 5, 'io']], look: [.7, -.1], arms: [[0, TI], [.25, { [LI]: TI.R, [RE]: [-.08, .3, 'open', 0, 'front', undefined, .55] }]] });
    eddaSteht(k, { welt: [.36, 1.08, 0], dick: .5, blick: -112, emo: [[0, 'neutral'], [k.d * .55, 'smirk']], look: [-.6, .05] });
  }, { cam: [990, 520, 1.16], scharf: [3, 4], weg: [.8, .3, 'lin'] });
  // 5 EDDA: Wirst du sehen
  Z(3, 'KL.c_edda', k => {
    du(k, { blick: -50, emo: 'curious', look: [.8, 0] });
    eddaSteht(k, { blick: -140, kopf: 26, noblink: true, emo: [[0, 'neutral'], [k.w('sehen'), 'smirk']], look: [-.35, .05] });
  }, { scharf: [2.2, 5], cam: [[0, 960, 500, 1.06], [1.4, 960, 495, 1.1, 'lin']] });
  // 6 Haendedruck, gruener Punkt
  H.bild(4, k => H.druck(k, { links: 'du', rechts: 'edda', geber: 'rechts', talent: 'edda', grund: 'morgen', t: .06, los: 9 }) || k.draw((c, t) => { const u = clamp((t - .8) / .1); if (u > 0) { schein(c, 620, 620, 430, FARBE.edda, u); schein(c, 640, 600, 230, FARBE.edda, .8 * u); } }));
  // 7 DUs Augen werden gross, Pupillen springen
  Z([4, 'siehst'], 'KLALT.e2k2', k => {
    klasse(k, n => n === 'mit5' || n === 'mit3' ? {} : null); edda(k, { emo: 'neutral', look: [-.6, 0], blick: -110 });
    const s = [.28, .56, .84, 1.08].map(v => v * k.d / 1.3), P4 = [[0, 0], [-.95, -.45], [.95, -.1], [-.4, .85], [.9, .6]]; let i = 0; s.forEach((v, j) => { if (k.t >= v) i = j + 1; });
    s.slice(0, 3).forEach(v => k.sfx('tick', v, .3));
    du(k, { blick: -80, kopf: 0, noblink: true, emo: [[0, 'curious'], [.12, 'shocked']], look: P4[i], leucht: 'edda', arms: { [LI]: TI.R, [RE]: [-.02, .34, 'open', 0, 'front', undefined, .55] } });
  }, { scharf: [2.1, 5], cam: [[0, 960, 540, 1.06], [1.4, 960, 500, 1.18, 'lin']] });
  // 8 Alles: die Klasse als Suchbild
  H.bild([4, 'Alles'], k => { const e = Math.min(.7, k.d * .62); [0, 1, 2, 3].forEach(i => k.sfx('tick', .05 + e * (i + .6) / 4, .25)); H.voll(k, 'e8c_suchbild', { u: [[.05, 0], [e, 1, 'lin']] }); });
  // 9 EDDA schreibt es auf: graue Hand auf dem Heft
  Z(5, 'KL.c_edda', k => {
    klasse(k, n => n === 'mit3' || n === 'mit9' ? {} : null);
    du(k, { blick: -60, emo: 'shocked', look: [-.7, -.1], leucht: 'edda' });
    const w = k.w('alles'); heftFlach(k, [.4, .1, .716], { b: .4, u: .5 }); edda(k, { blick: -98, kopf: [[0, -10], [w, 18, 'io']], look: [k.t < w ? -.55 : .5, k.t < w ? 0 : .1], emo: [[0, 'neutral'], [w, 'deadpan']], arms: { [RE]: [.02, .2, 'relax', 0, 'front', undefined, .9], [LI]: TI.R } });
    
  }, { scharf: [2.4, 5] });
  const SPITZE = [-390 + Math.round((380 + T.rnd(9) * 90) / 22 * (.039 / .14)) * 22, 298]; // Ende der letzten Zeile bei u = .489 (e8_heft, liste)
  // 10 Das Heft, eng beschrieben
  Z([5, '=Sie'], 'KLALT.e2k4', k => { k.sfx('zip', .15, .15); heftFlach(k, [-.27, .06, .716], { seite: 'liste', b: .5, u: .489, spitze: [SPITZE[0] + 10 + 5 * Math.sin(k.t * 9), SPITZE[1] + 4 * Math.sin(k.t * 13)] }); }, { cam: [[0, 960, 520, 1.12], [1.6, 960, 520, 1.2, 'lin']] });
  // DU steht auf dem Stuhl (Sitzflaeche .46)
  const steht = (k, { blick = -75, ...o } = {}) => A(k, 'du14', [-.42, .66, .46], blick, { leucht: 'edda', schatten: 0, ...o });
  const heftDa = k => heftFlach(k, [.4, .1, .716], { b: .4, u: .489 }), SOCKE = (c, i) => { if (i.d > 0) { shape(c, T.rr(-28, -74, 54, 60, 8), '#ff8a5a', { lw: 9, shW: 10 }); line(c, [[-24, -50], [22, -50]], 8, '#ffffff'); } require('../cast.js').brandth.schuh(c, i); };
  const brandt = (k, o = {}) => { heftDa(k); return A(k, 'brandth', [1.32, .25, 0], 172, { talk: false, arms: 'hips', sp: { schuh: SOCKE }, ...o }); };
  // 11 DU holt Luft
  Z([5, 'Du'], 'KL.c_tot', k => {
    klasse(k); edda(k, { emo: [[0, 'neutral'], [.4, 'worried']], look: [-.8, -.4], kopf: -20 });
    const a = Math.min(.2, k.d * .2); A(k, 'du14', [[0, -.42, .66, .05], [a, -.42, .66, .05], [a + .38, -.42, .66, .46, 'back']], -75, { leucht: 'edda', schatten: 0, legs: 'stand', emo: [[0, 'curious'], [.45, 'joy']], arms: [[0, 'down'], [a + .1, { L: [.42, .55, 'open', 0, 'front'], R: [.42, .55, 'open', 0, 'front'] }]], squash: k.kf([[0, 0], [a + .1, 0], [k.d, -.04, 'io']]) });
    brandt(k, { emo: 'neutral', look: [-.4, 0] });
  }, { cam: [900, 560, 1.1] });
  // 12 Herr Brandt, zwei verschiedene Schuhe
  Z(6, 'KL.c_tot', k => {
    const w = k.w('zwei'); klasse(k); edda(k, { emo: 'worried', look: [.7, 0], kopf: 20 });
    steht(k, { blick: -28, emo: 'joy', arms: [[0, { [RE]: RUHT, [LI]: [.8, -.62, 'point', 0, 'front', undefined, .8] }], [w - .2, { [RE]: RUHT, [LI]: [.8, -.5, 'point', 0, 'front', undefined, .8] }]], look: [.7, .2] });
    brandt(k, { emo: [[0, 'neutral'], [w - .45, 'confused']], look: [k.t < w - .35 ? -.5 : -.2, k.t < w - .35 ? 0 : 1], pitch: [[0, 0], [w - .4, 0], [w - .05, .5, 'io']] });
  }, { mood: 'schleich', cam: [[0, 1010, 560, 1.14], [2, 1040, 565, 1.2, 'lin']], weg: .4 });
  // 13 Ein Turnschuh, ein Hausschuh
  H.bild([6, 'zwei'], k => { k.sfx('ding', .12, .2); H.voll(k, 'e8c_schuhe', { u: [[0, 0], [k.d * .7, 1, 'lin']], s: [[0, 1], [k.d, 1.06, 'lin']] }); });
  // 14 Zwei Maedchen laufen rot an
  Z([6, 'Und'], 'KL.c_tot', k => {
    const w = k.w('ihr'), g = k.w('abgeschrieben'); klasse(k, n => n === 'mit2' ? { emo: [[0, 'neutral'], [.35, 'shocked']], look: [.6, -.1], sp: rot(n, (k.t - .3) / .5) } : n === 'mit8' ? { emo: [[0, 'neutral'], [w, 'shocked']], look: [.6, -.1], sp: rot(n, (k.t - w) / .5) } : {});
    edda(k, { emo: 'worried', look: [-.8, -.2], kopf: -26, arms: { [RE]: TI.L, [LI]: [-.4, -.3, 'open', 0, 'front', undefined, .5] } }); k.sfx('gasp', g + .1, .3);
    steht(k, { blick: [[0, -186], [w - .15, -186], [w + .15, -178, 'io']], kopf: 14, emo: 'joy', look: [-.6, -.1], arms: [[0, { [LI]: RUHT, [RE]: [.1, .12, 'point', 0, 'front', undefined, .86] }], [w - .15, { [LI]: RUHT, [RE]: [.2, .26, 'point', 0, 'front', undefined, .9] }]] });
    brandt(k, { emo: 'confused', look: [0, 1], pitch: .5 });
  }, { cam: [[0, 790, 520, 1.16], [2, 770, 515, 1.2, 'lin']], weg: .5 });
  // 15 Ein Junge mit stolzem Schnurrbart
  Z([6, 'Und', 2], 'KL.c_tot', k => {
    const w = k.w('Bart'); klasse(k, n => n === 'mit7' ? { emo: [[0, 'proud'], [w + .1, 'surprised']], arms: 'hips', look: [-.4, .1] } : n === 'mit2' || n === 'mit8' ? { sp: rot(n, 1), emo: 'worried', look: [0, .7] } : {});
    edda(k, { emo: 'worried', look: [-.7, -.2], kopf: -20 });
    steht(k, { blick: -150, kopf: 24, emo: 'joy', look: [-.5, .5], arms: { [LI]: RUHT, [RE]: [.1, .52, 'point', 0, 'front', undefined, .8] } });
    brandt(k, { emo: 'annoyed', look: [-.4, .7], pitch: .3 });
  }, { cam: [[0, 549, 560, 1.75], [1.6, 519, 565, 1.85, 'lin']], weg: .5 });
  // 16 Kein Bart mehr
  H.bild([6, 'Kakao'], k => { const e = Math.max(.55, Math.min(.8, k.d * .55)); k.sfx('sip', .15, .35); H.voll(k, 'e8_bart', { u: [[.05, 0], [e, 1, 'lin']] }); });

  // ---------- Kantine ----------
  const KD = H.PL.KL.KDU, { tisch } = require('./_teil_c')(H, T);
  const loeffel = (k, r, seite, w) => k.draw(c => { const [x, y] = r[seite], m = r.ppm; c.save(); c.translate(x, y); c.rotate(w); line(c, [[0, .02 * m], [0, -.13 * m]], .03 * m); line(c, [[0, .02 * m], [0, -.13 * m]], .014 * m, '#dfe4ee'); shape(c, ell(0, -.15 * m, .024 * m, .036 * m), '#dfe4ee', { lw: Math.max(3, .008 * m), sh: false }); c.restore(); });
  // DU allein. voll: vorn mit Loeffel
  const duAllein = (k, o = {}) => { const r = H.sitz(k, 'du14', { ...KD, welt: [-2.2, .74, 0] }, // weit links, damit eine Luecke zur Gruppe bleibt
    { leucht: 'edda', leuchtAb: undefined, emo: 'neutral', look: [0, .7], pitch: .25, arms: { [RE]: [-.02, .3, 'relax', 0, 'front', undefined, .7], [LI]: [.2, .0, 'grip', 0, 'front', undefined, .85] }, ...o }); k.prop('e8_tablett', { welt: [-2.12, .3, .745], pudding: 1, brot: 1, schatten: 0 }); loeffel(k, r, 'links', .5 + .5 * Math.sin(k.t * 1.8)); return r; };
  // 17 DU allein am Tisch
  Z(7, 'KL.k_du', k => { tisch(k, { heft: 0, wach: 1 }); duAllein(k, { emo: [[0, 'neutral'], [k.w('allein'), 'sad']], look: k.t < k.w('allein') + .2 ? [.1, .7] : [.75, 0], kopf: [[0, 0], [k.w('allein'), 0], [k.w('allein') + .5, 18, 'io']], pitch: [[0, .3], [k.w('allein'), .3], [k.w('allein') + .5, .05, 'io']] }); }, { mood: 'pause', scharf: [2.6, 5] });
  // 18 Zwei Tische
  Z(8, 'KL.k_tot', k => { tisch(k, { wach: 1, unruhe: 1 }); duAllein(k, { blick: -70, emo: 'sad', look: [.7, .1] }); });
  // 19 Neun Leute eng um EDDA
  Z([8, 'Neben'], 'KL.k_edda', k => { k.sfx('munch', .5, .15); tisch(k, { wach: 1, pudding: k.kf([[.2, 0], [.75, 1, 'io']]), e: { look: [-.6, k.t < .5 ? .1 : .6], emo: [[0, 'neutral'], [.8, 'smile']] } }); }, { cam: [960, 560, 1.02] });
  // 20 Einer schlaeft an ihrer Schulter; EDDA sitzt kerzengerade
  Z([8, 'Einer'], 'KL.k_edda', k => { k.sfx('snore', .35, .3); const w = k.w('Schulter'); tisch(k, { pudding: 1, schlaf: k.kf([[.1, 0], [.6, 1, 'in']]), e: { noblink: true, kopf: -10, look: [k.t < w - .3 ? .2 : .85, k.t < w - .3 ? 0 : .15], emo: [[0, 'neutral'], [w, 'worried']], squash: -.02 } }); }, { cam: [[0, 1010, 540, 1.16], [2, 1020, 530, 1.2, 'lin']], weg: [.8, .3, 'lin'] });
  // 21 EDDA schaut in die Runde, zaehlt mit den Augen
  Z(9, 'KL.k_edda', k => { const n = Math.floor(clamp(k.t / k.d) * 5.99), L = [[-.9, .1], [-.5, .35], [-.1, .5], [.4, .4], [.85, .15], [0, .8]][n]; tisch(k, { pudding: 1, schlaf: 1, e: { look: L, kopf: k.kf([[0, -26], [k.d * .8, -4, 'lin']]), noblink: true, emo: [[0, 'neutral'], [k.d * .7, 'smile']] } }); }, { mood: 'ruhig', cam: [980, 550, 1.1], weg: [0, .8, 'lin'] });
  // 22 Die Seite von heute ist leer
  H.bild([9, 'Die'], k => { H.voll(k, 'e8_heft', { seite: 'leer', stift: 1, y: 556, s: [[0, .98], [k.d, 1.02, 'lin']] }); });
};
