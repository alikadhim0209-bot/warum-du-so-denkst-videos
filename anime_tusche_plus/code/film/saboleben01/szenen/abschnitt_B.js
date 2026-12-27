// abschnitt_B.js – B Der goldene Käfig (Sätze 8–26)
import { kurz, sack, setzeEbene, T, S, hand, fasse, amKopf, aufrecht, erstelleSaboKind, erstelleAceKind, erstelleRuffyKindBerg, erstelleVater, erstelleHafenpirat, erstelleEisenrohr, erstelleTuchbuendel, erstelleTrinkschale, sabo_orte, berg, muell, gasse, weich, rede, ohneBlessuren, halten, zeigen, jubeln, erschrecken, pose, schauZu, kopfPunkt, handPunkt } from './besetzung.js';

const K = 0.55, V = 0.5;
const kinder = (W) => ({ sabo: W.f(erstelleSaboKind, K, 62), ace: ohneBlessuren(W.f(erstelleAceKind, K, 61)), ruffy: ohneBlessuren(W.f(erstelleRuffyKindBerg, K, 64)) });
const rohr = (f, X, r, w) => { hand(f, X, X === 'R' ? -0.75 : 0.75, -1.2, 1); aufrecht(f, X, r, w); };
export const szenen = [
  kurz({ id: 'B01', von: 8, bis: 11, stark: ['Sabo', 'Adligen', 'keiner', 'Königsfamilie', 'weg'], ein: { art: 'schub', richtung: 'links' } }, (W) => {
    const o = W.ort(sabo_orte, { teil: 'zimmer' }), { sabo, ace, ruffy } = kinder(W), vater = W.f(erstelleVater, V, 58);
    void ace; void ruffy;
    return [
      { t: T(8), n: 'paar', o, f: [S(sabo, 400, 360, 'neutral'), S(vater, 700, 400, 'ernst')], k: { auf: [vater], a: 0.62, x: 560 }, tu() { sabo.zustand.hut = 0; vater.zustand.stock = 1; } },
      { t: T(8, 'Adligen', -0.1), n: 'vater', o, f: [S(vater, 700, 400, 'hohn')], k: { p: vater, g: 0.14 }, tu() { vater.zustand.stock = 1; } },
      { t: T(9), n: 'gross', o, f: [S(sabo, 540, 300, 'neutral', [540, 1500])], k: { x: 540, y: 1150, zoom: 0.82, fahrt: [0, 60] }, tu() { sabo.zustand.hut = 0; } },
      { t: T(9, 'aber'), n: 'allein', o, f: [S(sabo, 540, 300, 'traurig', [900, 900])], k: { p: sabo, g: 0.15 }, tu(t, I) { sabo.zustand.hut = 0; hand(sabo, 'R', -0.35, -1.05, weich(I.s, 0.6, 1.2)); } },
      { t: T(10), n: 'plan', o, f: [S(sabo, 330, 340, 'ernst', vater), S(vater, 720, 400, 'ernst', sabo)], k: { auf: [vater], a: 0.6, x: 540 }, tu(t, I) { sabo.zustand.hut = 0; vater.zustand.stock = 1; hand(vater, 'L', 0.75, -0.7, weich(I.s, 0.3, 0.8), 'offen'); } },
      { t: T(10, 'Du'), n: 'befehl', o, f: [S(vater, 720, 400, 'wut', [300, 800])], k: { p: vater, g: 0.15 }, tu(t, I) { vater.zustand.stock = 1; hand(vater, 'L', 0.85, -0.7 + 0.07 * Math.sin(t * 6), weich(I.s, 0, 0.35), 'offen'); } },
      { t: T(10, 'Königsfamilie'), n: 'trotz', o, f: [S(sabo, 330, 340, 'ernst', [900, 1000])], k: { p: sabo, g: 0.15 }, tu(t, I) { sabo.zustand.hut = 0; sabo.zustand.dreh = 0.14 * Math.sin(I.s * 7) * (1 - weich(I.s, 1.0, 1.4)); hand(sabo, 'L', 0.47, -1.75, 1); hand(sabo, 'R', -0.47, -1.75, 1); } },
      { t: T(11), n: 'weg', o, f: [S(sabo, 330, 330, 'ernst', null, { renn: [160, 1300] }), S(vater, 120, 400, 'schreck', [900, 700])], k: { x: 640, y: 880, zoom: 1.12, fahrt: [150, 0] }, tu(t, I) { sabo.zustand.hut = 1; hand(vater, 'L', 1.0, -0.8, weich(I.s, 0.1, 0.4), 'offen'); } },
    ];
  }),
  kurz({ id: 'B02', von: 12, bis: 15, stark: ['reichsten', 'Müllberg', 'Sommersprossen', 'Ace', 'Piratenschiff'], ein: { art: 'vordergrund', sorte: 'wolke' } }, (W) => {
    const haus = W.ort(sabo_orte, { teil: 'zimmer' }), m = W.ort(muell, { feuer: 0, zeit: 'abend' }), g = W.ort(gasse, { teil: 'gasse', leute: false }), baum = W.ort(berg, { teil: 'baumhaus', leute: false });
    const { sabo, ace } = kinder(W), r1 = W.d(erstelleEisenrohr, 0.34, 65), r2 = W.d(erstelleEisenrohr, 0.34, 66), beutel = sack(W, 66, 0.8), pirat = W.f(erstelleHafenpirat, V, 56, { nr: 1 }), L = baum.anker.baumloch;
    return [
      { t: T(12), n: 'reich', o: haus, f: [], k: { x: 540, y: 1250, zoom: 1.5, fahrt: [0, -90] } },
      { t: T(12, 'dreckigsten', -0.2), n: 'muell', o: m, f: [S(sabo, 300, 400, 'schreck', [900, 1200], { geh: [180, 420] })], k: { x: 540, y: 1100, zoom: 0.78, fahrt: [40, 0] } },
      { t: T(13), n: 'trifft', o: m, f: [S(sabo, 330, 390, 'neutral', ace), S(ace, 740, 400, 'wut', sabo)], z: [r1], k: { a: 0.45 }, tu(t, I) { rohr(ace, 'L', r1, 1.2 + 0.1 * Math.sin(t * 3)); hand(ace, 'R', -0.6, -1.5, 1); void I; } },
      { t: T(13, 'mit'), n: 'gesicht', o: m, f: [S(ace, 740, 400, 'ernst', [300, 700])], k: { p: ace, g: 0.2, tief: 0.2 }, tu() { ace.zustand.braue.zorn = 0.9; } },
      { t: T(14), n: 'ace', o: m, f: [S(sabo, 400, 390, 'lachen', ace), S(ace, 690, 400, 'grinsen', sabo)], k: { a: 0.55, bisHuefte: true }, tu(t, I) { const k = weich(I.s, 0.2, 0.6), p = [545, 690]; fasse(sabo, 'L', [p[0] - 14, p[1]], k); fasse(ace, 'R', [p[0] + 14, p[1]], k); } },
      { t: T(15), n: 'klau', o: g, f: [S(sabo, 0, 380, 'lachen', null, { renn: [-120, 900] }), S(ace, 0, 400, 'grinsen', null, { renn: [160, 1180] })], z: [beutel], k: { x: 480, y: 830, zoom: 1.05, fahrt: [520, 0] }, tu() { hand(ace, 'L', 0.35, -1.35, 1); aufrecht(ace, 'L', beutel); } },
      { t: T(15, 'kämpft', -0.15), n: 'kampf', o: m, f: [S(sabo, 420, 390, 'ernst', [-200, 800]), S(ace, 680, 400, 'wut', [1300, 800])], z: [r1, r2], k: { a: 0.55, bisHuefte: true }, tu(t) { rohr(ace, 'L', r1, 1.0 + 0.5 * Math.sin(t * 8)); rohr(sabo, 'R', r2, 2.1 + 0.5 * Math.sin(t * 8 + 1)); } },
      { t: T(15, 'spart', -0.1), n: 'spart', o: baum, f: [S(sabo, L[0] - 210, 400, 'lachen', [L[0], L[1]]), S(ace, L[0] + 230, 400, 'grinsen', [L[0], L[1]])], z: [beutel], k: { a: 0.5 }, tu(t, I) { const k = weich(I.s, 0.2, 1.1); fasse(sabo, 'L', [L[0] - 90 + 60 * k, L[1] - 120 + 110 * k], 1); aufrecht(sabo, 'L', beutel); hand(ace, 'R', -0.6, -1.3, 1); } },
    ].map((e) => (void pirat, e));
  }),
  kurz({ id: 'B03', von: 16, bis: 17, stark: ['verschweigst', 'Ruffy', 'Strohhut'], ein: { art: 'schub', richtung: 'runter' } }, (W) => {
    const baum = W.ort(berg, { teil: 'wald', zeit: 'nachmittag', leute: false }), { sabo, ace, ruffy } = kinder(W);
    return [
      { t: T(16), n: 'fragt', o: baum, f: [S(sabo, 400, 390, 'neutral', [100, 700]), S(ace, 700, 400, 'neutral', sabo)], k: { a: 0.52, bisHuefte: true }, tu(t, I) { hand(ace, 'R', -0.75, -0.9, weich(I.s, 0.2, 0.6), 'offen'); } },
      { t: T(16, 'woher', -0.1), n: 'luegt', o: baum, f: [S(sabo, 400, 390, 'ernst', [60, 600])], k: { p: sabo, g: 0.17, dx: -50 }, tu(t, I) { hand(sabo, 'R', -0.42, 0.42, weich(I.s, 0.1, 0.5), 'faust'); } },
      { t: T(17), n: 'kommt', o: baum, f: [S(sabo, 700, 390, 'neutral', ruffy), S(ace, 960, 400, 'ernst', ruffy), S(ruffy, 0, 385, 'lachen', null, { renn: [-160, 400, 0, 1.25] })], k: { x: 600, y: 800, zoom: 1.12 } },
      { t: T(17, 'Kleine', -0.15), n: 'ruffy', o: baum, f: [S(ruffy, 400, 385, 'grinsen')], k: { p: ruffy, g: 0.16 }, tu(t, I) { hand(ruffy, 'L', 0.5, 0.42, weich(I.s, 0.3, 0.7), 'faust'); } },
    ];
  }),
  kurz({ id: 'B04', von: 18, bis: 23, stark: ['Namen', 'Vater', 'gehört', 'Adliger', 'Angst'], ein: { art: 'vordergrund', sorte: 'mantel' } }, (W) => {
    const g = W.ort(gasse, { teil: 'gasse', leute: false }), wald = W.ort(berg, { teil: 'lichtung', zeit: 'abend', leute: false }), { sabo, ace, ruffy } = kinder(W), vater = W.f(erstelleVater, V, 57);
    const still = () => { vater.zustand.stock = 1; };
    return [
      { t: T(18), n: 'gehen', o: g, f: [S(sabo, 0, 390, 'lachen', null, { geh: [330, 520] }), S(ace, 0, 400, 'grinsen', null, { geh: [80, 270] }), S(ruffy, 0, 380, 'grinsen', null, { geh: [580, 770] })], k: { x: 480, y: 800, zoom: 1.12, fahrt: [90, 0] } },
      { t: T(18, 'ruft', 0.5), n: 'ruft', o: g, f: [S(vater, 900, 410, 'wut', [300, 800])], k: { p: vater, g: 0.13, tief: 0.8 }, tu(t, I) { still(); vater.zustand.mundAuf = 0.6 * Math.max(0, Math.sin(I.s * 8)) * (1 - weich(I.s, 1, 1.3)); hand(vater, 'L', 0.9, -0.3, weich(I.s, 0, 0.3), 'offen'); } },
      { t: T(18, 'deinen', -0.05), n: 'schreck', o: g, f: [S(sabo, 520, 390, 'schreck', [1200, 900])], k: { p: sabo, g: 0.17 }, tu(t, I) { erschrecken(sabo, t, I.t0 + 0.12, { von: [1200, 900], staerke: 0.7, rest: 0.3 }); } },
      { t: T(19), n: 'vater', o: g, f: [S(vater, 0, 410, 'ernst', sabo, { geh: [1100, 860] }), S(sabo, 440, 390, 'schreck', vater)], k: { x: 640, y: 850, zoom: 1.1 } },
      { t: T(20), n: 'rennt', o: g, f: [S(sabo, 0, 380, 'schreck', null, { renn: [420, -700] }), S(vater, 860, 410, 'wut', [0, 700])], k: { x: 380, y: 830, zoom: 1.05, fahrt: [-160, 0] }, tu(t, I) { still(); hand(vater, 'R', -1.1, -0.9, weich(I.s, 0.05, 0.35), 'offen'); } },
      { t: T(20, 'aber', -0.05), n: 'beide', o: g, f: [S(ace, 330, 400, 'schreck', [900, 900]), S(ruffy, 620, 385, 'schreck', ace)], k: { a: 0.55, bisHuefte: true } },
      { t: T(21), n: 'gibtzu', o: wald, f: [S(sabo, 540, 300, 'traurig', [540, 420]), S(ace, 240, 340, 'ernst', sabo), S(ruffy, 850, 330, 'neutral', sabo)], k: { a: 0.48 }, tu(t) { sabo.knochen.kopf.rotation.z += 0.08; sabo.zustand.hut = 1; hand(sabo, 'R', -0.72, -2.0, 1); hand(sabo, 'L', 0.72, -2.0, 1); void t; } },
      { t: T(21, 'bist', -0.22), n: 'scham', o: wald, f: [S(sabo, 540, 300, 'traurig', [420, 500])], k: { p: sabo, g: 0.17 }, tu() { sabo.zustand.traenen = 0.35; hand(sabo, 'R', -0.72, -2.0, 1); hand(sabo, 'L', 0.72, -2.0, 1); } },
      { t: T(22), n: 'naund', o: wald, f: [S(ruffy, 900, 390, 'neutral', [500, 800])], k: { p: ruffy, g: 0.18 }, tu(t, I) { rede(ruffy, t, 22); hand(ruffy, 'R', -0.18, -0.25, weich(I.s, 0.0, 0.2) * (1 - weich(I.s, 0.8, 1.05)), 'locker'); } },
      { t: T(23), n: 'staunt', o: wald, f: [S(sabo, 540, 300, 'schreck', [900, 800])], k: { p: sabo, g: 0.17 }, tu() { sabo.zustand.traenen = 0.35; } },
      { t: T(23, 'größte', 0.1), n: 'froh', o: wald, f: [S(sabo, 540, 300, 'lachen'), S(ace, 290, 320, 'grinsen', sabo), S(ruffy, 800, 310, 'grinsen', sabo)], k: { a: 0.52 }, tu(t, I) { const k = weich(I.s, 0.1, 0.6); fasse(ace, 'L', amKopf(sabo, -0.42, -0.9), k, 'offen'); jubeln(ruffy, t, weich(I.s, 0.2, 0.6)); } },
    ];
  }),
  kurz({ id: 'B05', von: 24, bis: 26, stark: ['drei', 'Sake', 'Brüder', 'Band', 'Versprechen'], ein: { art: 'wirbel', farbe: 0xe8b45a } }, (W) => {
    const wald = W.ort(berg, { teil: 'lichtung', zeit: 'nachmittag', leute: false }), ST = wald.anker.stumpf_oben, { sabo, ace, ruffy } = kinder(W), sch = [66, 30, 67].map((e) => W.d(erstelleTrinkschale, 0.16, e));
    const L = [[sabo, 'L', -250, -10], [ace, 'R', 0, 30], [ruffy, 'R', 250, -10]], da = (g) => L.map(([f, , dx, dy]) => S(f, ST[0] + dx, 400 + dy, g, [ST[0], 800])), x0 = setzeEbene(ace, 29); void x0;
    const ebeneS = (s, nr) => s.halter.traverse((o) => { if (o.isGroup || o === s.halter) o.renderOrder = nr; });   // mittlere Schale: am Stumpf vorn, in Aces Hand hinter dem Stumpf
    const nimm = (hy, hx = 0.45) => L.forEach(([f, X], i) => { if (i === 1) ebeneS(sch[1], 30); hand(f, X, X === 'L' ? hx : -hx, hy, 1); aufrecht(f, X, sch[i]); });
    return [
      { t: T(24), n: 'schalen', o: wald, f: [], z: sch, k: { x: ST[0], y: 610, zoom: 2.4, fahrt: [0, 20] }, utFrei: true, tu(t) { sch.forEach((s, i) => { if (i === 1) ebeneS(s, 68); s.halter.position.set(ST[0] + (i - 1) * 118, ST[1] + [2, -34, 2][i], 0); s.halter.rotation.z = 0; s.zustand.fuell = Math.min(1, Math.max(0, (t - T(24) - 0.1 - i * 0.3) * 2.4)); s.neu(); }); } },
      { t: T(24, 'Sake'), n: 'trinken', o: wald, f: da('neutral'), z: sch, k: { a: 0.5 }, tu(t, I) { nimm(-1.2 + 0.72 * weich(I.s, 0.2, 0.7), 0.45 - 0.33 * weich(I.s, 0.2, 0.7)); } },
      { t: T(24, 'jetzt', 0.1), n: 'brueder', o: wald, f: da('lachen'), z: sch, k: { a: 0.52 }, tu() { nimm(-0.95, 0.7); } },
      { t: T(25), n: 'schwur', o: wald, f: [S(sabo, ST[0] - 250, 390, 'neutral', [800, 900])], z: [sch[0]], k: { p: sabo, g: 0.16 }, tu(t) { rede(sabo, t, 25); hand(sabo, 'L', 0.75, -1.1, 1); aufrecht(sabo, 'L', sch[0]); } },
      { t: T(25, 'dieses', -0.05), n: 'band', o: wald, f: da('lachen'), z: sch, k: { a: 0.55 }, tu(t) { rede(sabo, t, 25); nimm(-1.0, 0.6); } },
      { t: T(26), n: 'stoss', o: wald, f: da('lachen'), z: sch, k: { x: ST[0], y: 860, zoom: 1.75 }, tu(t, I) { const k = weich(I.s, 0, 0.35); L.forEach(([f, X], i) => { fasse(f, X, [ST[0] + [-64, 0, 64][i], 770 + [0, 30, 0][i] + 4 * Math.sin(t * 3)], k); aufrecht(f, X, sch[i]); }); } },
    ];
  }),
];
void halten; void zeigen; void pose; void schauZu; void kopfPunkt; void handPunkt; void amKopf;
