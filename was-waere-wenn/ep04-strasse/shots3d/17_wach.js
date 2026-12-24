// Kapitel 17 "wach", Version 2. DU wacht zum ersten Mal auf. Ernst und still, kein Zusatzgag.
// Fahrten sn_dw1-11 (sets/fahrten/e4d_strasse.py). DU steht mitten auf der Fahrbahn bei M, geht rueckwaerts an die Laterne (-4.5, 3.35) und steht danach bei L hinter der weissen Linie (y 2.93).
// Gefuehrte Dinge: Schlafanzug ohne Gloeckchen (Fadenrest), barfuss, schwarze Fuesse (im Traum noch sauber), Laternen-Pulli, Schneckenlinie, alle Fenster dunkel (wird in "fenster" gebraucht).
const D = require('./_d_teile'), EMO = require('../../engine/rig').EMO;
EMO.wach_traum = { eyes: 'closed', brow: [2, 4], mouth: 'smile' };
EMO.wach_da = { eyes: 'half', lid: -1.02, brow: [5, 12], mouth: 'small' };          // wach, unsicher
EMO.wach_tief = { eyes: 'shine', brow: [6, 20], mouth: 'small' };              // begreift, feuchte Augen, kein Laecheln
EMO.wach_zu = { eyes: 'squint', brow: [-2, 10], mouth: 'flat' };          // Augen zugekniffen, wartet auf den Schmerz
module.exports = (S, T) => {
  D.init(T);
  const { rnd } = T, A = 'strasse_a', N = { amb: [.92, .94, 1] }, M = [-1.6, .5], L = [-4.5, 3.07, .14], cl = v => Math.max(0, Math.min(1, v)), weich = v => { v = cl(v); return v * v * (3 - 2 * v); };
  const NAH = [.03, .002, '#cfe0ff', .45], FUSS = { shoes: '#3d343f', sole: '#1d1830' };
  const du = (k, o) => k.actor('du14s', D.barfuss({ ruhig: true, emo: 'neutral', arms: 'down', licht: D.nacht.licht, ...o, sp: { ...FUSS, ...D.FADENREST, ...(o.sp || {}) } }));
  // Lider stufenlos: u 0 = zu, 1 = offen. Eigener Ausdruck, je Bild neu gesetzt (reine Funktion der Zeit).
  const lider = (k, u, o = {}) => { EMO.wach_lid = { eyes: 'half', brow: [1 + 4 * u, 4 + 8 * u], mouth: 'small', ...o, lid: 1.75 - 2.77 * u }; return 'wach_lid'; };
  // Traumbild: Kulisse hell und weich, warmes Licht bei w (Weltpunkt). an = Licht 0..1, traum = Traumschleier 0..1
  const traum = (k, w, an, tr = 1) => { const q = k.q3; if (!q || !q.bild) return; const p = k.p3(...w), c = k.ctx, R = 1150;
    c.save(); c.filter = 'blur(16px)'; c.globalAlpha = tr; c.drawImage(q.bild, -40, -22, 2000, 1125); c.filter = 'none'; c.globalCompositeOperation = 'screen'; c.globalAlpha = 1; c.fillStyle = `rgba(150,184,255,${.52 * tr})`; c.fillRect(-50, -50, 2020, 1180);
c.globalCompositeOperation = 'source-over'; const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, R); g.addColorStop(0, `rgba(255,246,214,${an})`); g.addColorStop(.09, `rgba(255,228,160,${.95 * an})`); g.addColorStop(.28, `rgba(255,205,122,${.62 * an})`); g.addColorStop(.6, `rgba(255,190,120,${.22 * an})`); g.addColorStop(1, 'rgba(255,190,120,0)'); c.fillStyle = g; c.fillRect(-50, -50, 2020, 1180); c.restore(); };
  const schleier = (k, a) => k.screen(c => { for (let i = 0; i < 7; i++) { const x = (rnd(i) * 2300 + k.T * (14 + 10 * rnd(i + 5))) % 2500 - 300, y = 760 + rnd(i + 20) * 330, r = 330 + rnd(i + 40) * 260, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(226,238,255,${.34 * a})`); g.addColorStop(1, 'rgba(226,238,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
  const LICHT = [-.6, -9.4, 2.5], TRAUM = { amb: [.95, .97, 1] };

  // 1 Traum: von hinten auf das warme Licht zu
  S(1, A, { fahrt: 'strasse_sn_dw1', ...TRAUM }, k => { k.trans('fade', .7); k.mood('ruhig'); k.weg([0, .55, 'lin']);
    traum(k, LICHT, .92 + .05 * Math.sin(k.t * 1.3));
    k.actor('du14s', D.schlafgang(k, { figur: 'du14s', welt: [[0, -.2, 1.0], [k.d + .1, -.2, -.6, 'lin']], blick: -90, sp: { ...D.BARSAUBER, ...D.FADENREST }, licht: [0, .03, '#ffe0a8', .7], schatten: .4 })); schleier(k, 1); });
  // 2 Das Gesicht im warmen Schein, Augen zu, zufrieden
  S([1, 'Du', 2], A, { fahrt: 'strasse_sn_dw2', ...TRAUM }, k => { k.weg([0, .5, 'lin']);
    traum(k, [-1.6, 6, 3], 0);
    k.actor('du14s', D.schlafgang(k, { figur: 'du14s', emo: 'wach_traum', welt: [[0, -1.72, 1.1], [k.d + .1, -1.55, .35, 'lin']], blick: -80, sp: { ...D.BARSAUBER, ...D.FADENREST }, licht: [-.03, .03, '#ffd592', .75], schatten: 0 }));
    k.screen(c => { const g = c.createRadialGradient(420, 1000, 0, 420, 1000, 1500); g.addColorStop(0, 'rgba(255,205,125,.42)'); g.addColorStop(1, 'rgba(255,205,125,0)'); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); }); schleier(k, .8); });
  // 3 "Nur ist es heute nicht da": das Licht geht aus, der Traum wird dunkelblau, DU bleibt stehen
  S([1, 'Nur'], A, { fahrt: 'strasse_sn_dw1', ...N }, k => { const a = k.w('heute'), b = k.we('da'), an = 1 - weich((k.t - a) / (b - a)), tr = 1 - .9 * weich((k.t - a - .1) / (b - a + .5)); k.weg([.6, 1, 'aus']);
    traum(k, LICHT, .92 * an, tr);
    k.actor('du14s', D.barfuss({ ruhig: true, emo: 'sleep', noblink: true, welt: [[0, -.2, -.3], [b - .2, -.2, -1.15, 'out']], blick: -90, legs: [[0, 'walk'], [b - .2, 'stand']], arms: 'down', tilt: 3, sp: { ...D.BARSAUBER, ...D.FADENREST }, licht: an > .4 ? [0, .03, '#ffe0a8', .7 * an] : D.nacht.licht })); schleier(k, tr); });
  // 4 Ganz nah: die Lider gehen langsam auf
  S(2, A, { fahrt: 'strasse_sn_dw2', ...N }, k => { const a = k.w('nicht'); k.trans('fade', .5); k.mood('keine'); k.weg([.55, 1, 'lin']); k.schaerfe(1.1, 12);
    const u = k.kf([[a, 0], [a + .5, .34, 'io'], [a + .75, .24, 'io'], [a + 1.5, 1, 'io']]);
    du(k, { welt: [-1.47, -.45, .02], blick: -88, licht: NAH, emo: lider(k, u), noblink: true, noidle: true, look: [[0, 0, .25], [a + 1.4, 0, .1]], pitch: [[0, .25], [a + 1.4, 0, 'io']], tilt: [[0, 4], [a + 1.5, 0, 'io']], schatten: 0 }); k.sfx('wind', 0, .22); });
  // 5 "Das ist nicht dein Zimmer.": nur die Augen, dann der Kopf
  S(3, A, { fahrt: 'strasse_sn_dw2', ...N }, k => { k.weg([.5, .2, 'lin']); k.schaerfe(2.2, 7);
    du(k, { welt: [-1.6, .15], blick: -88, noblink: true, look: [[0, 0, 0], [.25, -.8, 0], [.8, -.8, 0], [1.05, .8, -.1]], kopf: [[.3, 0], [.85, -22, 'io'], [1.35, 14, 'io']], emo: 'wach_da' }); });
  // 6 "Das ist die Strasse.": die Kamera zieht weit weg, DU wird klein
  S([3, 'Das', 2], A, { fahrt: 'strasse_sn_dw3', ...N }, k => { k.weg([[0, 0], [.35, .02], [k.d, 1, 'io']]);
    du(k, { welt: M, blick: -70, emo: 'worried', noblink: true, kopf: [[.6, 0], [1.5, -48, 'io'], [2.5, -48], [3.4, 40, 'io']] }); });
  // 7 "zwoelf nach drei": tief, die leere Strasse, 3:12 blass am Himmel
  S([3, 'und'], A, { fahrt: 'strasse_sn_dw4', ...N }, k => { const z = k.w('zwölf'); k.weg([0, .5, 'lin']);
    du(k, { welt: [-2.6, .35], blick: 12, kopf: [[0, -20], [1.6, 24, 'io']] });
    k.screen(c => { const a = weich((k.t - z) / .7); c.globalAlpha = .82 * a; c.font = '130px Lilita'; c.textAlign = 'center'; c.fillStyle = '#dbe6ff'; c.fillText('3:12', 905, 225); }); });
  // 8 "Hallo?" klein in der Totale, keine Antwort
  S(4, A, { fahrt: 'strasse_sn_dw10', ...N }, k => { k.weg(.5);
    du(k, { welt: M, blick: 62, emo: 'worried', noblink: true, kopf: [[0, 0], [.85, 0], [1.35, -34, 'io']], look: [0, -.2] }); });
  // 9 Ein Schritt zurueck, und der Kopf landet am Pulli
  S(5, A, { fahrt: 'strasse_sn_dw5', ...N }, k => { const s = k.w('Schritt') - .1, b = k.w('knallst') + .12; k.weg([0, 1, 'lin']); k.schaerfe(4.5, 4);
    du(k, { welt: [[s, -4.5, 2.25, 0], [b - .02, ...L, 'in']], blick: -90, legs: [[0, 'stand'], [s, 'walk'], [b, 'stand']], emo: [[0, 'wach_da'], [b, 'wach_zu']], noblink: true, lean: [[b - .3, 0], [b, -6, 'in'], [b + .22, 1, 'out'], [b + .7, -2, 'io']], pitch: [[b - .02, 0], [b + .08, -.35], [b + .5, 0, 'io']], arms: [[0, 'down'], [b, { L: [.42, .7, 'open'], R: [.42, .7, 'open'] }]] });
    k.sfx('thud', b, .32); });
  // 10 "tut ueberhaupt nicht weh": die Augen gehen wieder auf, verwundert
  S([5, 'Laterne'], A, { fahrt: 'strasse_sn_dw9', ...N }, k => { const n = k.w('überhaupt'); k.weg([.1, .4, 'lin']); k.schaerfe(2, 7);
    du(k, { welt: L, blick: -92, licht: NAH, emo: [[0, 'wach_zu'], [n, 'wach_da']], noblink: true, look: [[0, 0, 0], [n + .7, 0, 0], [n + .85, .7, -.1]], kopf: [[n + .9, 0], [n + 1.6, 16, 'io']], tilt: [[n + .8, 0], [n + 1.6, 5, 'io']] }); });
  // 11 "Pulli": die Hand drueckt in den Schaumstoff
  S(7, A, { fahrt: 'strasse_sn_dw6', ...N }, k => { const p = k.w('Pulli') - .25, v = k.kf([[0, .7], [p, .86, 'io'], [p + .35, 1, 'io'], [p + 1.1, .9, 'io']]); k.weg([0, .7, 'lin']); k.schaerfe(2.4, 6);
    du(k, { welt: [-3.98, 3.12, .14], zu: [-4.5, 3.35], emo: 'wach_da', look: [[0, .3, .3], [p + .5, .3, .3], [p + .75, .2, -.5]], arms: { L: [.2, .95, 'relax'], R: [.08, .02, 'palm', 0, 'front', undefined, v] }, noblink: k.t > p }); k.sfx('squeak', p + .1, .12); });
  // 12 "Du guckst runter."
  S(8, A, { fahrt: 'strasse_sn_dw5', ...N }, k => { const r = k.w('runter'); k.mood('traurig'); k.weg([.3, .7, 'lin']); k.schaerfe(4.5, 4);
    du(k, { welt: L, blick: -90, emo: 'wach_da', look: [[0, 0, 0], [r - .15, 0, 0], [r + .05, 0, 1]], pitch: [[r - .1, 0], [r + .5, 1, 'io']], tilt: [[r - .1, 0], [r + .5, 7, 'io']], noblink: true }); });
  // 13 Die weisse Linie, wie DU sie sieht
  S([8, 'Da'], A, { fahrt: 'strasse_sn_dw7', ...N }, k => { k.weg([0, 1, 'lin']); });
  // 14 Daneben: die Fuesse. "Schwarz." bleibt stehen.
  S([8, 'daneben'], A, { fahrt: 'strasse_sn_dw8', ...N }, k => { k.weg([0, 1, 'lin']); du(k, { welt: [-4.52, 3.15, .14], blick: -122, licht: undefined }); });
  // 15 Begreifen, lange
  S(9, A, { fahrt: 'strasse_sn_dw11', ...N }, k => { const e = k.w('Teppich'); k.weg([0, 1, 'lin']); k.schaerfe(2, 8);
    du(k, { welt: L, blick: -98, licht: NAH, noblink: true, look: [[0, 0, 1], [1.5, 0, 1], [1.9, 0, .1]], pitch: [[0, 1], [1.4, 1], [2.3, 0, 'io']], emo: [[0, 'wach_da'], [e + .3, 'wach_tief']] }); });
};
