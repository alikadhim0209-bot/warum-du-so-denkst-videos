// Kapitel 13 - Tapete (Mittwoch 19:56, dann Nacht). Fahrten: e7_druckhaus (tot, schlitz | volk, duvorn), kinderzimmer e2b1, e7_hausschnitt (du, tot, zug, wand).
// Druckhaus: DU steht in beiden Gegenansichten an DERSELBEN Stelle (PDU), Jule hinten in der Menge (PJU), die Menge kommt immer aus menge(k).
module.exports = (S, T) => {
  const H = require('./_h')(S, T, 13), { Z, A } = H, { P, clamp } = T, lerp = (a, b, u) => a + (b - a) * u;
  const PDU = [.98, 1.0, 0], PJU = [-.95, -2.1, 0];

  // ---------- Menge vor der Druckerei: feste Plaetze (Startzahl 7), Gasse zu Jule frei ----------
  const gasse = ([x, y]) => [[.9, 3], [.2, 3]].some(([kx, ky]) => { const u = (ky - y) / (ky - PJU[1]); return u < 1.12 && Math.abs(x - (kx + (PJU[0] - kx) * u)) < .52; });
  const menge = (k, o = {}, jo = {}) => {
    H.leute(k, 3, 13, { x: [-3.6, 3.6], y: [-8.6, -5.3], blick: 90, streu: 16, noblink: true, ...o, je: undefined }); // hintere Reihen bis zur Strassenecke
    const weg = () => H.jule(k, PJU, 75, { sp: { handS: 1.7 }, noblink: true, ...jo });
    H.leute(k, 7, 17, { x: [-3.4, 3.3], y: [-4.5, -.7], blick: 90, streu: 16, ...o, je: (i, n, p) => ({ ...(gasse(p) ? { alpha: 0, schatten: 0 } : {}), ...(o.je ? o.je(i, n, p) : {}) }) });
    return weg();
  };
  const HOCH = { L: [.52, -.84, 'drei', 0, 'front'], R: [.2, .93, 'relax'] };
  const du = (k, o = {}) => H.du(k, PDU, 82, { n: 'du14s', ...o });

  // ---------- Hausschnitt: wer wo steht, alle Augen zu, alle zu DU (nach links) ----------
  const SCHLAF = { emo: 'sleep', noblink: true, arms: 'down', pitch: .12, look: [0, 0] };
  const PJB = { outfit: 'tshirt', pattern: 'stripes', top: '#f4ead2', top2: '#d9a066', apron: undefined, pants: '#f4ead2', longS: 1 };
  const UNTEN = [['papap', 1.75, .5], ['mamap', 3.85, .5], ['opasteht', 6.5, .7, { sp: { ...PJB, top: '#7fb59a', top2: '#cfe6d4', pants: '#7fb59a' } }], ['polizistp', 9.2, .7], ['brandtp', 11.35, .5], ['baecker', 14.3, .7, { sp: PJB }], ['kranzp', 15.95, .5], ['n4', 19.4, .7], ['n9', 21.55, .5], ['n2', 24.5, .7], ['n11', 26.65, .5]];
  const OBEN = [['n1', 1.45, .5], ['n3', 4.1, .7], ['n6', 6.25, .5], ['n8', 9.2, .7], ['n5', 11.6, .7], ['n10', 14.05, .5], ['n12', 16.7, .7], ['n7', 19.15, .5], ['n13', 21.8, .7], ['n14', 24.25, .5], ['n15', 26.9, .7]];
  const steher = (k, x0 = -9, x1 = 99) => { for (const [z, L] of [[2.5, OBEN], [0, UNTEN]]) L.forEach(([n, x, y, o = {}], i) => { if (x < x0 || x > x1) return; A(k, n, [x, y, z], -152 - (i % 3) * 5, { ...SCHLAF, phase: i * .7 + z, tilt: [[0, 3 + i % 3], [1.6, 5 + i % 3], [3.2, 3 + i % 3], [4.8, 5 + i % 3]], legs: 'stand', ...o }); });
    H.hund(k, [17.15, .4, 0], 200, { mode: 'schlaf', s: 1.2 }); };
  const BK = { hr: 148, tw: 90, th: 4, leg: 100, arm: [2, 2], aw: 1, lw: .4 }, HK = 1.7 * (104 + 148 * 1.86) / (350 + 148 * 1.86);
  const kopf = (k, o = {}) => H.du(k, [.66, .36, .30], -122, { n: 'du14p', sp: { dims: BK, h: HK * .86, handS: .01, shoeS: .01 }, schatten: 0, dick: .02, tiefe: .06, tilt: -13, look: [-.45, 0], ...o }); // Koerper steckt im Bett, nur der Kopf liegt auf dem Kissen

  // 1 Druckhaus im letzten Abendlicht
  Z(1, 'DH.tot', k => { H.du(k, [1.02, 1.25, 0], 98, { n: 'du14s', kopf: -8, arms: H.HALTEN('L', .45, .6), hold: { L: H.halt('du14s', 'e7_zettelklein') } }); }, { weg: [0, .8, 'lin'], mood: 'spannung' });
  // 2 DU gross, dahinter die Menge, hinten die tuerkise Jacke
  Z([1, 'Hinter'], 'DH.volk', k => { menge(k, {}, { arms: [[0, 'down'], [k.w('Jule'), HOCH]], emo: 'neutral' }); du(k, { look: [-.1, .2] }); }, { weg: [0, .5, 'lin'] });
  // 3 Jules Mund bewegt sich, das Gemurmel frisst alles
  Z([1, 'Bei'], 'DH.volk', k => { k.sfx('rumble', .05, .22); menge(k, { je: (i) => ({ talk: Math.abs(Math.sin(k.t * 7 + i * 2)) * .5 }) }, { arms: HOCH, talk: .15 + Math.abs(Math.sin(k.t * 9)) * .8 }); du(k, { look: [-.5, 0], kopf: -10 }); }, { weg: [.5, .9, 'lin'], cam: [1120, 600, 1.2] });
  // 4 DUs Gesicht geht zu
  Z(2, 'DH.duvorn', k => { menge(k, {}, { arms: HOCH, talk: k.t < .9 ? .2 + Math.abs(Math.sin(k.t * 9)) * .8 : 0, weich: 2.5 }); du(k, { emo: [[0, 'neutral'], [.75, 'deadpan']], look: [[0, -.35, -.05], [.7, -.35, -.05], [1.0, .1, .45]], noblink: true }); }, { weg: .5, scharf: [2.4, 5] });
  // 5 Der Stift setzt an
  const WAND = [1560, 640];
  const zettelWand = (k, p, o = {}) => H.voll(k, 'e7_zettel', { x: WAND[0], y: WAND[1], s: .5, rot: -2, woerter: ['Jule', 'kann', 'mir', 'ab', 'heute', 'wirklich', 'gestohlen', 'bleiben'], p, ...o });
  Z(3, 'DH.schlitz', k => { const a = [k.w('Jule') + .1, k.w('kann') + .1, k.w('mir') + .15, k.w('ab') + .1, k.w('heute') + .15], p = a.map(t => clamp((k.t - t) / .16)); k.sfx('zip', .1, .18); zettelWand(k, [...p, 0, 0, 0]);
    const X = i => WAND[0] - 205 + (i % 4) * 137, Y = i => WAND[1] + 10 + (i > 3 ? 128 : -10); H.voll(k, 'e7_hand', { art: 'stift', wer: 'du', s: .62, x: [[0, X(0) - 30], ...a.map((t, i) => [t + .1, X(i) + 40])], y: [[0, Y(0) + 60], ...a.map((t, i) => [t + .1, Y(i)])] }); }, { weg: .5 });
  // 6 Zettelbild
  Z([3, 'wirklich'], 'DH.schlitz', k => { H.satz(k, 3, { stehen: 5 }); }, { weg: .5, off: -.3 });
  // 7 Acht Finger, Daumen eingeklappt
  Z(4, 'DH.duvorn', k => { menge(k, {}, { arms: 'down' }); du(k, { emo: 'deadpan', look: [0, .35], noblink: true }); const n = [[0, 0], [.1, 0], [.65, 8, 'lin']], y = [[0, 1300], [.3, 740, 'out']]; H.voll(k, 'e7_zaehlhand', { n, daumen: 0, s: .74, x: 1390, y }); }, { weg: [.2, .6, 'lin'], scharf: [2.4, 5] });
  // 8 Alle lesen, alle gucken auf ihre Schuhe
  Z([4, 'Dreitausend'], 'DH.volk', k => { const t = k.w('gesehen') + .35; menge(k, { emo: 'neutral', noblink: true, look: [[0, .1, -.1], [t, .1, -.1], [t + .3, 0, 1]], pitch: [[t, 0], [t + .4, 2.4]] }, { arms: 'down', emo: 'sad', look: [0, .1] }); du(k, { emo: 'deadpan', look: [0, .1], noblink: true }); }, { weg: [.1, .6, 'lin'] });
  // 9 DU wartet, ob jemand etwas sagt
  Z([4, 'keiner'], 'DH.duvorn', k => { menge(k, { emo: 'neutral', look: [0, 1], pitch: 2.4, noblink: true }, { arms: 'down', emo: 'sad' }); du(k, { emo: 'deadpan', look: [[0, 0, .1], [.25, 0, .1], [.5, -.75, 0]], kopf: [[.25, 0], [.7, -14]], noblink: true }); }, { weg: .5, cam: [860, 560, 1.2], scharf: [2.4, 5] });
  // 10 Einwurf
  Z(5, 'DH.schlitz', k => { const t = k.w('ein', 1) - .05, y = [[0, 850], [.2, 850], [t, 490, 'io'], [k.d, 490]]; k.sfx('plopp', t, .3);
    k.screen(c => { const v = T.kf(y, k.t); c.save(); c.beginPath(); c.rect(900, 572, 600, 600); c.clip(); c.translate(1190, v + 20); c.rotate(-.03); c.scale(.36, .36); P.draw(c, 'e7_zettel', { gefaltet: 1 }, k.t); c.restore(); });
    H.voll(k, 'e7_hand', { art: 'halt', wer: 'du', s: .75, x: 1200, y: [[0, 880], [.2, 880], [t, 620, 'io'], [k.d, 620]] }); }, { weg: .5, mood: 'pause' });
  // 11 Schlafenszeit: DU rechts vorn, Papa links hinter DU am Bett, dazwischen die Tuer
  const KDU = [.04, .06, 0], KPA = [-.86, 1.7, 0], STAPEL = { emo: 'tired', noblink: true, schatten: 0, look: [.3, .1] };
  const tuer = (k, u = 1, kr = true) => { if (kr) H.fenster(k, 'kranzp', [.46, 2.86, lerp(1.16, 1.34, u)], -112, STAPEL); H.fenster(k, 'mamap', [.8, 2.74, lerp(.62, .78, u)], -118, STAPEL); H.fenster(k, 'n3', [.36, 2.62, lerp(.0, .14, u)], -112, STAPEL); };
  const papa = (k, o = {}) => A(k, 'papap', KPA, -72, o), dup = (k, o = {}) => H.du(k, KDU, -100, { n: 'du14p', ...o });
  Z(6, 'KZ.e2b1', k => { papa(k, { emo: 'neutral', look: [.5, .1] }); dup(k, { look: [[0, .1, .3], [k.w('Papa') + .3, .1, .3], [k.w('Papa') + .7, -.8, 0]] }); }, { mood: 'schleich', weg: [0, .5, 'lin'] });
  // 12 Papa fluestert, in der Tuer stapeln sich die Gesichter
  Z(7, 'KZ.e2b1', k => { k.sfx('creak', .15, .3); tuer(k, clamp(k.t / .5)); papa(k, { emo: 'neutral', look: [.5, .1], arms: [[0, 'down'], [.3, { L: [.2, .93, 'relax'], R: [-.1, .3, 'palm', 0, 'front', undefined, .6] }]] }); dup(k, { emo: 'deadpan', look: [-.7, 0], noblink: true }); }, { cam: [860, 500, 1.18], weg: [.5, .8, 'lin'] });
  // 13 Herr Kranz: Hut, Leine, winkt dankbar
  Z([7, 'Kranz'], 'KZ.e2b1', k => { tuer(k, 1, false); H.kranz(k, [.46, 2.25, 0], -112, { n: 'kranzp', hund: false, emo: 'smile', noblink: true, arms: { R: [.24, .8, 'grip', 0, 'front'], L: [.1 + .1 * Math.sin(Math.max(0, k.t - .15) * 9), .2, 'open', 0, 'front', undefined, .6] }, tilt: [[0, 0], [.25, 0], [.6, 5]] }); papa(k, { emo: 'neutral', look: [.5, .1], arms: 'down' }); dup(k, { emo: 'deadpan', look: [-.4, 0], noblink: true }); }, { cam: [960, 480, 1.05], weg: .8 });
  // 14 Schnitt durchs Haus
  Z(8, 'HS.du', k => { steher(k, -9, 5); kopf(k, { emo: 'neutral' }); }, { weg: [0, .8, 'lin'] });
  // 15 Ganz draussen
  Z([8, 'Feld'], 'HS.tot', k => { k.sfx('wind', .05, .2); steher(k); kopf(k); }, { weg: [0, .5, 'lin'] });
  // 16 Fahrt an allen vorbei bis zum Hund; steht die letzte halbe Sekunde
  Z([8, 'jeden'], 'HS.zug', k => { k.sfx('snore', .7, .3); k.sfx('snore', 2.3, .3); steher(k); kopf(k); }, { weg: [[0, 0], [3.5, 1, 'sanft']], cam: [[0, 960, 540, 1], [2.9, 960, 540, 1], [3.6, 1080, 640, 1.2]] });
  // 17 Totale
  Z(10, 'HS.tot', k => { steher(k); kopf(k); }, { weg: [.6, 1, 'lin'], cam: [860, 600, 1.15], mood: 'traurig' });
  // 18 DU guckst auf Tapete
  Z([10, 'Und'], 'HS.wand', k => { const g = k.w('guckst'); kopf(k, { emo: [[0, 'neutral'], [g + .3, 'sad']], look: [[0, .1, 0], [g - .1, .1, 0], [g + .4, -.55, 0]], noblink: true }); }, { weg: .5 });
};
