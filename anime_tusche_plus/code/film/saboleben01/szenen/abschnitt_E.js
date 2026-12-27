// abschnitt_E.js – E Die Klaue (Sätze 54–64)
import { kurz, klaue, pfahl, saebel, schattenriss, T, S, hand, fasse, amKopf, aufrecht, erstelleSabo, erstelleSaboKind, erstelleKoala, erstelleDragon, erstelleMarine, erstelleEisenrohr, sabo_orte, kerker, berg, weich, klemme, schlag, hinfallen, erschrecken, jubeln, hintergrundLeute, kette, brocken, handPunkt, figur, ruhe, fertig, kopfPunkt } from './besetzung.js';

const V = 0.5, K = 0.55, DUNKEL = 0x241c2c;
export const szenen = [
  kurz({ id: 'E01', von: 54, bis: 57, stark: ['Rebellen', 'Händen', 'Klaue', 'Drachen', 'Papier'], ein: { art: 'schub', richtung: 'links' } }, (W) => {
    const lag = W.ort(sabo_orte, { teil: 'lager' }), kind = W.f(erstelleSaboKind, K, 62), sabo = W.f(erstelleSabo, V, 62), dragon = W.f(erstelleDragon, V, 56), marine = W.f(erstelleMarine, V, 60, { nr: 0 });
    const rohr = W.d(erstelleEisenrohr, 0.34, 64), pf = pfahl(W), kl = klaue(W), sb = saebel(W, 68, 330);
    const pfSteh = (t, t0) => { const u = t - t0; pf.position.set(690, 385, 0); pf.rotation.z = u > 0 ? -0.07 * Math.exp(-5 * u) * Math.cos(u * 26) : 0; };
    const kralle = (f, X, w, s, k) => { const p = handPunkt(f, X); kl.setze(p[0], p[1], w, s, k); };
    const tGriff = T(57, 'Schwerter', 0.05), tBruch = T(57, 'Papier', -0.05);
    return [
      { t: T(54), n: 'rebellen', o: lag, f: [S(kind, 0, 385, 'neutral', dragon, { geh: [260, 470] }), S(dragon, 800, 410, 'ernst', kind, { wind: 0.7 })], k: { auf: [dragon], a: 0.58, x: 560 }, tu() { dragon.zustand.kapuze = 0; } },
      { t: T(55), n: 'rohr', o: lag, f: [S(kind, 430, 380, 'wut', [800, 850])], z: [rohr, pf], k: { x: 560, y: 830, zoom: 1.2 }, tu(t, I) { const u = (I.s % 0.95) / 0.95, h = weich(u, 0.3, 0.55) * (1 - weich(u, 0.62, 1)); pfSteh(t, I.t0 + Math.floor(I.s / 0.95) * 0.95 + 0.52); hand(kind, 'L', 0.5 + 0.35 * h, -0.25 - 0.85 * h, 1); aufrecht(kind, 'L', rohr, 0.35 - 1.5 * h); } },
      { t: T(55, 'mit', 0.7), n: 'faust', o: lag, f: [S(kind, 470, 380, 'wut', [800, 850])], z: [pf], k: { x: 560, y: 830, zoom: 1.25 }, tu(t, I) { schlag(kind, t, I.t0 + 0.1, { seite: 'L', ziel: [655, 740] }); pfSteh(t, I.t0 + 0.32); } },
      { t: T(56), n: 'gross', o: lag, f: [S(sabo, 440, 380, 'ernst', [800, 900], { wind: 0.8 })], z: [pf], k: { x: 560, y: 900, zoom: 1.12 }, tu(t, I) { schlag(sabo, t, I.t0 + 0.05, { seite: 'L', ziel: [655, 800] }); pfSteh(t, I.t0 + 0.28); } },
      { t: T(56, 'Klaue', -0.15), n: 'klaue', o: lag, f: [S(sabo, 540, 380, 'ernst', null, { wind: 0.8 })], z: [kl], k: { p: sabo, g: 0.17, tief: 0.5 }, tu(t, I) { hand(sabo, 'R', -0.75, -0.55, weich(I.s, 0, 0.3), 'faust'); }, nach(t, I) { kralle(sabo, 'R', 0.1, 0.95, weich(I.s, 0.3, 0.8) * 0.6 + 0.03 * Math.sin(t * 20)); } },
      { t: T(57), n: 'schwert', o: lag, f: [S(sabo, 330, 390, 'ernst', marine, { wind: 0.6 }), S(marine, 800, 400, 'wut', sabo)], z: [kl, sb], k: { a: 0.6, auf: [sabo], x: 560 }, tu(t, I) { const st = weich(I.s, 0.2, 0.75); marine.zustand.waffe = 'keine'; fasse(marine, 'R', [730 - 70 * st, 905], 1); const p = [470, 912]; fasse(sabo, 'L', p, weich(I.s, 0.4, 0.8)); }, nach(t, I) { const p = handPunkt(marine, 'R'); sb.setze(p[0], p[1], Math.PI / 2, 0.62, -1); kralle(sabo, 'L', -0.9, 0.55, weich(I.s, 0.75, 0.95)); } },
      { t: tGriff + 0.35, n: 'bricht', o: lag, f: [S(sabo, 330, 390, 'ernst', marine, { wind: 0.6 }), S(marine, 800, 400, t2(tBruch), sabo)], z: [kl, sb], k: { x: 560, y: 960, zoom: 1.9 }, tu(t) { marine.zustand.waffe = 'keine'; fasse(marine, 'R', [660, 905], 1); fasse(sabo, 'L', [470, 912], 1); if (t > tBruch) erschrecken(marine, t, tBruch, { von: [330, 900], staerke: 0.6, rest: 0.3 }); }, nach(t) { const p = handPunkt(marine, 'R'); sb.setze(p[0], p[1], Math.PI / 2, 0.62, t - tBruch); kralle(sabo, 'L', -0.9, 0.55, 0.8 + 0.4 * weich(t, tBruch - 0.05, tBruch + 0.08)); } },
    ];
  }),
  kurz({ id: 'E02', von: 58, bis: 60, stark: ['Koala', 'Sklavin', 'Weltadligen', 'schimpft', 'wartest'], ein: { art: 'vordergrund', sorte: 'mantel' } }, (W, b) => {
    const lag = W.ort(sabo_orte, { teil: 'lager' }), ker = W.ort(kerker, { gitter: true }), sabo = W.f(erstelleSabo, V, 60), koala = W.f(erstelleKoala, V, 62), marine = W.f(erstelleMarine, V, 58, { nr: 1 }), klein = [300, 560, 800].map((x, i) => W.f(erstelleKoala, 0.33, 40 + i));
    void b;
    return [
      { t: T(58), n: 'seite', o: lag, f: [S(sabo, 360, 380, 'ernst', [1200, 900], { wind: 0.7 }), S(koala, 680, 390, 'ernst', [1200, 900])], k: { a: 0.55 }, tu(t, I) { const k = weich(I.s, 0, 0.35); for (const f of [sabo, koala]) { hand(f, 'R', -0.45, -1.15, k); hand(f, 'L', 0.75, -0.75, k); } } },
      { t: T(58, 'kämpft', 0.05), n: 'schlag', o: lag, f: [S(koala, 420, 390, 'wut', marine), S(marine, 740, 400, 'schreck', koala)], k: { a: 0.6, auf: [koala], x: 570 }, tu(t, I) { marine.zustand.waffe = 'keine'; schlag(koala, t, I.t0 + 0.08, { seite: 'L', ziel: amKopf(marine, -0.1, -1.4) }); if (I.s > 0.42) hinfallen(marine, t, I.t0 + 0.42); } },
      { t: T(59), n: 'kind', o: ker, f: klein.map((f, i) => S(f, [300, 560, 800][i], 335, 'traurig')), k: { x: 550, y: 760, zoom: 1.15, fahrt: [0, 40] }, tu() { klein.forEach((f) => { f.knochen.kopf.rotation.z += 0.12; }); }, nach() { klein.forEach((f) => schattenriss(f, 1, DUNKEL)); } },
      { t: T(59, 'der', -0.1), n: 'koala', o: lag, f: [S(koala, 540, 390, 'ernst', [300, 700])], k: { p: koala, g: 0.17 }, tu(t, I) { hand(koala, 'R', 0.05, -1.25, weich(I.s, 0.2, 0.6)); } },
      { t: T(60), n: 'weiss', o: lag, f: [S(koala, 640, 390, 'ernst', sabo), S(sabo, 320, 380, 'neutral', koala, { wind: 0.5 })], k: { a: 0.6, bisHuefte: true } },
      { t: T(60, 'schimpft', -0.1), n: 'schimpft', o: lag, f: [S(koala, 660, 390, 'wut', sabo), S(sabo, 330, 380, 'lachen', koala, { wind: 0.5 })], k: { a: 0.62, bisHuefte: true }, tu(t, I) { koala.zustand.mundAuf = 0.25 + 0.4 * Math.max(0, Math.sin(t * 11)); hand(koala, 'R', -0.85, -0.45 + 0.1 * Math.sin(t * 9), weich(I.s, 0, 0.25)); hand(koala, 'L', 0.5, -1.7, 1); hand(sabo, 'R', -0.55, 0.15, weich(I.s, 0.4, 0.8), 'offen'); } },
      { t: T(60, 'weil', 0.1), n: 'rennt', o: lag, f: [S(sabo, 0, 380, 'lachen', null, { renn: [380, -760], wind: 1 }), S(koala, 760, 390, 'schreck', [0, 900])], k: { x: 480, y: 830, zoom: 1.02, fahrt: [-60, 0] }, tu(t, I) { hand(koala, 'R', -0.95, -0.5, weich(I.s, 0.3, 0.6), 'offen'); if (I.s > 1.2) koala.zustand.braue.zorn = 0.8; } },
    ];
  }),
  kurz({ id: 'E03', von: 61, bis: 64, stark: ['befreit', 'höher', 'Dragon', 'zweite', 'Geschichte'], ein: { art: 'schub', richtung: 'hoch' } }, (W, b) => {
    const ker = W.ort(kerker, { ohneGitter: true }), lag = W.ort(sabo_orte, { teil: 'lager' }), nacht = W.ort(sabo_orte, { teil: 'lager', zeit: 'nacht' }), sabo = W.f(erstelleSabo, V, 62), dragon = W.f(erstelleDragon, V, 56), kl = klaue(W);
    const ke = kette(b, 66, 14); W.z(ke); const tB = T(61, 'befreit', 0.35), br = brocken(b, { n: 9, t0: tB, x: 540, y: 900, breite: 120, hoch: 420, farbe: 0x7d828c, groesse: 17, seed: 4, boden: 340, ebene: 72 }); W.z(br);
    const leute = hintergrundLeute(b, [0, 1, 2, 3].map((i) => ({ name: ['dorf_a', 'koch_b', 'dorf_b', 'koch_a'][i], x0: [180, 390, 690, 900][i], y: 350, massstab: 0.46, ebene: 44 + i, steht: true, pose: 'jubeln', seed: 80 + i })));
    const erin = W.bild(berg, { teil: 'lichtung', zeit: 'abend', leute: false }, (i, ort) => { const s = ort.anker.stumpf, L = [-300, 0, 300].map((dx, n) => figur(i, erstelleSaboKind, { x: s[0] + dx, y: s[1] + (n === 1 ? 30 : -6), massstab: 0.5, ebene: 56 + n, name: 'e' + n, hut: n === 0 })); return { kam: [s[0], s[1] + 330, 0.9], mal(t) { L.forEach((f, n) => { ruhe(f, t, { seed: 5 + n }); fertig(f); schattenriss(f, 1, DUNKEL); }); } }; });
    const E = [
      { t: T(61), n: 'kette', o: ker, f: [S(sabo, 540, 335, 'ernst', [540, 880])], z: [ke, br, kl], k: { x: 540, y: 850, zoom: 1.5 }, tu(t) { hand(sabo, 'L', 0.35, -1.55, 1); hand(sabo, 'R', -0.35, -1.55, 1); }, nach(t) { const p = handPunkt(sabo, 'L'), q = handPunkt(sabo, 'R'), u = Math.max(0, t - tB), f = 1300 * u * u; kl.setze(p[0], p[1], 0.2, 0.62, 0.4 + 0.6 * weich(t, tB - 0.2, tB)); ke.gruppe.visible = t < tB; ke.zeichne([80, 1250], [q[0], q[1]], 40); br.zeichne(t); void f; } },
      { t: T(61, 'die', -0.02), n: 'frei', o: ker, leute: true, f: [S(sabo, 540, 330, 'froh', null, { wind: 0.5 })], k: { a: 0.48 } },
      { t: T(62), n: 'hoeher', o: lag, f: [S(sabo, 540, 380, 'ernst', null, { vorn: 1.7, wind: 0.8 })], k: { x: 540, y: 860, zoom: 0.9, fahrt: [0, -50] } },
      { t: T(62, 'nur', -0.05), n: 'dragon', o: lag, f: [S(sabo, 330, 370, 'ernst', dragon, { wind: 0.8 }), S(dragon, 720, 430, 'ernst', null, { wind: 0.9 })], k: { auf: [dragon], a: 0.62, x: 540 }, tu() { dragon.zustand.kapuze = 0; } },
      { t: T(63), n: 'beide', o: lag, f: [S(sabo, 400, 380, 'ernst', null, { vorn: 1.6, wind: 0.9 }), S(dragon, 740, 420, 'ernst', null, { vorn: 1.6, wind: 0.9 })], k: { auf: [dragon], a: 0.55, x: 560 }, tu() { dragon.zustand.kapuze = 0; } },
      { t: T(63, 'ganzen', -0.05), n: 'zweiter', o: lag, f: [S(sabo, 540, 380, 'ernst', null, { wind: 0.9 })], k: { p: sabo, g: 0.17 }, tu(t, I) { const k = weich(I.s, 0.3, 0.7); hand(sabo, 'R', -0.6, -2.0, k); hand(sabo, 'L', 0.6, -2.0, k); } },
      { t: T(64), n: 'allein', o: nacht, f: [S(sabo, 400, 385, 'neutral', [100, 500], { wind: 0.4 })], k: { x: 540, y: 960, zoom: 0.98, fahrt: [0, 30] }, nach(t, I) { erin.zeichne(t, weich(I.s, 0.2, 0.8), [740, 1540], [kopfPunkt(sabo)[0] + 170, kopfPunkt(sabo)[1] + 170]); } },
      { t: T(64, 'nicht', -0.75), n: 'fragt', o: nacht, f: [S(sabo, 400, 385, 'traurig', [100, 500])], k: { p: sabo, g: 0.19 } },
    ];
    for (const e of E) { const f = e.tu; e.tu = (t, I) => { leute.zeichne(t); leute.leute.forEach((l, i) => { l.fig.wurzel.visible = !!e.leute; if (e.leute) l.fig.wurzel.position.y = 350 + 20 * Math.abs(Math.sin(t * 5.5 + i)); }); f?.(t, I); }; }
    return E;
  }),
];
function t2() { return 'schreck'; }
void K; void klemme; void jubeln;
