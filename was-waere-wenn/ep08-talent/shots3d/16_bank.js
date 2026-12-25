// Kapitel 16 "bank": Donnerstag, 17 Uhr, Daemmerung. Die richtige Antwort klingt wie eine Beleidigung.
// Bank: MANN 1.15, DU 2.1, EDDA 3.05 (y 1.7). DU traegt nach Sonnenuntergang wieder das eigene Talent, keine Hand leuchtet, keine ist grau.
// Bus: Tueren liegen auf der Kameraseite, Wartehaeuschen dahinter. DU steigt also verdeckt ein, steht dann hinter der Tuerscheibe; faehrt der Bus los, gibt sein Heck EDDA frei.
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 16), { Z, A, RE, LI, SCHOSS } = H, { clamp, P, shape } = T, PL = H.PL.BU, RUHT = [.18, .93, 'relax'];
  const S3 = [-.02, .72, 'relax', 0, 'front', undefined, .5];
  const tasche = k => k.prop('e8_aktentasche', { welt: [.62, 1.42, 0] });
  // MANN: wach (Uhr), geneigt (an DUs Schulter, 62 Grad mit dem Kopf), liegt. kipp: [t, dauer]
  const NEIGT = { lean: 14, tilt: 31 }, LIEGT = { lean: 48, tilt: 46 }, KISSEN = { L: [-.3, .66, 'relax', 0, 'front', undefined, .4], R: [.2, -.3, 'relax', 0, 'back', undefined, .1] }; // Endhaltung wie in Kapitel 5, eine Hand unter der Wange
  const mann = (k, o = {}) => { const { von = NEIGT, nach, t = 0, dauer = .5 } = o, u = nach ? clamp((k.wt - t) / dauer) : 0, e = u < .8 ? Math.pow(u / .8, 2.2) : 1 - Math.sin((u - .8) / .2 * Math.PI) * .05, mi = n => von[n] + ((nach || von)[n] - von[n]) * e, at = Math.sin(k.wt * 1.7);
    return H.sitz(k, 'mann', PL.MANN, { talk: false, noblink: true, emo: 'sleep', dick: .9, arms: nach ? [[0, SCHOSS], [t + .2, KISSEN]] : von === LIEGT ? KISSEN : SCHOSS, lean: mi('lean') + at * .5, tilt: mi('tilt') + at * .8, pitch: .2 }); };
  const du = (k, o = {}) => H.sitz(k, 'du14', PL.DU, { arms: SCHOSS, dick: .6, ...o });
  const edda = (k, o = {}) => H.sitz(k, 'eddaf', PL.EDDA, { arms: { L: S3, R: S3 }, dick: .6, ...o });
  // hingehen und hinsetzen: a Start, p Platz, t0..t1 gehen, dann .45 s setzen
  const setzt = (k, n, p, a, t0, t1, o = {}) => { const v = [p.welt[0], p.welt[1] - .5, 0], w = Math.atan2(v[1] - a[1], v[0] - a[0]) * 180 / Math.PI, sw = w > 90 ? w - 360 : w; return A(k, n, [[t0, ...a, 0], [t1, ...v, 'lin'], [t1 + .1, ...v], [t1 + .5, ...p.welt, 'io']], [[t1 - .1, sw], [t1 + .3, p.blick, 'io']], { legs: [[0, 'walk'], [t1, 'stand'], [t1 + .16, 'sit']], seat: H.sitzhoehe(n, p.z), arms: [[0, 'walk'], [t1, 'down'], [t1 + .3, SCHOSS]], dick: .4, ...o }); };

  // 1 Haltestelle, MANN sieht auf die Uhr (DU ist noch nicht da)
  Z(1, 'BU.d_tot', k => {
    const w = k.w('Mann'), u = k.w('Uhr'); tasche(k); k.sfx('tick', u, .2); k.sfx('tick', u + .45, .2);
    H.sitz(k, 'mann', PL.MANN, { talk: false, emo: [[0, 'annoyed'], [u, 'angry']], look: k.t < w ? [.8, 0] : k.t < u - .3 ? [-.8, 0] : [-.3, .9], pitch: k.kf([[u - .4, 0], [u - .1, .35, 'io']]), arms: [[0, SCHOSS], [u - .45, { L: S3, R: [-.42, .32, 'fist', 0, 'front', undefined, .66] }]], tilt: 2.5 * Math.sin(k.t * 7) });
    const a = k.d - 1.5; if (k.t > a) A(k, 'du14', [[a, 5.6, -.2], [k.d + .4, 3.1, .75, 'lin']], 158, { legs: 'walk', arms: 'walk', look: [0, .3], emo: 'tired' });
  }, { mood: 'ruhig', scharf: [9, 3], cam: [[0, 1080, 560, 1.06], [3.6, 1100, 560, 1.14, 'lin']] });
  // 2 DU setzt sich, MANN sinkt sofort an die Schulter
  Z([1, 'Du'], 'BU.d_bank', k => {
    const s = k.w('schläft') - .1; tasche(k); const v = clamp((k.t - s) / .55), e = v * v * (3 - 2 * v);
    const zeichneMann = () => H.sitz(k, 'mann', PL.MANN, { talk: false, noblink: true, emo: [[0, 'annoyed'], [s - .35, 'doest'], [s + .15, 'sleep']], arms: [[0, { L: S3, R: [-.42, .32, 'fist', 0, 'front', undefined, .66] }], [s - .3, SCHOSS]], lean: NEIGT.lean * e, tilt: NEIGT.tilt * e, pitch: .2, look: [-.2, .5] });
    setzt(k, 'du14', PL.DU, [3.0, 1.1], 0, .42, { emo: [[0, 'neutral'], [s + .4, 'deadpan']], look: [k.t > s + .35 ? -.7 : 0, .1] }); zeichneMann(); k.sfx('snore', s + .5, .2);
  }, { scharf: [3.6, 4] });
  // 3 EDDA kommt von rechts, laesst keine Luecke
  Z(2, 'BU.d_bank', k => { tasche(k); du(k, { emo: 'neutral', look: [k.t > .7 ? .8 : 0, 0], kopf: [[.6, 0], [1.1, 26, 'io']] }); mann(k); setzt(k, 'eddaf', PL.EDDA, [4.7, 1.0], 0, 1.05, { emo: 'neutral', look: [0, .1] }); }, { cam: [1030, 550, 1.08], scharf: [3.6, 4], weg: [.35, .8, 'lin'] });
  // 4 Zwei Finger
  H.bild([2, 'Zwei'], k => H.finger(k, { wer: 'edda', kante: 'bank', n: 2, zaehler: true, licht: 'abend', ton: 0 }), { grund: 'abend', cam: [[0, 960, 540, 1], [1.6, 960, 540, 1.05, 'lin']] });
  // 5 DU fragt nebenbei
  Z(3, 'BU.d_banknah', k => { const w = k.w('gemerkt'); edda(k, { look: [k.t > .5 ? -.5 : .1, .1], emo: 'neutral' }); du(k, { blick: -92, emo: [[0, 'deadpan'], [k.w('Hast'), 'neutral'], [w, 'worried']], look: [k.t < w ? .05 : .85, .05], kopf: [[0, 0], [w, 6, 'io']] }); mann(k); }, { scharf: [3, 4], cam: [900, 545, 1.1] });
  // 6 EDDA nickt zur Strasse
  Z(4, 'BU.d_banknah', k => { du(k, { emo: 'worried', look: [.8, .05], kopf: 14 }); mann(k); const n = k.t; edda(k, { blick: -98, noblink: true, emo: 'neutral', look: [-.05, .1], pitch: k.kf([[.05, 0], [.28, .4, 'io'], [.55, -.04, 'io'], [.8, .16, 'io'], [1.0, 0, 'io']]) }); }, { scharf: [3, 4], cam: [1090, 540, 1.12] });
  // 7 DU dreht sich ihr zu, hoffnungsvoll
  Z(5, 'BU.d_banknah', k => { const u = k.w('Was'); edda(k, { emo: 'neutral', look: [0, .1] }); du(k, { blick: [[0, -84], [.6, -58, 'io']], kopf: [[0, 6], [.5, 16, 'io']], emo: [[0, 'curious'], [u + .3, 'happy']], look: [.7, .05], arms: [[0, SCHOSS], [u, { L: S3, R: [.22, .46, 'palm', 0, 'front', undefined, .55] }]] }); mann(k); }, { cam: [[0, 860, 530, 1.12], [1.6, 880, 525, 1.17, 'lin']], scharf: [3, 4] });
  // 8 Danebensitzen. Stille
  Z(6, 'BU.d_banknah', k => { du(k, { blick: -58, kopf: 16, emo: 'happy', look: [.7, .05], noblink: true }); mann(k); const e = k.we('Danebensitzen'); edda(k, { noblink: true, blick: -104, kopf: [[0, 0], [.35, -16, 'io']], look: [-.6, 0], emo: [[0, 'neutral'], [e + .5, 'smile']], squash: .006 * Math.sin(k.t * 2) }); }, { mood: 'pause', cam: [[0, 1090, 530, 1.14], [2.7, 1095, 525, 1.17, 'lin']], scharf: [3, 4] });
  // 9 Das Laecheln wartet auf den Rest und geht dann
  Z(7, 'BU.d_bank', k => { const w = k.w('nicht'); du(k, { blick: -62, kopf: 12, noblink: true, emo: [[0, 'happy'], [Math.max(.3, w - .1), 'neutral'], [w + .45, 'deadpan']], look: [.7, .05] }); mann(k); edda(k, { blick: -100, kopf: -14, look: [-.6, 0], emo: 'neutral' }); }, { cam: [1010, 545, 1.12], scharf: [3.6, 4], weg: [.5, .8, 'lin'] });
  // 10 War kein Witz
  Z(8, 'BU.d_banknah', k => { du(k, { blick: -62, kopf: 12, emo: 'sad', look: [.7, .05] }); mann(k); k.sfx('snore', .9, .2); edda(k, { noblink: true, blick: -104, kopf: -16, emo: [[0, 'neutral'], [k.d * .72, 'smile']], look: [-.55, 0], tilt: [[0, 0], [k.d * .7, -3, 'io']] }); }, { cam: [1085, 535, 1.12], scharf: [3, 4] });
  // 11 DU verletzt
  Z(9, 'BU.d_banknah', k => { const w = k.w('jeder'); edda(k, { blick: -100, kopf: -12, emo: [[0, 'neutral'], [w + .2, 'sad']], look: [-.5, .1] }); du(k, { blick: [[0, -66], [w, -90, 'io']], kopf: [[0, 14], [w, -8, 'io']], emo: [[0, 'angry'], [w + .25, 'sad']], look: [k.t < w ? .7 : -.4, k.t < w ? 0 : .3], arms: [[0, SCHOSS], [.15, { L: S3, R: [.4, .45, 'palm', 0, 'front', undefined, .6] }], [w + .2, SCHOSS]] }); mann(k); }, { cam: [880, 530, 1.14], scharf: [3, 4] });
  // 12 DU steht auf, MANN kippt um
  const steht = (k, t, o = {}) => A(k, 'du14', [[t, ...PL.DU.welt], [t + .45, 2.12, 1.0, 0, 'io']], [[t + .1, -90], [t + .6, -20, 'io']], { legs: [[0, 'sit'], [t, 'stand']], seat: H.sitzhoehe('du14', .49), arms: [[0, SCHOSS], [t, 'down']], dick: .6, emo: 'sad', look: [.2, .4], ...o });
  Z(10, 'BU.d_bank', k => { tasche(k); edda(k, { look: [-.6, -.3], emo: 'worried', kopf: -14 }); mann(k); steht(k, .08); }, { weg: .5, scharf: [3.6, 4] });
  Z([10, 'Der'], 'BU.d_bank', k => { const w = k.w('kippt'); tasche(k); edda(k, { emo: [[0, 'sad'], [w + .5, 'neutral']], look: [k.t < w ? .4 : -.7, k.t < w ? -.1 : .75], kopf: [[w + .3, 0], [w + .75, -14, 'io']], noblink: true });
    mann(k, { nach: LIEGT, t: w - .08, dauer: .5 }); k.sfx('thud', w + .34, .25);
    A(k, 'du14', [[0, 2.12, 1.0], [Math.min(1.1, k.d * .8), 4.6, .3, 'lin']], -15, { legs: 'walk', arms: 'walk', emo: 'sad', look: [.2, .4] }); }, { weg: .5, cam: [990, 560, 1.06], scharf: [3.6, 4] });
  // 13 Das war trotzdem mein schoenster Tag, sagt sie der Weste
  Z(11, 'BU.d_bank', k => { const w = k.w('schönster'), e = k.we('Tag'); tasche(k); mann(k, { von: LIEGT }); edda(k, { blick: -100, noblink: true, look: [.12, k.t < .1 ? .3 : k.t < e + .35 ? 1 : .1], pitch: [[0, .2], [.3, .5, 'io'], [e + .3, .5], [e + .7, 0, 'io']], emo: [[0, 'sad'], [w, 'smile'], [e + .4, 'sad']], arms: [[0, { L: S3, R: S3 }], [.15, { L: S3, R: [-.12, .56, 'open', 0, 'front', undefined, .42] }]] }); }, { mood: 'traurig', cam: [[0, 1180, 540, 1.14], [3, 1220, 540, 1.2, 'lin']], scharf: [3.6, 4], weg: .5 });

  // ---------- Bus ----------
  // Eigene Zeichnung statt k.prop: die Seite liegt perspektivisch laengs der Strasse (senkrechte Streifen, jeder an seinem Weltpunkt), Raeder auf der Fahrbahn.
  const BY = -2.2, BZ = -.12, HALT = -2.35, TUER = 890, TB = 480; // Bus haelt mit der Tuer (Ursprung + 2,82 m) vor der Kamera
  const EK = [2.0, -.55, 0], OX = 1900, OY = 1300; let blatt;
  const bus = (k, x, o = {}) => { const { auf = 0, ...q } = o;
    k.draw((c, t) => {
      const b = blatt || (blatt = H.leinwand(3800, 1360)), z = b.getContext('2d'); z.setTransform(1, 0, 0, 1, 0, 0); z.clearRect(0, 0, 3800, 1360); z.translate(OX, OY);
      P.draw(z, 'e8_bus', { leute: ['m3', undefined, 'm12', undefined, undefined], fahrer: 'busfahrer', nacht: 1, boden: 0, auf, ...q }, t);
      // Schatten auf der Fahrbahn, dunkel an den Raedern
      const flaeche = (x0, x1, y0, y1, a) => { c.beginPath(); let an = 0; for (const [ya, d] of [[y0, 1], [y1, -1]]) for (let i = 0; i <= 24; i++) { const u = d > 0 ? i / 24 : 1 - i / 24, p = k.p3(x0 + (x1 - x0) * u, ya, BZ); if (p.z < .25) continue; an ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); an = 1; } c.closePath(); c.fillStyle = `rgba(24,12,48,${a})`; c.fill(); };
      flaeche(x - 4.6, x + 4.6, BY - .22, BY + 1.0, .32); flaeche(x - 4.4, x + 4.4, BY - .08, BY + .8, .3); for (const r of [-3, 1.6]) flaeche(x + r - .42, x + r + .42, BY - .1, BY + .3, .6);
      // Streifen: 8 Einheiten breit, dicht vor der Kamera 2, sonst zacken die Kanten
      const pk = i => k.p3(x + (i - OX) / 400, BY, BZ); let a = pk(0), i = 0;
      while (i < 3800) { const n = a.z > .3 && a.ppm > 330 ? 2 : a.z > .3 && a.ppm > 230 ? 4 : 8, e = pk(i + n), A0 = a, i0 = i; a = e; i += n; if (A0.z < .3 || e.z < .3 || Math.max(A0.x, e.x) < -20 || Math.min(A0.x, e.x) > 1940) continue; const m = (A0.ppm + e.ppm) / 800; const v = n + 1.6 / Math.max(.05, (e.x - A0.x) / n); c.save(); c.transform((e.x - A0.x) / n, (e.y - A0.y) / n, 0, m, A0.x, A0.y); c.drawImage(b, i0, 0, v, 1360, 0, -OY, v, 1360); c.restore(); }
    }); };
  const EARM = { [RE]: [-.05, .1, 'palm', 0, 'front', undefined, .55], [LI]: RUHT };
  // 14 Von der Bankseite, 2D: Der Bus steht als Wand vor uns, DU steigt ein, ohne sich umzudrehen, die Tuer schliesst genau vor EDDAS Nase
  H.bild(12, k => {
    const D = k.d, an = D * .17, auf0 = an * .8, auf1 = D * .3, d0 = D * .17, d1 = D * .62, zu0 = D * .6, zu1 = Math.min(D - .4, D * .76), ZB = 1.34, TX = 1040, TM = TUER + TB / 2;
    k.sfx('engine', 0, .25); k.sfx('hiss', auf0, .3); k.sfx('door', zu1 - .05, .4);
    k.draw((c, t) => {
      const kv = L => T.kf(L, t), auf = kv([[auf0, 0], [auf1, 1, 'io'], [zu0, 1], [zu1, 0, 'in']]), roll = kv([[0, -760], [an, 0, 'out']]), g = clamp((t - d0) / (d1 - d0)), drin = g > .46;
      c.save(); c.translate(TX, 540); c.scale(ZB, ZB); c.translate(roll - TM, 690);
      P.draw(c, 'e8_bus', { leute: ['m3', undefined, 'm12', undefined, undefined], fahrer: 'busfahrer', nacht: 1, boden: 0, auf, rad: roll / 185 }, t);
      const ob = clamp(g / .5), s = 1.22 - .24 * ob, x = TM - 420 + 400 * Math.sin(Math.min(1, g / .5) * Math.PI / 2) + Math.max(0, g - .5) * 220, y = -600 - 150 * ob - Math.abs(Math.sin(g * Math.PI * 2)) * 14, u = auf * auf * (3 - 2 * auf) * TB * .47;
      const du = () => H.insasse(c, 'du14', x, y, g < .5 ? 164 : 164 - 40 * (g - .5) * 2, t, { s, seat: undefined, legs: g < 1 ? 'walk' : 'stand', arms: g < 1 ? 'walk' : 'down', freq: 1.8, noblink: true });
      if (auf > .02) { c.save(); c.beginPath(); c.rect(TM - u + 4, -1126, 2 * u - 8, 912); c.clip(); // innen: Rueckwand mit Sitz und Haltestange
        shape(c, T.rr(TM - 170, -1020, 340, 300, 40), '#6d63a4', { lw: 10, sh: false }); shape(c, T.rr(TM - 190, -640, 170, 340, 40), '#3f6fb0', { lw: 9, shW: 14 }); shape(c, T.rr(TM + 10, -640, 170, 340, 40), '#3f6fb0', { lw: 9, shW: 14 }); T.line(c, [[TM + 150, -210], [TM + 150, -1140]], 30); T.line(c, [[TM + 150, -210], [TM + 150, -1140]], 16, '#ffd23e');
        if (drin) du(); c.restore(); }
      if (g > 0 && !drin) du(); // kommt hinter EDDA hervor
      c.restore();
      // EDDA im Vordergrund, schraeg von hinten; beim Schliessen zuckt sie eine Handbreit zurueck
      const zk = kv([[zu1 - .08, 0], [zu1 + .06, 1, 'out'], [zu1 + .5, .45, 'io']]), hin = kv([[d1 - .25, 0], [zu0 + .05, 1, 'io']]);
      H.E8.figur(c, 'eddaf', 500 + 95 * hin - 36 * zk, 560 + 4 * Math.sin(t * 2), 250, { dreh: 142, lean: 3 * hin - 5 * zk, legs: 'stand', arms: 'down', emo: 'neutral', noblink: true }, t);
    });
  }, { off: -.45, grund: 'abend', tint: '#e6e0f2' });
  // 15 Der Bus faehrt los, das Heck gibt EDDA frei
  Z([12, 'fährt'], 'BU.d_tot', k => { const w = k.w('Nase'); tasche(k); mann(k, { von: LIEGT }); k.sfx('engine', 0, .35);
    const we = Math.sin(clamp((k.t - w + .1) / .5) * Math.PI);
    A(k, 'eddaf', EK, -122, { emo: [[0, 'neutral'], [w + .15, 'sad']], look: [k.t < w + .2 ? -.1 : .9, 0], kopf: [[w + .2, 0], [w + .7, 34, 'io']], arms: [[0, EARM], [w + .45, 'down']], lean: -5 * we, noblink: true });
    // bei "Nase" ist das Heck (Ursprung - 4,5 m) fuer die Kamera gerade an EDDA vorbei
    const t0 = .12, weg = Math.max(0, k.t - t0), a = (.85 + 4.5 - HALT) / Math.pow(Math.max(.5, w - t0), 2), m = a * weg * weg;
    bus(k, HALT + m, { rad: m / .4625 });
    k.cam([[0, 1110, 470, 1.2], [t0, 1110, 470, 1.2], [w - .05, 960, 540, 1, 'io'], [k.d, 1110, 590, 1.2, 'io']]);
  }, { weg: .4, tint: '#e6e0f2' });
  // 16 Aus der Heckscheibe: Die Bank wird kleiner
  Z(13, 'BU.d_heck', k => { k.sfx('engine', 0, .15); tasche(k); mann(k, { von: LIEGT }); A(k, 'eddaf', [[.12, 2.8, 1.2, 0], [.55, 2.8, 1.7, 0, 'io']], -90, { legs: [[0, 'stand'], [.18, 'sit']], seat: H.sitzhoehe('eddaf', .49), arms: [[0, 'down'], [.25, { L: S3, R: S3 }]], dick: .9, noblink: true, emo: 'sad', look: [.6, 0], kopf: 20 }); H.voll(k, 'e8_heck', { zoom: 1.14, y: [[0, 540], [.3, 543], [.6, 538], [.9, 542], [1.3, 540], [3, 540]] }); }, { weg: [0, .1, 'lin'], cam: [[0, 1010, 560, 1.2], [1.8, 960, 540, 1, 'lin']] });
  // 17 Zehn Finger durch die beschlagene Scheibe
  H.bild([13, 'Zehn'], k => H.finger(k, { wer: 'edda', kante: 'bank', n: 10, zaehler: true, scheibe: 1, licht: 'abend', ton: 0 }), { grund: 'abend', mood: 'pause', cam: [[0, 960, 540, 1.05], [2, 960, 540, 1, 'lin']] });
};
