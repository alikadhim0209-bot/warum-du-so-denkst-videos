// Kapitel 18 "fenster", Version 2. Ruhig, keine Gags. Erinnerungen (1-6) · niemand am Fenster (7-13) · der Weg mit geschlossenen Augen (14-20) · der Fund (21-25).
// Weg: Laterne der Familie -> Bordstein -> Fahrbahn -> Laterne drueben (Strasse der Leitung, sn_d*) -> links rum, vier Schritte, Gartentor (e4d_vorgarten b, blaues Haus) -> Stuhl.
// Von "machst du die Augen wieder zu" bis "machst die Augen auf" sind DUs Augen in jedem Bild ZU, die Arme haengen locker.
module.exports = (S, T) => {
  const { P, shape, line, rr, ell, smooth, poly, col, INK } = T, H = require('./_h')(S, T), D = require('./_d_teile').init(T);
  const N = D.nacht.nacht, HAENGT = { L: [.2, .94, 'relax'], R: [.2, .94, 'relax'] };
  // Fadenrest am Kragen: hier hing das Gloeckchen
  const faden = o => { const m = o.mid; return { ...o, mid: (c, i) => { if (m) m(c, i); const s = Math.sin(i.dreh * Math.PI / 180), z = Math.cos(i.dreh * Math.PI / 180); if (z < .1) return; c.save(); c.translate(i.neck[0] + s * i.B.tw * .42, i.neck[1] + 40); for (const p of [[[0, 0], [-5, 12], [-2, 24]], [[1, 0], [8, 9], [13, 20]]]) { line(c, p, 7); line(c, p, 3, '#ff5d73'); } c.restore(); } }; };
  const du = (k, o) => k.actor('du14s', D.barfuss(faden({ ruhig: true, emo: 'neutral', arms: HAENGT, licht: D.nacht.licht, ...o })));          // wach
  const geh = (k, o) => k.actor('du14s', D.schlafgang(k, faden({ figur: 'du14s', licht: D.nacht.licht, arms: HAENGT, ...o })));                    // Augen zu
  const LAT = [-4.42, 3.02], ZU = [-1.0, -9]; // Standort an der Laterne, Blick hinueber zu Petersen
  const M = (at, off, set, id, fn) => S(at, set, { fahrt: id, off }, k => { k.trans('dissolve', .5); fn(k); erinnern(k); }); // Erinnerung: weich, heller Rand
  const erinnern = k => k.screen(c => { const g = c.createRadialGradient(960, 540, 560, 960, 540, 1180); g.addColorStop(0, 'rgba(226,236,255,0)'); g.addColorStop(1, 'rgba(226,236,255,.92)'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); });
  const schritt = (k, ts, v = .1) => ts.forEach(t => k.sfx('thud', t, v));
  P.reg('f18_gras', (c, o) => { for (let i = 0; i < 7; i++) { const x = (i - 3) * 9, h = 34 + (i * 17) % 22, q = [[x * .5, 4], [x * .8, -h * .5], [x * 1.5, -h]]; line(c, q, 15); line(c, q, 7, i % 2 ? '#5fb53a' : '#3d8f34'); } if (o.erde) for (const [x, y] of [[-26, 6], [16, 9], [34, 4]]) shape(c, ell(x, y, 9, 6), '#6b4a32', { lw: 5, sh: false }); });
  // Gartentor, haengt rechts am Pfosten; w = 0 zu, -98 offen (genau ueber dem Fluegel der Kulisse)
  const tor = (k, w, hinten) => { const c = k.ctx, a = w * Math.PI / 180, q = (x, y, z) => { const p = k.p3(.66 + x * Math.cos(a) - y * Math.sin(a), -1.13 + x * Math.sin(a) + y * Math.cos(a), z); return [p.x, p.y]; }, f = (P0, s) => { c.beginPath(); P0.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fillStyle = s; c.fill(); c.strokeStyle = 'rgba(12,18,58,.55)'; c.lineWidth = 2; c.stroke(); };
    const latten = () => { for (let i = 0; i < 6; i++) { const x = -.1 - i * .2, h = .08 + .84 + .1 * Math.sin((i + .5) / 6 * 3.14); f([q(x - .055, 0, .08), q(x + .055, 0, .08), q(x + .055, 0, h - .05), q(x, 0, h), q(x - .055, 0, h - .05)], '#2b3f86'); } }, riegel = () => { for (const z of [.24, .72]) f([q(0, .035, z), q(-1.2, .035, z), q(-1.2, .035, z + .08), q(0, .035, z + .08)], '#24377a'); f([q(-.02, .04, .3), q(-1.18, .04, .7), q(-1.18, .04, .78), q(-.02, .04, .38)], '#24377a'); };
    if (hinten) { latten(); riegel(); } else { riegel(); latten(); } };
  const petersen = (k, o) => D.liegend(k, { figur: 'petersen', welt: [.42, 1.78], blick: -128, licht: D.nacht.licht, emo: 'tired', ...o });

  // ================= Erinnerungen =================
  // 1 "Du denkst" DUs Gesicht, Halbprofil an der Laterne
  S(1, 'strasse_a', { fahrt: 'strasse_sn_df5', ...N }, k => { k.mood('ruhig'); k.weg([0, .3, 'lin']); k.schaerfe(3, 5); du(k, { welt: LAT, zu: ZU, look: [0, .7], pitch: .5, noblink: true }); });
  // 2 Gras im Bett
  M([1, 'Gras'], -.2, 'kinderzimmer_a', 'kinderzimmer_sz2', k => { k.weg([.1, .6, 'lin']); [[-1.45, 1.25, .62, 1], [-1.1, 1.4, .62, 0], [-1.3, 1.05, .62, 0], [-.95, 1.15, .62, 1], [-1.6, 1.5, .64, 0]].forEach(([x, y, z, e], i) => k.prop('f18_gras', { welt: [x, y, z], s: .55 + (i % 3) * .1, rot: (i * 47) % 50 - 25, erde: e, schatten: .3 })); });
  // 3 Spur im Schnee
  M([1, 'Spur'], -.35, 'hauswinter_b', 'hauswinter_sw2', k => { k.weg([0, .5, 'lin']); for (let i = 0; i < 9; i++) k.prop('spur', { welt: [1.5 - i * .38, -1.0 + i * .12 + (i % 2 ? .1 : -.1), .02], s: 1, rot: -70, shadow: 0, schatten: 0 }); });
  // 4 dreizehn Sonnenbrillen
  M([1, 'dreizehn'], -.25, 'bushalt_b', 'bushalt_sh2', k => { k.weg([.1, .7, 'lin']); const br = { glasses: 'sun', bags: 0 }, Z = (kopf = 0) => ({ arms: { L: [.02, .28, 'grip', 0, 'front', undefined, .75], R: [.02, .28, 'grip', 0, 'front', undefined, .75] }, front: c => { c.save(); c.translate(0, -300); c.scale(.8, .8); P.draw(c, 'zeitung', { kopf }); c.restore(); } });
    ['kalle', 'marquardt', 'mama', 'papa', 'n2'].forEach((n, i) => k.actor(n, { welt: [1.2 + i * .62, .75 + (i % 2) * .35], ruhig: true, blick: -90, emo: 'deadpan', noblink: true, sp: br, ...Z(i === 2 ? 1 : 0) })); });
  // 5 DU, Blick sinkt
  S([1, 'Bushaltestelle'], 'strasse_a', { fahrt: 'strasse_sn_df5', off: .72, ...N }, k => { k.trans('dissolve', .4); k.weg([.45, .7, 'lin']); k.schaerfe(3, 5); du(k, { welt: LAT, zu: ZU, look: [[0, .1, .5], [.35, .1, .5], [.5, -.3, -.1]], pitch: .2, noblink: true }); });
  // 6 Der Plan am Zaun. Zu "zehn Uhr abends bis sechs" leuchtet die Zeile unten auf
  M([1, 'Plan'], -.3, 'strasse_a', 'strasse_sdz0', k => { const z = k.w('zehn'); k.weg([.2, 1, 'lin']); k.schaerfe(2.2, 4); plan(k, 'zeit', k.kf([[z - .1, 0], [z + .3, 1]])); });
  const plan = (k, was, a, o = {}) => k.prop('f18_plan', { welt: [-1.35, 4.86, .92], s: .62, dick: .02, was, a, schatten: 0, ...o });
  P.reg('f18_plan', (c, o) => { P.draw(c, 'plan', {}); if (!o.a) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = o.a; c.fillStyle = '#ffe14d'; const [y, h] = o.was === 'do' ? [25, 28] : [140, 34]; c.beginPath(); rr(-106, y - h / 2, 212, h, 8)(c); c.fill(); c.restore(); });
  // 7 "Das war nie ein Putzplan." ganz nah
  S(2, 'strasse_a', { fahrt: 'strasse_sn_dw9', off: -.12, ...N }, k => { k.trans('dissolve', .3); k.weg([.4, 1, 'lin']); k.schaerfe(3, 5); du(k, { welt: LAT, zu: [-3.2, -4], look: [[0, 0, .15], [.9, 0, .15], [1.05, .15, 0]], noblink: true }); });

  // ================= Niemand am Fenster =================
  // 8 Jede Nacht einer am Fenster: warmes Licht, mueder Umriss, Tasse. Bei "aufgepasst" geht es aus
  const FEN = [-1.1, 7.45, 3.5, 1.3, 1.45];
  S(3, 'strasse_a', { fahrt: 'strasse_sn_df6', off: -.1, ...N }, k => { const e = k.we('aufgepasst') + .25; k.trans('dissolve', .5); k.weg([0, 1, 'lin']); const a = k.kf([[0, 1], [e, 1], [e + .45, 0, 'io']]);
    if (a > 0) { H.fensterlicht(k, ...FEN, a); wache(k, a); } });
  const wache = (k, a) => { const p = k.p3(-1.0, 7.4, 3.52), c = k.ctx, s = p.ppm / 400, nick = k.kf([[0, 0], [1.3, 0], [2.3, 1, 'io'], [2.55, .1, 'out']]); c.save(); c.globalAlpha = a; c.beginPath(); const q = [[-1.71, 3.55], [-.49, 3.55], [-.49, 4.92], [-1.71, 4.92]].map(([x, z]) => k.p3(x, 7.4, z)); q.forEach((r, i) => i ? c.lineTo(r.x, r.y) : c.moveTo(r.x, r.y)); c.clip(); c.translate(p.x, p.y); c.scale(s, s); c.fillStyle = '#4a3560'; // Umriss: Kopf auf die Hand gestuetzt, nickt kurz ein
    c.beginPath(); smooth([[-190, 30], [-170, -110], [-80, -170], [70, -170], [160, -110], [180, 30]])(c); c.fill(); c.lineCap = 'round'; c.lineWidth = 52; c.strokeStyle = '#4a3560'; c.beginPath(); c.moveTo(130, 0); c.lineTo(92, -190); c.stroke(); c.translate(0, -165); c.rotate(.12 + nick * .16); c.beginPath(); c.ellipse(0, -110 + nick * 14, 104, 112, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -232 + nick * 14, 34, 0, 7); c.fill(); c.restore(); };
  // 9 DU schaut hoch
  S([3, 'Du'], 'strasse_a', { fahrt: 'strasse_sn_dw9', off: -.12, ...N }, k => { k.weg([0, .5, 'lin']); k.schaerfe(3, 5); du(k, { welt: LAT, zu: [-3.2, -4], look: [[0, .1, 0], [.5, .1, 0], [.65, .2, -1]], pitch: [[0, 0], [.6, 0], [1.4, -1.1, 'io']], kopf: [[0, 0], [1.2, 0], [2.1, 22, 'io']], noblink: true }); });
  // 10 alles dunkel
  S([3, 'Heute'], 'strasse_a', { fahrt: 'strasse_sn_df7', off: -.35, ...N }, k => { k.weg([0, 1, 'sanft']); });
  // 11 "Heute ist Donnerstag." DU wird aufmerksam
  S(4, 'strasse_a', { fahrt: 'strasse_sn_df5', off: -.12, ...N }, k => { k.weg(.2); k.schaerfe(3, 5); du(k, { welt: LAT, zu: ZU, look: [[0, -.2, .3], [.75, -.2, .3], [.9, .1, .05]], noblink: true }); });
  // 12 "Donnerstag Petersen." die Zeile auf dem Plan
  M(5, -.25, 'strasse_a', 'strasse_sdz0', k => { k.weg([.8, 1, 'lin']); k.schaerfe(2.2, 4); k.cam([960, 540, 1.15]); plan(k, 'do', k.kf([[.3, 0], [.6, 1]])); });
  // 13 Hinter DU: drueben ist alles dunkel. Erst dreht sich der Kopf
  S(5, 'strasse_a', { fahrt: 'strasse_sn_df1', off: 1.45, ...N }, k => { k.trans('dissolve', .35); k.mood('traurig'); k.weg([0, .7, 'lin']); du(k, { welt: [-3.3, 2.95], zu: ZU, kopf: [[0, -30], [.4, -30], [1.3, 0, 'io']], noblink: true }); });
  // 14 "Die brennt sonst immer." Gesicht
  S([6, 'Die', 1], 'strasse_a', { fahrt: 'strasse_sn_dw6', off: -.1, ...N }, k => { k.weg([.2, .8, 'lin']); k.schaerfe(3, 5); du(k, { welt: LAT, zu: ZU, emo: 'worried', look: [.2, -.05], noblink: true }); });

  // ================= Der Weg mit geschlossenen Augen =================
  // 15 "Du siehst fast nichts." von hinten, klein im Dunkel
  S(7, 'strasse_a', { fahrt: 'strasse_sn_df1', off: -.15, amb: [.6, .66, .92], tint: '#8f9ad8' }, k => { k.mood('pause'); k.weg([.5, 1, 'lin']); du(k, { welt: [-3.3, 2.95], zu: ZU, kopf: [[0, -14], [.8, -14], [1.6, 12, 'io']], noblink: true }); });
  // 16 "Aber deine Fuesse" am Bordstein, neben der weissen Linie
  S([7, 'Aber'], 'strasse_a', { fahrt: 'strasse_sn_df2', off: -.12, ...N }, k => { k.weg(.5); du(k, { welt: [-4.2, 3.1, .14], blick: -90, noblink: true }); });
  // 17 "machst du die Augen wieder zu": ganz nah, Lider zu, das Gesicht wird ruhig
  S([7, 'Also'], 'strasse_a', { fahrt: 'strasse_sn_df5', off: -.12, ...N }, k => { const z = k.w('Augen') + .1; k.weg([.5, 1, 'lin']); k.schaerfe(3, 5); du(k, { welt: LAT, zu: ZU, emo: [[0, 'worried'], [z - .5, 'neutral'], [z + .15, 'sleep']], tilt: [[0, 0], [z + .3, 0], [z + 1.3, 4, 'io']], noblink: true, look: [0, .1] }); });
  // 18 "Bordstein." Der Fuss findet die Kante
  S(8, 'strasse_a', { fahrt: 'strasse_sn_df2', off: -.55, ...N }, k => { k.weg(.5); const w = [[0, -4.2, 3.35, .14], [.8, -4.2, 2.98, .14, 'lin'], [1.02, -4.2, 2.82, 0, 'io'], [1.75, -4.2, 2.45, 0, 'lin']]; geh(k, { welt: w, blick: -90 }); schritt(k, [.35, .98, 1.4], .14); });
  // 19 "Elf Schritte." Gleitet neben DU ueber die Fahrbahn; bei "Laterne" kommt sie ins Bild
  S([8, 'Elf'], 'strasse_a', { fahrt: 'strasse_sn_df3', off: -.3, ...N }, k => { k.weg([.12, .92, 'lin']); geh(k, { welt: [[0, 3.4, 1.2], [k.d + .1, 3.4, -1.95, 'lin']], blick: -90 }); schritt(k, [.2, .55, .9, 1.25, 1.6, 1.95], .1); });
  // 20 "weich." Die Hand streicht ueber den Pulli
  S([8, 'Laterne'], 'strasse_a', { fahrt: 'strasse_sn_df4', off: .35, ...N }, k => { const w = k.w('weich'); k.weg([0, 1, 'lin']); k.schaerfe(3, 5); const x = k.kf([[0, 3.62], [k.d, 3.05, 'lin']]); geh(k, { welt: [[0, 3.6, -2.5], [k.d, 3.1, -2.5, 'lin']], blick: 180, arms: { L: [.2, .94, 'relax'], R: [.2, .94, 'relax'] } }); k.sfx('swish', w - .1, .18); });
  // 21 "Links rum. Vier Schritte. Das Gartentor." Eine lange Einstellung vom Haus aus
  S([8, 'Links'], 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b8', off: -.15, ...N }, k => { const v = k.w('Vier') - .1, g = k.w('Gartentor') - .1; k.weg([.1, .8, 'lin']);
    const w = k.kf([[g, 0], [g + 1.5, -98, 'io']]); geh(k, { welt: [[0, -.75, -2.3], [.75, 0, -2.25, 'lin'], [v, 0, -2.2], [g - .1, 0, -1.5, 'lin'], [g + .5, 0, -1.4], [g + 1.6, 0, -.6, 'lin']], blick: [[.5, 0], [v + .05, 90, 'io']] }); tor(k, w, true); schritt(k, [v + .3, v + .62, v + .94, v + 1.26], .1); k.sfx('click', g - .02, .2); });
  // 22 "Es quietscht nicht." Gesicht, Augen zu
  S([8, 'quietscht'], 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b4', off: -.25, ...N }, k => { k.weg([0, 1, 'lin']); k.schaerfe(3, 4); geh(k, { welt: [[0, .1, -.55], [k.d, -.35, .5, 'lin']], blick: 105 }); });
  // 23 "stoesst dein Fuss an etwas aus Holz"
  S(9, 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b6', off: -.12, ...N }, k => { const s = k.w('stößt') + .15; k.mood('keine'); k.weg(.3); geh(k, { welt: [[0, -.35, .1], [s, -.62, .78, 'lin']], blick: 112 }); k.sfx('tock', s, .8); k.shake(s, .15, 2); });
  // 24 "Du machst die Augen auf."
  S([9, 'Du'], 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b4', off: -.2, ...N }, k => { const a = k.w('auf') - .1; k.weg(.6); k.schaerfe(3, 4); du(k, { welt: [-.3, .62], zu: [-.9, 1.4], kopf: 30, emo: [[0, 'sleep'], [a, 'neutral']], look: [0, .8], pitch: .5, noblink: true }); });
  // 25 Der Stuhl, umgekippt
  S(10, 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b6', off: -.12, ...N }, k => { k.weg([0, .8, 'lin']); });
  // 26 Die Birne
  S([10, 'Daneben'], 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b6', off: -.12, ...N }, k => { k.weg(1); k.cam([[0, 1000, 620, 1.12], [k.d, 1040, 650, 1.2]]); });
  // 27 "Und daneben" DU sieht ihn
  S(11, 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b4', off: -.2, ...N }, k => { k.weg(.9); k.schaerfe(3, 4); du(k, { welt: [-.3, .62], zu: [.42, 1.78], kopf: [[0, 30], [.2, 30], [.9, 0, 'io']], emo: [[0, 'neutral'], [.8, 'worried']], look: [[0, -.3, .7], [.3, .1, .5]], pitch: .3, noblink: true }); });
  // 28 Herr Petersen. Kamera kriecht nur, keine Musik, lange stehen
  S([11, 'liegt'], 'e4d_vorgarten_b', { fahrt: 'e4d_vorgarten_e4d_b2', off: .1, ...N }, k => { k.weg([.8, .95, 'lin']); petersen(k, {}); });
};
