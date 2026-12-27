// abschnitt_D.js – D Der Fremde (Sätze 43–53)
import { kurz, zylinder, verband, anKopf, T, S, hand, fasse, amKopf, erstelleSaboKind, erstelleAceKind, erstelleRuffyKindBerg, erstelleDragon, erstelleKoala, erstelleMarine, erstelleWeltadliger, erstelleRuderboot, erstelleWeltflagge, sabo_orte, berg, muell, meer, marineford, weich, rede, ohneBlessuren, stelle, schattenriss, liegen, tragen, weinen, wasserBand, hintergrundLeute, form, gefuehl, schauZu, kopfPunkt, traenenTropfen } from './besetzung.js';
import { gelaender } from './abschnitt_C.js';

const K = 0.55, V = 0.5, DUNKEL = 0x241c2c;
export const szenen = [
  kurz({ id: 'D01', von: 43, bis: 46, stark: ['tot', 'Hand', 'Umhang', 'Dragon', 'Weltregierung', 'Revolutionsarmee'], ein: { art: 'schub', richtung: 'rechts' } }, (W, b) => {
    const see = W.ort(meer, { zeit: 'abend' }), WL = see.anker.boot[1], lag = W.ort(sabo_orte, { teil: 'lager' }), mf = W.ort(marineford, { teil: 'platz' });
    const dragon = W.f(erstelleDragon, V, 60), sabo = W.f(erstelleSaboKind, 0.5, 63, { hut: false, schatten: false }), m1 = W.f(erstelleMarine, V, 60, { nr: 0 }), m2 = W.f(erstelleMarine, V, 61, { nr: 1 }), koala = W.f(erstelleKoala, 0.42, 58), wa = W.f(erstelleWeltadliger, V, 60, { schatten: false });
    const boot = W.z(stelle(b, erstelleRuderboot, { massstab: 0.95, ebene: 61, zustand: { wasser: 0 } })), hut = zylinder(W, 34), wasser = W.z(wasserBand(b, 66, { x0: -600, x1: 1700, farbe: 0xa8708a })), fahne = W.d(erstelleWeltflagge, 0.8, 40), rel = gelaender(W);
    const plank = W.g(33), pl = [0, 1, 2].map((i) => { const q = form(b.stil, [[-70, -10], [66, -12], [70, 8], [-66, 12]], i % 2 ? 0x7a5430 : 0x5a3c1e, { kontur: 1, ordnung: i }); plank.add(q); return q; });
    const reb = hintergrundLeute(b, [0, 1, 2, 3, 4].map((i) => ({ name: ['koch_a', 'dorf_b', 'koch_b', 'dorf_a', 'dorf_b'][i], x0: 60 + i * 240, y: 455, massstab: 0.36, ebene: 40 + i, steht: true, pose: 'jubeln', seed: 60 + i })));
    const rebAn = (an, t) => reb.leute.forEach((l, i) => { l.fig.wurzel.visible = an; if (an) l.fig.wurzel.position.y = 455 + 16 * Math.abs(Math.sin(t * 5 + i)); });
    const setzB = (x, y, t) => { boot.wurzel.position.set(x, y, 0); boot.zustand.wiegen = t * 1.6; boot.aktualisiere(); };
    const mitLeuten = (an) => (t, I, f) => { reb.zeichne(t); rebAn(an, t); f?.(t, I); };
    const E = [
      { t: T(43), n: 'treibt', o: see, f: [], z: [hut, plank], k: { x: 540, y: 640, zoom: 1.25, fahrt: [0, 40] }, tu(t, I) { hut.position.set(500 + 16 * I.s, 480 + 7 * Math.sin(t * 1.9), 0); hut.rotation.z = 0.12 * Math.sin(t * 1.5); pl.forEach((q, i) => { q.position.set([230, 800, 660][i] + 9 * I.s, [420, 460, 560][i] + 6 * Math.sin(t * 1.6 + i * 2), 0); q.rotation.z = [0.2, -0.15, 0.1][i] + 0.05 * Math.sin(t * 1.3 + i); }); } },
      { t: T(43, 'eine', 0), n: 'hand', o: see, f: [S(dragon, 720, WL + 60, 'ernst', [380, 700], { wind: 0.7 }), S(sabo, 380, WL - 260, 'traurig')], z: [boot, wasser], k: { x: 580, y: 880, zoom: 1.12, fahrt: [0, 20] }, tu(t, I) {
        setzB(720, WL + 40, t); const zug = weich(I.s, 0.9, 2.0); sabo.wurzel.position.y += 130 * zug; dragon.zustand.kapuze = 0; dragon.knochen.bauch.rotation.z += 0.22; dragon.knochen.brust.rotation.z += 0.12; sabo.zustand.lid = 0.02; wasser.zeichne(t, WL + 60);
        const p = amKopf(sabo, 0.75, 0.35); p[1] += 90 * (1 - weich(I.s, 0, 0.6)); fasse(sabo, 'L', p, 1, 'locker'); fasse(dragon, 'R', [p[0] + 8, p[1] + 16], weich(I.s, 0.1, 0.6), 'faust'); } },
      { t: T(44), n: 'traegt', o: see, f: [S(dragon, 560, WL + 70, 'ernst', null, { wind: 0.8 }), S(sabo, 560, WL, 'neutral')], z: [boot, wasser], k: { p: dragon, g: 0.12, tief: 1.2 }, tu(t) { setzB(560, WL + 40, t); wasser.zeichne(t, WL + 60); dragon.zustand.kapuze = 0; tragen(dragon, sabo, { art: 'liegend' }); sabo.zustand.lid = 0.02; } },
      { t: T(45), n: 'dragon', o: lag, leute: true, f: [S(dragon, 540, 380, 'ernst', null, { vorn: 1.6, wind: 0.9 })], k: { a: 0.6 }, tu(t) { dragon.zustand.kapuze = 0; } },
      { t: T(45, 'und', 0), n: 'jagt', o: mf, f: [S(m1, 330, 400, 'wut', [900, 900]), S(m2, 770, 400, 'ernst', [200, 900])], z: [fahne], k: { a: 0.5 }, tu(t) { fahne.halter.position.set(330, 1330, 0); fahne.zustand.wind = t * 4; fahne.neu(); fasse(m1, 'L', [610, 900], 0.9, 'offen'); } },
      { t: T(45, 'Menschen', -0.05), n: 'gesucht', o: lag, f: [S(dragon, 540, 380, 'ernst', null, { wind: 1 })], k: { p: dragon, g: 0.18, tief: 0.2 }, tu() { dragon.zustand.kapuze = 0; } },
      { t: T(46), n: 'armee', o: lag, leute: true, f: [S(dragon, 540, 370, 'ernst', null, { wind: 0.8 }), S(koala, 240, 380, 'ernst')], k: { a: 0.56, auf: [dragon] }, tu(t) { dragon.zustand.kapuze = 0; hand(koala, 'R', -0.75, 0.5, 1, 'faust'); } },
      { t: T(46, 'gegen', 0), n: 'gegen', o: see, f: [S(wa, 540, 520, 'ernst', [200, 300])], z: [rel], k: { p: wa, g: 0.17, tief: 0.6 }, tu(t, I) { rel.position.set(540, 900, 0); hand(wa, 'L', 1.0, -0.8, weich(I.s, 0.1, 0.4), 'offen'); } },
    ];
    for (const e of E) { const f = e.tu, an = !!e.leute; e.tu = (t, I) => mitLeuten(an)(t, I, f); }
    return E;
  }),
  kurz({ id: 'D02', von: 47, bis: 51, stark: ['wachst', 'Ace', 'Ruffy', 'Müllberg', 'weg', 'nicht', 'Dragon'], ein: { art: 'blinzeln' } }, (W) => {
    const z = W.ort(sabo_orte, { teil: 'zelt', zeit: 'nacht', bett: true }), wald = W.ort(berg, { teil: 'lichtung', zeit: 'nachmittag', leute: false }), mb = W.ort(muell, { feuer: 0, zeit: 'abend' });
    const sabo = W.f(erstelleSaboKind, 0.5, 60, { hut: false, schatten: false }), dragon = W.f(erstelleDragon, V, 58), ace = ohneBlessuren(W.f(erstelleAceKind, K, 61)), ruffy = ohneBlessuren(W.f(erstelleRuffyKindBerg, K, 61)), vb = verband(W, 71);
    const VB = () => anKopf(vb, sabo), fern = (f) => (t, I) => schattenriss(f, weich(I.s, 0.35, 0.8), DUNKEL);
    return [
      { t: T(47), n: 'augen', o: z, f: [S(sabo, 830, 610, 'neutral')], z: [vb], k: { x: 330, y: 800, zoom: 2.4 }, tu(t, I) { liegen(sabo, 1, { richtung: -1, natur: 0 }); sabo.zustand.lid = 0.02 + 0.95 * weich(I.s, 0.35, 0.7) * (1 - 0.8 * Math.max(0, Math.sin((I.s - 0.8) * 9)) * (I.s > 0.8 && I.s < 1.15 ? 1 : 0)); }, nach: VB },
      { t: T(47, 'und', 0), n: 'wer', o: z, f: [S(sabo, 500, 530, 'schreck', [900, 900])], z: [vb], k: { p: sabo, g: 0.14, tief: 0.6 }, tu(t, I) { schauZu(sabo, [500 + 500 * Math.sin(I.s * 2.6), 900], 0.9); hand(sabo, 'R', -0.45, 0.2, weich(I.s, 0.2, 0.6), 'offen'); }, nach: VB },
      { t: T(48), n: 'ace', o: wald, f: [S(ace, 540, 300, 'lachen')], k: { p: ace, g: 0.16 }, nach: fern(ace) },
      { t: T(48, 1.05), n: 'ruffy', o: wald, f: [S(ruffy, 540, 300, 'grinsen')], k: { p: ruffy, g: 0.16 }, nach: fern(ruffy) },
      { t: T(48, 'Müllberg', -0.2), n: 'muell', o: mb, f: [], k: { x: 540, y: 1150, zoom: 0.85, fahrt: [30, 0] } },
      { t: T(48, 'alles', -0.05), n: 'weg', o: z, f: [S(sabo, 500, 530, 'traurig', [500, 600])], z: [vb], k: { p: sabo, g: 0.15, tief: 0.6 }, tu() { sabo.zustand.traenen = 0.3; }, nach: VB },
      { t: T(49), n: 'sicher', o: z, f: [S(sabo, 500, 530, 'ernst', dragon), S(dragon, 40, 420, 'ernst', sabo)], z: [vb], k: { x: 430, y: 1000, zoom: 1.0 }, tu() { dragon.zustand.kapuze = 0; }, nach: VB },
      { t: T(50), n: 'fleht', o: z, f: [S(sabo, 500, 530, 'schreck', [40, 1200])], z: [vb], k: { p: sabo, g: 0.18, tief: 0.5 }, tu(t) { rede(sabo, t, 50, { staerke: 1.4 }); sabo.zustand.traenen = 0.8; hand(sabo, 'R', -0.95, -0.7, 1, 'offen'); }, nach: VB },
      { t: T(51), n: 'bleibt', o: z, f: [S(sabo, 500, 530, 'neutral', dragon), S(dragon, 110, 420, 'neutral', sabo)], z: [vb], k: { x: 430, y: 1000, zoom: 1.05, fahrt: [20, 0] }, tu(t, I) { dragon.zustand.kapuze = 0; fasse(dragon, 'L', amKopf(sabo, -0.1, 0.55), weich(I.s, 0.3, 1.0), 'offen'); }, nach: VB },
    ];
  }),
  kurz({ id: 'D03', von: 52, bis: 53, stark: ['weinen', 'nicht'], ein: { art: 'vordergrund', sorte: 'wolke' } }, (W, b) => {
    const kl = W.ort(berg, { teil: 'klippe', leute: false }), lag = W.ort(sabo_orte, { teil: 'lager', zeit: 'nacht' }), ace = ohneBlessuren(W.f(erstelleAceKind, K, 61)), ruffy = ohneBlessuren(W.f(erstelleRuffyKindBerg, K, 62)), sabo = W.f(erstelleSaboKind, K, 62, { hut: false }), tr = traenenTropfen(b, ruffy, { n: 7 });
    const E = [
      { t: T(52), n: 'beide', o: kl, f: [S(ace, 370, 390, 'traurig'), S(ruffy, 680, 380, 'weinen')], k: { a: 0.45, bisHuefte: false }, tu(t) { weinen(ruffy, t, 1); weinen(ace, t, 0.7); fasse(ace, 'L', amKopf(ruffy, -0.45, -0.95), 1, 'offen'); }, nach(t) { tr.zeichne(t, 1); } },
      { t: T(52, 'Jungen', -0.1), n: 'ruffy', o: kl, f: [S(ruffy, 680, 380, 'weinen')], k: { p: ruffy, g: 0.17 }, tu(t) { weinen(ruffy, t, 1); ruffy.zustand.mundAuf = 0.5 + 0.3 * Math.sin(t * 9); }, nach(t) { tr.zeichne(t, 1); } },
      { t: T(53), n: 'feuer', o: lag, f: [S(sabo, 330, 385, 'neutral', [300, 1500])], k: { x: 470, y: 900, zoom: 1.12, fahrt: [0, 60] }, nach(t) { tr.zeichne(t, 0); } },
      { t: T(53, 'nicht', 0), n: 'fragt', o: lag, f: [S(sabo, 330, 385, 'traurig', [600, 1300])], k: { p: sabo, g: 0.17 }, nach(t) { tr.zeichne(t, 0); }, tu(t, I) { hand(sabo, 'R', 0.0, -1.25, weich(I.s, 0.2, 0.7), 'offen'); } },
    ];
    return E;
  }),
];
void gefuehl; void kopfPunkt;
