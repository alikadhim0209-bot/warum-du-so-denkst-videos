// abschnitt_A.js – A Die Zeitung (Sätze 1–7)
import { kurz, aufrecht, T, S, hand, fasse, liest, erstelleSabo, erstelleKoala, erstelleSaboKind, erstelleAceKind, erstelleRuffyKindBerg, erstelleAceZeitung, erstelleTrinkschale, sabo_orte, berg, weich, rede, knieSitz, liegen, schattenriss, ohneBlessuren, figur, ruhe, fertig, kopfPunkt, halten, schauZu } from './besetzung.js';

const hebe = (s) => -1.6 + 0.7 * weich(s, 0.1, 0.7), DUNKEL = 0x241c2c;
export const szenen = [
  kurz({ id: 'A01', von: 1, bis: 3, stark: ['Zeitung', 'schreiend', 'Fieber'], ein: { art: 'iris' } }, (W) => {
    const tag = W.ort(sabo_orte, { teil: 'zelt', tisch: true }), nacht = W.ort(sabo_orte, { teil: 'zelt', zeit: 'nacht', bett: true });
    const sabo = W.f(erstelleSabo, 0.5, 60), krank = W.f(erstelleSabo, 0.42, 60, { hut: false, schatten: false }), koala = W.f(erstelleKoala, 0.5, 62);
    const z = W.d(erstelleAceZeitung, 0.46, 70, { punkt: 'mitte' });
    const bett = () => { liegen(krank, 1, { richtung: -1, natur: 0 }); krank.zustand.lid = 0.02; };
    return [
      { t: T(1), n: 'liest', o: tag, f: [S(sabo, 540, 400, 'neutral'), S(koala, 930, 400, 'froh', sabo)], z: [z], k: { p: sabo, g: 0.115, tief: 1.3 }, tu(t) { liest(sabo, z, t); } },
      { t: T(1, 'Tod'), n: 'blatt', o: tag, f: [S(sabo, 540, 400, 'ernst')], z: [z], k: { x: 540, y: 860, zoom: 3.1, fahrt: [0, 24] }, utFrei: true, tu(t, I) { liest(sabo, z, t, { zittern: weich(I.s, 0.5, 1.4) }); } },
      { t: T(1, 'brichst'), n: 'schreit', o: tag, f: [S(sabo, 540, 400, 'schrei'), S(koala, 930, 400, 'schreck', sabo)], z: [], k: { p: sabo, g: 0.12, tief: 0.9 }, tu(t, I) {
        const k = weich(I.s, 0, 0.22), sink = weich(I.s, 0.55, 1.6); knieSitz(sabo, sink * 0.75, { hoch: 0.8 }); hand(sabo, 'R', -0.5, 0.05, k, 'offen'); hand(sabo, 'L', 0.5, 0.05, k, 'offen');
        sabo.zustand.mundAuf = 0.9 * k; sabo.zustand.traenen = 0.6; sabo.zustand.dreh = 0.12 * Math.sin(t * 17) * k; hand(koala, 'R', -0.25, -0.75, weich(I.s, 0.25, 0.6), 'offen'); } },
      { t: T(2), n: 'fieber', o: nacht, f: [S(krank, 960, 596, 'traurig'), S(koala, 60, 400, 'traurig')], k: { x: 470, y: 960, zoom: 1.12, fahrt: [30, 0] }, tu(t) { bett(); const k = kopfPunkt(krank); schauZu(koala, k, 0.9); fasse(koala, 'L', [k[0] - 20, k[1] + 40], 1, 'offen'); krank.zustand.mundAuf = 0.12 + 0.1 * Math.sin(t * 3.4); } },
      { t: T(3), n: 'koala', o: nacht, f: [S(krank, 960, 596, 'traurig'), S(koala, 60, 400, 'traurig')], k: { p: koala, g: 0.15 }, tu(t) { bett(); rede(koala, t, 3, { geste: 'R' }); koala.zustand.braue.hoch = 0.5; } },
    ];
  }),
  kurz({ id: 'A02', von: 4, bis: 7, stark: ['vergessen', 'zehn', 'Versprechen', 'Merk'], ein: { art: 'vordergrund', sorte: 'zeitung' } }, (W) => {
    const nacht = W.ort(sabo_orte, { teil: 'zelt', zeit: 'nacht', bett: true }), wald = W.ort(berg, { teil: 'lichtung', zeit: 'abend', leute: false }), ST = wald.anker.stumpf_oben;
    const krank = W.f(erstelleSabo, 0.42, 60, { hut: false, schatten: false }), z = W.d(erstelleAceZeitung, 0.62, 78, { punkt: 'mitte' });
    const kind = [[erstelleAceKind, 0, 30, 29], [erstelleSaboKind, -250, -10, 62], [erstelleRuffyKindBerg, 250, -10, 63]].map(([e, dx, dy, eb]) => { const f = W.f(e, 0.55, eb); if (e !== erstelleSaboKind) ohneBlessuren(f); return { f, dx, dy }; });
    const schale = [30, 64, 65].map((eb) => W.d(erstelleTrinkschale, 0.13, eb));
    const erinnerung = W.bild(berg, { teil: 'lichtung', zeit: 'nachmittag', leute: false }, (i, ort) => { const s = ort.anker.stumpf, L = [[erstelleAceKind, 0, 30, 56], [erstelleSaboKind, -300, -6, 60], [erstelleRuffyKindBerg, 300, -6, 61]].map(([e, dx, dy, eb], n) => figur(i, e, { x: s[0] + dx, y: s[1] + dy, massstab: 0.5, ebene: eb, name: 'k' + n }));
      return { kam: [s[0], s[1] + 330, 0.9], mal(t) { L.forEach((f, n) => { ruhe(f, t, { seed: 5 + n }); fertig(f); schattenriss(f, 1, DUNKEL); }); } }; });
    const lieg = () => { liegen(krank, 1, { richtung: -1, natur: 0 }); krank.zustand.lid = 0.02; };
    const da = () => kind.map((q) => S(q.f, ST[0] + q.dx, 400 + q.dy)), dunkel = () => kind.forEach((q) => schattenriss(q.f, 1, DUNKEL)), Xi = (i) => (i === 1 ? 'L' : 'R');
    return [
      { t: T(4), n: 'foto', o: nacht, f: [], z: [z], k: { x: 540, y: 1010, zoom: 1.95, fahrt: [0, 30] }, utFrei: true, tu(t) { z.halter.position.set(540, 1000, 0); z.zustand.rot = 0.05 + 0.02 * Math.sin(t * 2); z.neu(); } },
      { t: T(5), n: 'gesicht', o: nacht, f: [S(krank, 960, 596, 'traurig')], k: { x: 300, y: 800, zoom: 2.3, fahrt: [14, 0] }, tu(t) { lieg(); krank.zustand.mundAuf = 0.1 + 0.08 * Math.sin(t * 3.4); krank.zustand.traenen = 0.4; } },
      { t: T(6), n: 'luecke', o: nacht, f: [S(krank, 960, 596, 'traurig')], k: { x: 470, y: 1040, zoom: 1.12 }, tu: lieg, nach(t, I) { erinnerung.zeichne(t, weich(I.s, 0.3, 1.0), [560, 1330], kopfPunkt(krank)); } },
      { t: T(6, 'zehn'), n: 'schatten', o: wald, f: da(), k: { a: 0.42 }, nach: dunkel },
      { t: T(7), n: 'schalen', o: wald, f: da(), z: schale, k: { a: 0.5 }, tu(t, I) { kind.forEach((q, i) => { hand(q.f, Xi(i), i === 1 ? 0.55 : -0.55, hebe(I.s)); aufrecht(q.f, Xi(i), schale[i]); }); }, nach: dunkel },
      { t: T(7, 'Versprechen'), n: 'zusammen', o: wald, f: da(), z: schale, k: { x: ST[0], y: 830, zoom: 2.3 }, utFrei: true, tu(t, I) { const k = weich(I.s, 0, 0.35); kind.forEach((q, i) => { fasse(q.f, Xi(i), [ST[0] + [0, -62, 62][i], 780 + [46, 0, 0][i] + 5 * Math.sin(t * 3)], k); aufrecht(q.f, Xi(i), schale[i]); }); }, nach: dunkel },
      { t: T(7, 'Merk'), n: 'merk', o: nacht, f: [S(krank, 960, 596, 'traurig')], k: { x: 300, y: 800, zoom: 2.5 }, tu(t, I) { lieg(); krank.zustand.lid = 0.02 + 0.5 * weich(I.s, 0.3, 0.8); } },
    ];
  }),
];
