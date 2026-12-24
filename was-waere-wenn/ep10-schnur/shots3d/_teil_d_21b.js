// Kapitel 21 schlitz, Haelfte b: Zeilen 13 bis 23. DU haengt weiter an der Klinke, die Gruene geht durch den Schlitz. Rueckblick 15 bis 17 in der Garderobe.
// DU liegt waagerecht: im Gesicht ist look [0, -1] = zur Tuer (Bild rechts), [0, 1] = weg von ihr, [1, 0] = nach unten.
module.exports = (H, D, T, S) => {
  const { Z } = H, { clamp, poly, shape } = T, cast = require('../cast.js'), WARM = '#ffe9c9';
  const RUHT = { L: [-.02, .74, 'relax', 0, 'front', undefined, .5], R: [-.02, .74, 'relax', 0, 'front', undefined, .5] };
  // ---------- Tuer ----------
  // leise sprechen: Mund geht nur ein Stueck auf
  const leise = (k, n, f = .55) => { const l = k.E.active, t = k.shot.t0 + k.t; return l && l.sp === cast[n].voice ? (l.env[Math.floor((t - l.t0) * k.E.tl.fps_env)] || 0) * f : 0; };
  const paar = (k, o = {}) => {
    k.prop('e10_hocker', { welt: D.HOCKER });
    const { hoch = 0, ...q } = o.du || {}, d = H.klinke(k, { noblink: true, look: [0, -.7], neigung: hoch, schatten: .3, schnuere: { alle: { schatten: 0 } }, talk: leise(k, 'du12s'), ...q });
    const m = H.sitz(k, 'mama10s', H.PL.TU.MAMA, { noblink: true, arms: RUHT, look: [-.4, 0], talk: leise(k, 'mama10s', .6), ...(o.mama || {}) });
    H.faden(k, d, m, { schatten: 0 }); return { d, m }; };

  Z('13', 'TU.s_links', k => { paar(k, { du: { hoch: 8, emo: [[0, 'neutral'], ['13.immer', 'confused']], look: [[.1, .5, .2], ['13.du', 0, -.8]] } }); }, { weg: [.3, .7, 'lin'] });
  Z('14', 'TU.s_rechts', k => { const hoch = { L: [.06, .62, 'open', 0, 'front', undefined, .55], R: [.06, .62, 'open', 0, 'front', undefined, .55] }; // kleines Schulterzucken
    paar(k, { mama: { emo: [[0, 'neutral'], ['14.dich', 'smile']], arms: [[0, RUHT], ['14.schleichst', hoch], ['14.auch', RUHT]], dy: [['14.schleichst', 0], ['14.schleichst+.25', -9], ['14.auch', -9], ['14.auch+.3', 0]] } }); }, { weg: [.2, .6, 'lin'] });
  Z('14.nicht', 'TU.s_schlitz', k => { paar(k, { du: { emo: 'neutral', look: [[.7, 0, -.7], [1, .6, -.1]] }, mama: { emo: 'neutral', look: [[.4, -.4, 0], [.7, -.3, .6]] } }); }, { weg: [0, .25, 'lin'] });

  // ---------- Rueckblick: ihr erster Tag ----------
  const farbe = (k, f = 'rgba(255,233,201,.18)') => k.screen(c => { c.fillStyle = f; c.fillRect(0, 0, 1920, 1080); }); // warm und blass
  const G = (at, fn, o = {}) => Z(at, 'GA.t_erst', k => { fn(k); farbe(k, 'rgba(255,233,201,.1)'); }, { tint: WARM, ...o });
  const KRAGEN = { L: [-.3, .1, 'grip', .03, 'front', undefined, .36], R: [-.3, .02, 'grip', .03, 'front', undefined, .36] };  // beide Haende am eigenen Kragen
  const jung = (k, w, b, o = {}) => H.mama(k, w, b, { n: 'mamaj', talk: false, noblink: true, emo: 'worried', ...o });
  // vier Jahre alt, gelbe Ringelaermel wie im Knopfbild. Noch kein Faden am Gelenk
  const vier = (k, w, b, o = {}) => H.du(k, w, b, { n: 'du4', schnuere: false, talk: false, noblink: true, ...o, sp: { top: '#ffd23e', top2: '#f2a52e', pattern: 'stripes' } });
  // drei Leute warten und gucken hoeflich weg
  const WARTE = [['m3', [1.29, .02], -60, { look: [.6, -.7], pitch: -.3 }], ['m8', [2.06, -.27], -95, { look: [.3, .9], pitch: .35 }], ['m14', [2.77, -.53], -40, { look: [.8, -.2] }]];
  const warte = (k, ab = 0) => WARTE.slice(ab).reverse().map(([n, w, b, q]) => H.A(k, n, w, b, { noblink: true, talk: false, ...q }));
  // dunkle Klappe vorn in der Theke, aus der DU mit vier kommt
  const klappe = k => k.draw(c => { const p = (x, z) => { const q = k.p3(x, TY, z); return [q.x, q.y]; }; shape(c, poly([p(.32, .05), p(.32, .76), p(1.02, .76), p(1.02, .05)]), '#4a2b1c', { lw: 7, sh: false }); });
  const TY = .2;

  G('15', k => { jung(k, [-.45, -.2], -85, { arms: KRAGEN, look: [[.3, .1, .8], [.8, .7, -.1]], emo: 'worried' }); }, { mood: 'neugierig', weg: [0, .4, 'lin'] });
  H.bild('15.Meine', k => { H.knopf(k, { ort: 'garderobe', wer: 'mamaj', finger: 'mama', zu: 0, zittern: 1.3, daneben: [['15.haben', .1], ['15.gezittert', .8], ['15.hab', .15], ['15.Knopf', 1]] }); farbe(k); k.sfx('shiver', .1, .2); });
  G('15.Knopf', k => { warte(k); jung(k, [-.75, -.35], -85, { arms: KRAGEN, look: [[.2, .1, .8], ['15.nicht', .9, 0]] }); }, { weg: [.1, .6, 'lin'] });
  G('15.ich#2', k => { const g = k.at('15.schon'); warte(k); k.prop('e10_mantel', { welt: [.36, TY - .04, 0], hoch: 1.0, weit: .7, gross: .4, unten: 1, art: 'jacke', f: '#e3c27a' }); jung(k, [-.75, -.35], -72, { emo: 'worried', look: [[.1, .3, .7], [.45, .8, .5]], arms: [[0, KRAGEN], [g - .1, { L: [.05, .92, 'relax'], R: [.66, .16, 'grip', 0, 'front', undefined, .45] }]] }); }, { weg: [.5, 1, 'lin'] });
  G('16', k => { klappe(k); warte(k); jung(k, [-.75, -.35], -60, { emo: [[0, 'worried'], ['16.kommst', 'surprised']], look: [.4, .9] }); vier(k, [[.1, .66, .08], [.8, .2, -.5]], 180, { legs: 'crouch', emo: 'neutral', tiefe: -.4 }); k.sfx('pop', .12, .2); }, { weg: [0, .3, 'lin'] });
  H.bild('16.Vier', k => { H.voll(k, 'e10_schuh', { s: [[0, 1.02], [2.5, 1.1]] }); farbe(k); });
  H.bild('16.Machst', k => { H.knopf(k, { ort: 'garderobe', wer: 'mamaj', finger: 'klein', sitz: 'schief', zu: [['16.Knopf', 0], ['16.falsche', .5], ['16.Loch', 1]], fern: [[0, .5], ['16.den', 0]] }); farbe(k); k.sfx('plopp', k.at('16.Loch'), .35); });
  G('16.Den#2', k => { k.schaerfe(2.6, 5); warte(k); jung(k, [-.75, -.35], -65, { extra: { knopf: 'schief' }, legs: 'kneel', emo: 'touched', look: [.5, .2] }); vier(k, [.35, -.62], 150, { emo: 'determined', look: [-.6, -.3] }); }, { weg: [.4, .9, 'lin'] });
  H.bild('16$', k => { const z = H.zupp(k, '17.Zupp'); H.handgelenk(k, { wer: 'klein', seite: 'rechts', ort: 'garderobe', nah: 1.2, schnuere: k.t < z.t0 ? [] : [{ farbe: 'gruen', ende: 'knoten', t0: z.t0, dick: [['17.Zupp+.28', 2], ['17.Zupp+.52', 0]] }] }); });

  // ---------- wieder an der Tuer ----------
  Z('18', 'TU.s_links', k => { paar(k, { du: { hoch: 8, emo: 'deadpan', look: [[.2, 0, -.2], ['18.einem', 0, -.8]] } }); }, { mood: 'pause', weg: [.1, .4, 'lin'] });
  Z('19', 'TU.s_rechts', k => { paar(k, { mama: { emo: 'neutral', look: [-.5, 0] } }); }, { weg: .8, cam: [880, 500, 1.14] });
  Z('20', 'TU.s_links', k => { paar(k, { du: { hoch: 8, emo: [[0, 'neutral'], ['20.wolltest', 'annoyed']] } }); }, { weg: [.5, .9, 'lin'] });
  Z('21', 'TU.s_rechts', k => { paar(k, { mama: { emo: 'smile' } }); }, { weg: [.2, .4, 'lin'] });
  Z('22', 'TU.s_rechts', k => { const b = (u, v) => ({ L: [-.12, u, 'relax', 0, 'front', undefined, v], R: [-.02, .6, 'relax', 0, 'front', undefined, .55] }); // streicht die Gruene glatt
    paar(k, { mama: { emo: [[0, 'neutral'], ['22.Versprechen', 'smile']], look: [[.1, -.4, 0], [.5, -.3, .8], ['22.dass', -.3, .8], ['22.Versprechen', -.5, 0]], arms: [[0, RUHT], ['22.hättest', b(.5, .6)], ['22.gewusst', b(.36, .85)], ['22.dass', b(.5, .6)], ['22.Versprechen', b(.36, .85)]] } }); }, { weg: [.4, .8, 'lin'] });
  Z('23', 'TU.s_rechts', k => { paar(k, { mama: { emo: [[0, 'deadpan'], ['23.vergisst', 'smug']] } }); }, { weg: [.7, 1, 'lin'], cam: [880, 500, 1.14] });
  Z('23$', 'TU.s_schlitz', k => { paar(k, { du: { emo: [[0, 'neutral'], [.35, 'smile']] }, mama: { emo: [[0, 'smug'], [.2, 'smile']], look: [[.3, -.4, 0], [.6, -.3, .6]] } }); }, { weg: [0, .25, 'lin'] });
};
