// Folge 4, Kapitel "fenster". Ruhig, keine Gags. Erinnerungen (1-7) · niemand am Fenster (8-14) · der Weg mit geschlossenen Augen (15-23) · der Fund (24-28).
// Weg: Laterne der Familie -> Bordstein -> Fahrbahn -> Laterne drueben (Strasse) -> links rum, vier Schritte, Gartentor (petersen b, Nacht) -> Stuhl.
// Von "machst du die Augen wieder zu" bis "machst die Augen auf" sind DUs Augen in jedem Bild ZU (geh), die Arme haengen locker.
module.exports = (S, T) => {
  const { P, line, shape, poly, rr } = T, H = require('./_h')(S, T), D = require('./_d_teile').init(T), PT = require('./_petersen').init(T), { A, HALTEN } = H;
  const N = { amb: [.86, .9, 1] }, ER = '#cfc4ee', HAENGT = { L: [.2, .94, 'relax'], R: [.2, .94, 'relax'] };
  // Fadenrest am Kragen: hier hing das Gloeckchen
  const faden = o => { const m = o.mid; return { ...o, mid: (c, i) => { if (m) m(c, i); const a = i.dreh * Math.PI / 180, s = Math.sin(a), z = Math.cos(a); if (z < .1) return; c.save(); c.translate(i.neck[0] + s * i.B.tw * .42, i.neck[1] + 40); for (const p of [[[0, 0], [-5, 12], [-2, 24]], [[1, 0], [8, 9], [13, 20]]]) { line(c, p, 7); line(c, p, 3, '#ff5d73'); } c.restore(); } }; };
  const du = (k, welt, o) => k.actor('du14s', faden({ welt, ruhig: true, emo: 'neutral', noblink: true, arms: HAENGT, licht: L_, ...o }));   // wach
  const geh = (k, welt, blick, o = {}) => k.actor('du14s', D.schlafgang(k, faden({ figur: 'du14s', bar: false, welt, blick, licht: L_, ...o })));                     // Augen zu
  const DA = [1.5, -2.62], L_ = [.016, .02, '#cfe0ff', .5], LAT = [-4.35, 2.95], DR = [-3.0, -9]; // Standort an der Laterne; Blick hinueber zu Petersen
  const erinnern = k => k.screen(c => { const g = c.createRadialGradient(960, 540, 620, 960, 540, 1180); g.addColorStop(0, 'rgba(226,232,255,0)'); g.addColorStop(1, 'rgba(226,232,255,.8)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  const M = (at, off, set, id, fn, tint = ER) => S(at, set, { fahrt: id, off, tint }, k => { k.trans('dissolve', .45); fn(k); erinnern(k); });                       // Erinnerung: weich ueberblendet, heller Rand
  const tapp = (k, ts, v = .28) => ts.forEach(t => k.sfx('tap', t, v));
  P.reg('halme18', c => { for (let i = 0; i < 6; i++) line(c, [[i * 13 - 32, 4], [i * 17 - 46 + (i % 2) * 14, -12 - (i % 3) * 7]], 5, i % 2 ? '#5db04a' : '#3f8f3a'); });
  P.reg('kanne18', c => { line(c, [[24, -26], [92, -62]], 13); line(c, [[24, -26], [92, -62]], 5, '#cfd6e4'); shape(c, poly([[-34, 4], [34, 4], [16, -46], [-16, -46]]), '#e2453a', { lw: 7, shW: 12 }); });
  P.reg('plan18', (c, o) => { P.draw(c, 'plan', {}); if (!o.a) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = o.a; c.fillStyle = '#ffd93a'; const [y, h] = o.was === 'do' ? [25, 28] : [140, 32]; c.beginPath(); rr(-106, y - h / 2, 212, h, 8)(c); c.fill(); c.restore(); });
  const plan = (k, was, a) => k.prop('plan18', { welt: [-1.0, 3.55], hoch: 1.25, s: 1.1, was, a });
  // Gartentor (haengt rechts): w = 180 zu, 100 offen = genau ueber dem Fluegel der Kulisse
  const tor = (k, w) => { const c = k.ctx, a = w * Math.PI / 180, q = (x, y, z) => { const p = k.p3(.64 + x * Math.cos(a) - y * Math.sin(a), -4.8 + x * Math.sin(a) + y * Math.cos(a), z); return [p.x, p.y]; }, f = (l, s) => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = s; c.fill(); c.strokeStyle = 'rgba(14,20,60,.5)'; c.lineWidth = 2; c.stroke(); };
    for (let i = 0; i < 6; i++) { const x = .12 + i * .2, h = .83 + .1 * Math.sin(i / 5 * 3.14); f([q(x - .05, 0, .08), q(x + .05, 0, .08), q(x + .05, 0, h), q(x - .05, 0, h)], '#2c4a86'); } for (const z of [.25, .65]) f([q(0, .03, z), q(1.25, .03, z), q(1.25, .03, z + .07), q(0, .03, z + .07)], '#27417a'); };

  // ================= Erinnerungen =================
  // 1 DUs Gesicht im Halbprofil an der Laterne, Blick geht nach innen
  S(1, 'strasse_a', { fahrt: 'strasse_sn_df5', ...N }, k => { k.mood('keine'); k.weg([0, .3, 'lin']); k.schaerfe(3, 5); du(k, LAT, { zu: DR, emo: 'worried', look: [0, .7], pitch: .4 }); });
  // 2 Gras im Bett
  M([1, 'Gras'], -.25, 'kinderzimmer_a', 'kinderzimmer_sz2', k => { k.weg([.2, .6, 'lin']); [[-1.75, 1.2, -20], [-2.05, 1.35, 8], [-.75, 1.2, 14], [-1.5, 1.05, 4], [-.9, 1.05, -30], [-1.9, 1.05, 30], [-.6, 1.35, 5]].forEach(([x, y, r]) => k.prop('halme18', { welt: [x, y, .6], rot: r, schatten: 0 })); A(k, 'du4s', [-1.2, 1.2, .56], -58, { legs: 'sitfloor', arms: 'lap', emo: 'confused', look: [-.5, .6] }); });
  // 3 Spur im Schnee
  M([1, 'Spur'], -.35, 'hauswinter_b', 'hauswinter_sw2', k => { k.weg([.2, .6, 'lin']); for (let i = 0; i < 14; i++) { const u = i / 13; k.prop('spur', { welt: [-1.7 + 2.7 * u + (i % 2 ? .06 : -.06), 1.2 - 1.9 * u + (i % 2 ? .06 : -.06)], schatten: 0, s: 1.35, f: '#4f5fb4' }); } });
  // 4 Sonnenbrillen und Zeitungen
  M([1, 'dreizehn'], -.3, 'bushalt_b', 'bushalt_sh2', k => { k.weg([.2, .7, 'lin']); ['s_papa', 's_kalle', 's_mama', 's_timo'].forEach((n, i) => { const x = 1.1 + i * .84; A(k, n, [x, 1.85], -90 + (i - 1.5) * 4, { emo: 'deadpan', noblink: true, arms: { L: [.02, .22, 'grip', 0, 'front', undefined, .8], R: [.02, .22, 'grip', 0, 'front', undefined, .8] } }); k.prop('zeitung', { welt: [x - .06, 1.49], hoch: .95, kopf: i === 1 ? 1 : 0, schatten: 0 }); }); });
  // 5 DU hebt den Blick
  S([1, 'Bushaltestelle'], 'strasse_a', { fahrt: 'strasse_sn_df5', off: .72, ...N }, k => { k.trans('dissolve', .4); k.weg([.4, .6, 'lin']); k.schaerfe(3, 5); du(k, LAT, { zu: DR, emo: 'worried', look: [[0, .1, .6], [.35, .1, .6], [.5, .1, 0]] }); });
  // 6 Der Plan am Zaun; bei "zehn Uhr abends bis sechs" wird die Zeile unten hell
  M([1, 'Plan'], -.3, 'strasse_a', 'strasse_sdz0', k => { const z = k.w('zehn'); k.weg([.4, 1, 'lin']); plan(k, 'zeit', k.kf([[z - .1, 0], [z + .35, 1]])); });
  // 7 "Das war nie ein Putzplan." nah
  S(2, 'strasse_a', { fahrt: 'strasse_sn_dw9', off: -.12, ...N }, k => { k.trans('dissolve', .3); k.weg([.2, .8, 'lin']); k.schaerfe(3, 5); du(k, [-4.4, 3.1], { zu: [-3.4, -4], look: [[0, 0, .4], [.5, 0, .4], [.65, 0, 0]] }); });

  // ================= Niemand am Fenster =================
  // 8 Jede Nacht einer am Fenster: warmes Licht, mueder Umriss, die Hand stuetzt den Kopf. Nach "aufgepasst" geht es aus
  const wache = (k, a) => { const p = k.p3(-1.05, 7.4, 3.52), c = k.ctx, s = p.ppm / 400, f = '#54406a', n = k.kf([[0, 0], [1.2, 0], [2.3, 1, 'io'], [2.5, .1, 'out']]); c.save(); c.globalAlpha = a; c.beginPath(); [[-1.7, 3.55], [-.5, 3.55], [-.5, 4.9], [-1.7, 4.9]].map(([x, z]) => k.p3(x, 7.4, z)).forEach((r, i) => i ? c.lineTo(r.x, r.y) : c.moveTo(r.x, r.y)); c.clip(); c.fillStyle = '#ffc46e'; c.fillRect(0, 0, 1920, 1080); H.schein(k, -1.1, 7.4, 4.4, .8, .35, '255,220,140'); c.translate(p.x, p.y); c.scale(s, s); c.fillStyle = c.strokeStyle = f; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(-190, 40); c.quadraticCurveTo(-180, -140, -60, -160); c.lineTo(70, -160); c.quadraticCurveTo(170, -140, 190, 40); c.fill(); c.lineWidth = 46; c.beginPath(); c.moveTo(176, 0); c.lineTo(112, -200); c.stroke(); c.translate(0, -150); c.rotate(.1 + n * .15); c.beginPath(); c.ellipse(0, -112 + n * 12, 104, 112, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -238 + n * 12, 36, 0, 7); c.fill(); c.restore();
    c.save(); c.globalAlpha = a; for (const [x0, z0, x1, z1] of [[-1.125, 3.5, -1.075, 4.95], [-1.75, 4.297, -.45, 4.347]]) { c.beginPath(); [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => k.p3(x, 7.4, z)).forEach((r, i) => i ? c.lineTo(r.x, r.y) : c.moveTo(r.x, r.y)); c.closePath(); c.fillStyle = '#fff0dc'; c.fill(); } c.restore(); H.schein(k, -1.1, 7.35, 4.2, 1.9, .3 * a); };
  S(3, 'strasse_a', { fahrt: 'strasse_sn_df6', off: -.1, ...N }, k => { k.mood('ruhig'); const e = k.we('aufgepasst') + .3, a = k.kf([[0, 1], [e, 1], [e + .5, 0, 'io']]); k.trans('dissolve', .5); k.weg([0, 1, 'lin']); if (a > .01) wache(k, a); k.sfx('click', e, .25); });
  // 9 DU schaut an den Haeusern hoch
  S([3, 'Du'], 'strasse_a', { fahrt: 'strasse_sn_dw9', off: .1, ...N }, k => { k.weg([0, .5, 'lin']); k.schaerfe(3, 5); du(k, LAT, { zu: [-3.4, -4], emo: 'worried', look: [[0, .1, 0], [.3, .1, 0], [.45, .3, -.9]], pitch: [[0, 0], [.4, 0], [1.1, -.9, 'io']], kopf: [[0, 0], [1.0, 0], [2.0, 28, 'io']] }); });
  // 10 Alles dunkel
  S([3, 'Heute'], 'strasse_a', { fahrt: 'strasse_sn_df7', off: -.3, ...N }, k => { k.weg([0, 1, 'sanft']); k.sfx('wind', 0, .3); });
  // 11 "Heute ist Donnerstag."
  S(4, 'strasse_a', { fahrt: 'strasse_sn_df5', off: -.12, ...N }, k => { k.weg(.3); k.schaerfe(3, 5); du(k, LAT, { zu: DR, look: [[0, -.3, .3], [.8, -.3, .3], [.95, .1, 0]], emo: [[0, 'neutral'], [1.0, 'worried']] }); });
  // 12 "Donnerstag Petersen." die Zeile auf dem Plan
  M(5, -.25, 'strasse_a', 'strasse_sdz0', k => { k.weg(1); k.cam([960, 540, 1.15]); plan(k, 'do', k.kf([[.3, 0], [.65, 1]])); }, '#a9a4dc');
  // 13 "Drueben" Hinter DU: die Strasse, gegenueber das dunkle Haus
  S(6, 'strasse_a', { fahrt: 'strasse_sn_df1', off: -.45, ...N }, k => { k.trans('dissolve', .4); k.mood('traurig'); k.weg([0, .7, 'lin']); du(k, [-3.95, 1.7], { zu: [-1.2, -9], kopf: [[0, -45], [.3, -45], [1.2, 0, 'io']] }); });
  // 14 "Die brennt sonst immer." Die Lampe ueber seiner Tuer, aus
  S([6, 'Die'], 'petersen_b', { fahrt: 'petersen_nv1', off: -.15, ...N }, k => { k.weg([0, 1, 'lin']); k.cam([1000, 349, 1.55]); du(k, [-1.3, -7.0], { zu: [.05, -.5], pitch: -.2, weich: 2 }); });

  // ================= Der Weg mit geschlossenen Augen =================
  // 15 "Du siehst fast nichts." Gesicht, Augen weit im Dunkeln
  S(7, 'strasse_a', { fahrt: 'strasse_sn_dw6', off: -.15, amb: [1, 1, 1], tint: '#d6dcf8' }, k => { k.mood('pause'); k.weg([.1, .5, 'lin']); k.schaerfe(3, 5); du(k, [-4.2, 2.8], { zu: DR, emo: 'worried', look: [[0, -.6, 0], [.7, -.6, 0], [.85, .6, .1]] }); });
  // 16 "Aber deine Fuesse" neben der weissen Linie
  S([7, 'Aber'], 'strasse_a', { fahrt: 'strasse_sn_df2', off: -.12, ...N }, k => { k.weg(.5); du(k, [-4.9, 3.12, .14], { blick: -90 }); });
  // 17 "machst du die Augen wieder zu": nah, das Gesicht wird ruhig
  S([7, 'Also'], 'strasse_a', { fahrt: 'strasse_sn_df5', off: -.12, ...N }, k => { const z = k.w('wieder'); k.weg([.4, 1, 'lin']); k.schaerfe(3, 5); du(k, LAT, { zu: DR, emo: [[0, 'worried'], [z - .55, 'neutral'], [z + .05, 'sleep']], tilt: [[0, 0], [z + .4, 0], [z + 1.4, 4, 'io']] }); });
  // 18 "Bordstein." Der Fuss findet die Kante von selbst
  S(8, 'strasse_a', { fahrt: 'strasse_sn_df2', off: -.5, ...N }, k => { k.weg(.5); geh(k, [[0, -4.9, 3.28, .14], [.75, -4.9, 2.95, .14, 'lin'], [.95, -4.9, 2.8, 0, 'io'], [1.75, -4.9, 2.4, 0, 'lin']], -90); tapp(k, [.3, .95, 1.4]); });
  // 19 "Elf Schritte." Gleitet neben DU ueber die Fahrbahn, am Ende kommt die Laterne ins Bild
  S([8, 'Elf'], 'strasse_a', { fahrt: 'strasse_sn_df3', off: -.35, ...N }, k => { k.weg([.1, .93, 'lin']); geh(k, [[0, 3.1, 1.35], [k.d + .1, 3.1, -1.75, 'lin']], -90); tapp(k, [.15, .5, .85, 1.2, 1.55, 1.9]); });
  // 20 "Laterne, weich." Die Hand streicht ueber den Pulli
  S([8, 'Laterne'], 'strasse_a', { fahrt: 'strasse_sn_df4', off: .25, ...N }, k => { const w = k.w('weich'); k.weg([0, .8, 'lin']); k.schaerfe(3, 5); geh(k, [[0, 3.6, -2.45], [w + .1, 3.42, -2.45, 'io'], [k.d, 3.15, -2.45, 'io']], 180, { arms: { R: [.18, .95, 'relax'], L: [.1, .12, 'palm', 0, 'front', undefined, -.8] } }); k.sfx('swish', w - .1, .2); });
  // 21 "Links rum. Vier Schritte." Gehweg vor dem blauen Zaun
  S([8, 'Links'], 'petersen_b', { fahrt: 'petersen_nv5', off: -.12, ...N }, k => { const v = k.w('Vier') - .1; k.weg([.45, 1, 'lin']); geh(k, [[0, -.75, -6.05], [.75, -.02, -6.0, 'lin'], [v, 0, -6.0], [v + 1.5, 0, -5.15, 'lin']], [[.35, 5], [v + .1, 90, 'io']]); tor(k, 180); tapp(k, [v + .2, v + .57, v + .94, v + 1.31]); });
  // 22 "Das Gartentor. Es quietscht nicht." Geht lautlos auf
  S([8, 'Das'], 'petersen_b', { fahrt: 'petersen_nqf1', off: -.12, ...N }, k => { const g = k.w('Gartentor') + .1; k.weg([0, .8, 'lin']); tor(k, k.kf([[g, 180], [g + 1.4, 100, 'io']])); geh(k, [[0, -.05, -5.2], [g + .5, -.05, -5.15], [k.d + .3, 0, -4.2, 'lin']], 88, { arms: [[0, HAENGT], [g - .3, { L: [.2, .94, 'relax'], R: [.1, .5, 'palm', 0, 'front', undefined, .8] }], [g + 1.3, HAENGT]] }); });
  // 23 "Irgendwer hat es all die Jahre geoelt." Kalle mit dem Kaennchen
  M([8, 'Irgendwer'], -.2, 'petersen_b', 'petersen_tv1', k => { k.weg([.5, 1, 'lin']); k.cam([[0, 1000, 600, 1.1], [k.d, 1000, 610, 1.15]]); A(k, 'kalle', [1.15, -5.5], 165, { legs: 'crouch', emo: 'tired', look: [.2, .3], arms: { L: [.2, .9, 'relax'], R: [.05, .35, 'grip', 0, 'front', undefined, 1] } }); k.prop('kanne18', { welt: [.5, -5.75], hoch: .62, s: 1.5, schatten: 0 }); k.sfx('drip', .9, .25); });

  // ================= Der Fund =================
  // 24 "stoesst dein Fuss an etwas aus Holz"
  S(9, 'petersen_b', { fahrt: 'petersen_nqf2', off: -.15, ...N }, k => { const s = k.w('stößt') + .15; k.trans('dissolve', .3); k.mood('keine'); k.weg(.2); geh(k, [[0, 2.45, -2.2], [s, 1.83, -1.88, 'lin']], 150, { legs: [[0, 'walk'], [s, 'stand']] }); k.sfx('tock', s, .8); });
  // 25 "Du machst die Augen auf."
  S([9, 'Du'], 'petersen_b', { fahrt: 'petersen_nqf3', off: -.2, ...N }, k => { const a = k.w('Augen') + .15; k.weg([.1, .6, 'lin']); k.schaerfe(3, 4); du(k, DA, { blick: 118, emo: [[0, 'sleep'], [a, 'neutral']], look: [[0, 0, 0], [a + .4, 0, 0], [a + .55, .1, .8]] }); });
  // 26 Der Stuhl, umgekippt
  S(10, 'petersen_b', { fahrt: 'petersen_nqf2', off: -.12, ...N }, k => { k.weg([.2, 1, 'lin']); });
  // 27 Die zerbrochene Birne
  S([10, 'Daneben'], 'petersen_b', { fahrt: 'petersen_nqf5', off: -.12, ...N }, k => { k.weg(.5); k.cam([[0, 960, 540, 1], [k.d, 960, 540, 1.06]]); PT.birne(k, { welt: [.5, -2.6], hoch: .02, kaputt: 1, gross: .55, licht: undefined }); });
  // 28 "Und daneben" DU sieht ihn
  S(11, 'petersen_b', { fahrt: 'petersen_nqf3', off: -.2, ...N }, k => { k.weg([.6, .8, 'lin']); k.schaerfe(3, 4); du(k, DA, { blick: 118, kopf: [[0, 0], [.15, 0], [.8, 42, 'io']], emo: [[0, 'neutral'], [.65, 'worried']], look: [[0, .1, .8], [.25, -.2, .6]] }); });
  // 29 Herr Petersen, Lage wie in 19 (D.KAKAO). Die Kamera kriecht nur, keine Musik
  S([11, 'liegt'], 'petersen_b', { fahrt: 'petersen_nqf4', off: .05, ...N }, k => { k.weg([0, .6, 'lin']); D.liegend(k, { ...D.KAKAO.petersen, kopfzu: [1.6, -3.2], emo: 'tired' }); });
};
