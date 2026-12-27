// abschnitt_F.js – F Zu spät (Sätze 65–80)
import { kurz, erstelleMarine, flammen, liest, schattenriss, T, S, hand, fasse, amKopf, aufrecht, erstelleSabo, erstelleSaboKind, erstelleAceKind, erstelleRuffyKindBerg, erstelleKoala, erstelleAce, erstelleRuffy19, erstelleAceZeitung, erstelleTrinkschale, sabo_orte, berg, marineford, weich, rede, knieSitz, knieMantel, ohneBlessuren, liegen, weinen, kopfPunkt, traenenTropfen, figur, ruhe, fertig, erschrecken, kette } from './besetzung.js';

const V = 0.5, K = 0.55;
export const szenen = [
  kurz({ id: 'F01', von: 65, bis: 70, stark: ['Zeitung', 'Marineford', 'tot', 'Foto', 'Sommersprossen', 'Schalen', 'Baumhaus', 'Strohhut', 'Zehn'], ein: { art: 'vordergrund', sorte: 'zeitung' } }, (W) => {
    const zelt = W.ort(sabo_orte, { teil: 'zelt', tisch: true }), mf = W.ort(marineford, { teil: 'ruinen' }), wald = W.ort(berg, { teil: 'lichtung', zeit: 'nachmittag', leute: false }), baum = W.ort(berg, { teil: 'baumhaus', leute: false }), ST = wald.anker.stumpf_oben;
    const sabo = W.f(erstelleSabo, V, 60), koala = W.f(erstelleKoala, V, 62), ace = W.f(erstelleAce, V, 60, { ketten: false, hut: true }), sk = W.f(erstelleSaboKind, K, 60), ak = ohneBlessuren(W.f(erstelleAceKind, K, 61)), rk = ohneBlessuren(W.f(erstelleRuffyKindBerg, K, 62)), z = W.d(erstelleAceZeitung, 0.46, 70, { punkt: 'mitte' }), sch = [0, 1, 2].map((i) => W.d(erstelleTrinkschale, 0.16, 64 + i)), m1 = W.f(erstelleMarine, V, 63, { nr: 0 }), m2 = W.f(erstelleMarine, V, 61, { nr: 1 }), br = W.z(flammen(W.b, 46, { n: 13, breite: 1250, hoehe: 560, seed: 12 }));
    return [
      { t: T(65), n: 'morgen', o: zelt, f: [S(sabo, 500, 400, 'neutral'), S(koala, 900, 400, 'neutral', sabo)], z: [z], k: { a: 0.55, auf: [sabo], x: 600 }, tu(t, I) { liest(sabo, z, t, { hy: -2.1 + 0.35 * weich(I.s, 0.2, 0.9) }); } },
      { t: T(66), n: 'krieg', o: mf, f: [S(m1, 0, 345, 'wut', null, { renn: [-80, 560] }), S(m2, 0, 385, 'schrei', null, { renn: [330, 990] })], z: [br], k: { x: 540, y: 980, zoom: 0.95, fahrt: [50, 0] }, nach(t) { br.zeichne(t, [560, 400], 1); } },
      { t: T(66, 'Feuerfaust', -0.05), n: 'liest', o: zelt, f: [S(sabo, 500, 400, 'ernst')], z: [z], k: { p: sabo, g: 0.16, tief: 1.0 }, tu(t, I) { liest(sabo, z, t, { zittern: weich(I.s, 0.8, 1.8) }); } },
      { t: T(67), n: 'foto', o: zelt, f: [S(sabo, 500, 400, 'ernst')], z: [z], k: { x: 500, y: 890, zoom: 3.3, fahrt: [0, 20] }, utFrei: true, tu(t) { liest(sabo, z, t, { zittern: 1 }); } },
      { t: T(68), n: 'ace', o: wald, f: [S(ace, 540, 330, 'lachen')], k: { p: ace, g: 0.26, tief: 0.15 } },
      { t: T(69), n: 'schalen', o: wald, f: [], z: sch, k: { x: ST[0], y: 690, zoom: 2.4 }, utFrei: true, tu() { sch.forEach((s, i) => { s.halter.position.set(ST[0] + (i - 1) * 118, ST[1] + [2, 26, 2][i], 0); s.halter.rotation.z = 0; s.zustand.fuell = 1; s.neu(); }); } },
      { t: T(69, 'Ein', -0.05), n: 'baum', o: baum, f: [S(sk, baum.anker.baumloch[0] - 230, 400, 'lachen'), S(ak, baum.anker.baumloch[0] + 220, 400, 'grinsen')], k: { x: baum.anker.baumloch[0], y: 900, zoom: 0.95, fahrt: [0, -40] } },
      { t: T(69, 'Kleiner', -0.2), n: 'ruffy', o: wald, f: [S(rk, 540, 320, 'grinsen')], k: { p: rk, g: 0.2 }, tu(t, I) { hand(rk, 'L', 0.5, 0.42, weich(I.s, 0.1, 0.4)); } },
      { t: T(70), n: 'stuerzt', o: wald, f: [S(sk, 0, 300, 'lachen', null, { renn: [0, 560] }), S(ak, 0, 340, 'grinsen', null, { renn: [280, 840] }), S(rk, 0, 280, 'lachen', null, { renn: [-240, 330] })], k: { x: 480, y: 760, zoom: 1.05, fahrt: [120, 0] } },
      { t: T(70, 'einmal', -0.2), n: 'augen', o: zelt, f: [S(sabo, 500, 400, 'schreck')], k: { p: sabo, g: 0.24, tief: 0.2 }, tu(t, I) { sabo.zustand.pupille = 1 - 0.45 * weich(I.s, 0.1, 0.8); sabo.zustand.traenen = 0.7 * weich(I.s, 0.5, 1.2); sabo.zustand.dreh = 0.03 * Math.sin(t * 38); } },
    ];
  }),
  kurz({ id: 'F02', von: 71, bis: 74, stark: ['Ace', 'zusammen', 'drei', 'Augen', 'alles', 'Schlimmste'], ein: { art: 'zoomPunkt', punkt: [540, 1300] } }, (W) => {
    const tag = W.ort(sabo_orte, { teil: 'zelt' }), nacht = W.ort(sabo_orte, { teil: 'zelt', zeit: 'nacht', bett: true }), morgen = W.ort(sabo_orte, { teil: 'zelt', bett: true });
    const sabo = W.f(erstelleSabo, V, 60), krank = W.f(erstelleSabo, 0.42, 60, { hut: false, schatten: false }), koala = W.f(erstelleKoala, V, 62);
    const bett = () => liegen(krank, 1, { richtung: -1, natur: 0 }), aus = (f) => { f.zustand.hutAn = 0; };
    return [
      { t: T(71), n: 'schrei', o: tag, f: [S(sabo, 540, 400, 'schrei', [540, 1700])], k: { p: sabo, g: 0.21, tief: 0.4 }, tu(t, I) { rede(sabo, t, 71, { staerke: 1.6 }); sabo.zustand.mundAuf = Math.max(sabo.zustand.mundAuf ?? 0, 0.95 * (1 - weich(I.s, 1.1, 1.5))); sabo.zustand.traenen = 1; hand(sabo, 'R', -0.55, 0.1, weich(I.s, 0, 0.2), 'offen'); hand(sabo, 'L', 0.55, 0.1, weich(I.s, 0, 0.2), 'offen'); } },
      { t: T(72), n: 'bricht', o: tag, f: [S(sabo, 460, 400, 'schrei'), S(koala, 860, 400, 'schreck', sabo)], k: { x: 600, y: 840, zoom: 1.12 }, tu(t, I) { const k = weich(I.s, 0.1, 0.75); knieMantel(sabo, k, { hoch: 0.75 }); sabo.zustand.traenen = 1; const h = weich(I.s, 0.5, 1.0); sabo.knochen.bauch.rotation.z -= 0.05 * h; hand(sabo, 'R', -0.62, 0.05, 1, 'offen'); hand(sabo, 'L', 0.62, 0.05, 1, 'offen'); fasse(koala, 'R', amKopf(sabo, 1.0, -0.6), weich(I.s, 0.6, 1.1), 'offen'); } },
      { t: T(72, 'drei', -0.05), n: 'fieber', o: nacht, f: [S(krank, 960, 596, 'traurig'), S(koala, 60, 400, 'traurig')], k: { x: 470, y: 960, zoom: 1.12, fahrt: [30, 0] }, tu(t) { bett(); krank.zustand.lid = 0.02; krank.zustand.mundAuf = 0.12 + 0.1 * Math.sin(t * 3.4); const k = kopfPunkt(krank); fasse(koala, 'L', [k[0] - 20, k[1] + 40], 1, 'offen'); } },
      { t: T(72, 'ob', -0.1), n: 'bangt', o: nacht, f: [S(krank, 960, 596, 'traurig'), S(koala, 60, 400, 'traurig')], k: { p: koala, g: 0.18 }, tu(t) { bett(); krank.zustand.lid = 0.02; koala.zustand.traenen = 0.4; hand(koala, 'R', 0.0, -0.95, 1); void t; } },
      { t: T(73), n: 'wach', o: morgen, f: [S(krank, 960, 596, 'neutral')], k: { x: 300, y: 770, zoom: 2.4 }, tu(t, I) { bett(); krank.zustand.lid = 0.02 + 0.95 * weich(I.s, 0.5, 1.0); } },
      { t: T(73, 'alles', -0.1), n: 'da', o: morgen, f: [S(krank, 500, 500, 'traurig', [540, 700])], k: { p: krank, g: 0.17, tief: 0.6 }, tu(t, I) { krank.zustand.traenen = weich(I.s, 0.2, 0.9); const k = weich(I.s, 0.5, 1.0); hand(krank, 'R', -0.62, 0.05, k, 'offen'); hand(krank, 'L', 0.62, 0.05, k, 'offen'); void t; } },
      { t: T(74), n: 'begreift', o: morgen, f: [S(krank, 500, 500, 'traurig', [540, 500])], k: { p: krank, g: 0.22, tief: 0.4 }, tu(t) { krank.zustand.traenen = 1; krank.zustand.mundAuf = 0.2 + 0.08 * Math.sin(t * 9); krank.knochen.kopf.rotation.z += 0.05 * Math.sin(t * 13); } },
    ].map((e) => { const f = e.tu; e.tu = (t, I) => { aus(krank); f?.(t, I); }; return e; });
  }),
  kurz({ id: 'F03', von: 75, bis: 80, stark: ['Schafott', 'Welt', 'Armee', 'nicht', 'Einer', 'Ruffy', 'tot'], ein: { art: 'schub', richtung: 'runter' } }, (W, b) => {
    const ger = W.ort(marineford, { teil: 'geruest' }), platz = W.ort(marineford, { teil: 'platz' }), lag = W.ort(sabo_orte, { teil: 'lager' }), zelt = W.ort(sabo_orte, { teil: 'zelt', tisch: true }), kl = W.ort(berg, { teil: 'klippe', zeit: 'abend', leute: false });
    const G = ger.anker.geruest_oben ?? [540, 780], ace = W.f(erstelleAce, 0.44, 60, { ketten: true, hut: false }), sabo = W.f(erstelleSabo, V, 60), ruffy = W.f(erstelleRuffy19, V, 62);
    const erin = W.bild(berg, { teil: 'klippe', zeit: 'tag', leute: false }, (i, ort) => { const f = figur(i, erstelleSaboKind, { x: 540, y: 400, massstab: 0.55, ebene: 60, name: 'e' }); void ort; return { kam: [540, 800, 1.1], mal(t) { ruhe(f, t, { seed: 5 }); f.setzeGesicht?.('lachen'); fertig(f); } }; });
    return [
      { t: T(75), n: 'schafott', o: ger, f: [S(ace, G[0], G[1], 'traurig')], k: { x: G[0], y: G[1] + 260, zoom: 1.35, fahrt: [0, 30] }, tu() { knieSitz(ace, 1, { hoch: 0.7 }); ace.knochen.kopf.rotation.z += 0.1; } },
      { t: T(75, 'und', 0), n: 'welt', o: platz, f: [], k: { x: 540, y: 1000, zoom: 0.8, fahrt: [60, 0] } },
      { t: T(76), n: 'armee', o: lag, f: [S(sabo, 540, 380, 'ernst', null, { wind: 0.8 })], k: { a: 0.5 } },
      { t: T(76, 'bist', -0.1), n: 'faust', o: zelt, f: [S(sabo, 500, 400, 'traurig', [500, 600])], k: { x: 500, y: 850, zoom: 1.5 }, tu(t, I) { const h = weich(I.s, 0.35, 0.5); fasse(sabo, 'L', [610, 660 + 130 * (1 - h)], 1); fasse(sabo, 'R', [390, 655], 1); sabo.knochen.bauch.rotation.z += 0.05 * h; sabo.zustand.traenen = 0.8; } },
      { t: T(77), n: 'wusste', o: zelt, f: [S(sabo, 500, 400, 'traurig', [420, 700])], k: { p: sabo, g: 0.21, tief: 0.3 }, tu(t) { sabo.zustand.traenen = 1; sabo.zustand.dreh = -0.1; sabo.knochen.kopf.rotation.z += 0.08 + 0.02 * Math.sin(t * 9); } },
      { t: T(78), n: 'einer', o: kl, f: [S(ruffy, 540, 390, 'neutral', [1200, 1000], { wind: 0.8 })], k: { a: 0.5 } },
      { t: T(79), n: 'schwur', o: zelt, f: [S(sabo, 500, 400, 'ernst')], k: { p: sabo, g: 0.2, tief: 0.4 }, tu(t, I) { rede(sabo, t, 79); sabo.zustand.traenen = 0.5 * (1 - weich(I.s, 0.6, 1.4)); hand(sabo, 'L', 0.55, -0.85, weich(I.s, 0.1, 0.4)); } },
      { t: T(80), n: 'glaubt', o: kl, f: [S(ruffy, 440, 390, 'traurig', [900, 1300], { wind: 0.6 })], k: { x: 540, y: 960, zoom: 0.98, fahrt: [0, 30] }, nach(t, I) { erin.zeichne(t, weich(I.s, 0.4, 1.0), [760, 1480], kopfPunkt(ruffy)); } },
      { t: T(80, 'dass', 0), n: 'tot', o: kl, f: [S(ruffy, 440, 390, 'traurig', [440, 500], { wind: 0.6 })], k: { p: ruffy, g: 0.18 }, tu(t, I) { hand(ruffy, 'R', -0.45, 0.42, weich(I.s, 0.2, 0.6)); void t; } },
    ];
  }),
];
void schattenriss; void aufrecht; void weinen; void traenenTropfen; void erschrecken; void kette;
