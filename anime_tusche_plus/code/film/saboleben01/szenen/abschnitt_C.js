// abschnitt_C.js – C Die brennende Mauer (Sätze 27–42). Kein verletztes Kind: beim Schuss sieht man nur Boot, Rauch, Wasser und den Hut.
import { kurz, gefuehl, sack, zylinder, T, S, hand, fasse, amKopf, aufrecht, erstelleSaboKind, erstelleAceKind, erstelleRuffyKindBerg, erstelleVater, erstelleStelly, erstelleDragon, erstelleHafenpirat, erstelleWeltadliger, erstelleSaboBoot, erstelleAdelsschiff, erstelleBrief, sabo_orte, muell, meer, weich, klemme, mische, rede, ohneBlessuren, stelle, ruhe, schattenriss, flammen, wasserSaeule, glut, weinen, zeigen, form, ellipse, gruppe } from './besetzung.js';

const K = 0.55, V = 0.5;
const kinder = (W) => ({ sabo: W.f(erstelleSaboKind, K, 62), ace: ohneBlessuren(W.f(erstelleAceKind, K, 61)), ruffy: ohneBlessuren(W.f(erstelleRuffyKindBerg, K, 64)) });
/** weiße Reling mit Goldkante vor einer Figur auf dem Schiff (Ursprung = Mitte der Oberkante) */
export const gelaender = (W) => { const g = W.g(74), st = W.b.stil, r = (x, y, w, h, f, o) => g.add(form(st, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], f, { kontur: 2.4, ordnung: o })); for (let i = -9; i <= 9; i++) r(i * 92 - 14, -260, 28, 230, i % 2 ? 0xf4f0e6 : 0xe2dccc, 0); r(-900, -900, 1800, 660, 0xf4f0e6, 1); r(-900, -300, 1800, 30, 0xd8a840, 2); r(-900, -36, 1800, 44, 0xd8a840, 3); return g; };
/** drei Flammen im Vordergrund */
export const feuerVorn = (W) => { const g = W.g(76), F = [[60, 330, 330, 520, 2], [620, 250, 300, 380, 5], [1180, 330, 380, 600, 8]].map(([x, y, w, h, s]) => { const q = flammen(W.b, 76, { n: 6, breite: w, hoehe: h, seed: s }); W.z(q); return { q, x, y }; }); g.mal = (t) => F.forEach(({ q, x, y }) => q.zeichne(t, [x, y], 1)); return g; };
export const szenen = [
  kurz({ id: 'C01', von: 27, bis: 29, stark: ['Piraten', 'packen', 'leben', 'mit'], ein: { art: 'vordergrund', sorte: 'mantel' } }, (W) => {
    const m = W.ort(muell, { feuer: 0, zeit: 'abend' }), { sabo, ace, ruffy } = kinder(W), vater = W.f(erstelleVater, V, 57), p1 = W.f(erstelleHafenpirat, V, 55, { nr: 0 }), p2 = W.f(erstelleHafenpirat, V, 56, { nr: 1 }), geld = sack(W, 66, 0.9);
    const fest = (t) => { for (const [p, k, s] of [[p1, ace, 1], [p2, ruffy, 1.4]]) { k.zustand.dreh = 0.3 * Math.sin(t * 6 * s); k.knochen.bauch.rotation.z += 0.07 * Math.sin(t * 6 * s + 1); fasse(p, 'R', amKopf(k, -0.42, -0.85), 1, 'offen'); fasse(p, 'L', amKopf(k, 0.42, -0.85), 1, 'offen'); } };
    return [
      { t: T(27), n: 'zahlt', o: m, f: [S(vater, 300, 400, 'ernst', p1), S(p1, 760, 400, 'lachen', vater)], z: [geld], k: { auf: [vater], a: 0.62, x: 530, bisHuefte: true }, tu(t, I) { const k = weich(I.s, 0.7, 1.3); vater.zustand.stock = 1; fasse(vater, 'L', [mische(440, 545, k), mische(760, 800, k)], 1); aufrecht(vater, 'L', geld); fasse(p1, 'R', [600, 760], k, 'offen'); } },
      { t: T(27, 'sie', -0.1), n: 'packen', o: m, f: [S(p1, 330, 430, 'wut'), S(p2, 780, 430, 'lachen'), S(ace, 330, 385, 'wut', sabo), S(ruffy, 780, 380, 'weinen')], k: { auf: [p1, p2], a: 0.6 }, tu(t) { fest(t); ruffy.zustand.mundAuf = 0.4 + 0.3 * Math.sin(t * 9); } },
      { t: T(28), n: 'droht', o: m, f: [S(vater, 560, 400, 'hohn', [200, 700])], k: { p: vater, g: 0.14 }, tu(t) { vater.zustand.stock = 1; rede(vater, t, 28, { geste: 'L' }); } },
      { t: T(28, 'dann', -0.05), n: 'sieht', o: m, f: [S(sabo, 560, 390, 'traurig', [100, 800])], k: { p: sabo, g: 0.17 }, tu() { sabo.zustand.traenen = 0.35; hand(sabo, 'R', -0.45, -1.7, 1); hand(sabo, 'L', 0.45, -1.7, 1); } },
      { t: T(29), n: 'mit', o: m, f: [S(vater, 0, 410, 'hohn', null, { geh: [520, 780] }), S(sabo, 0, 385, 'traurig', null, { geh: [230, 480] })], k: { x: 480, y: 850, zoom: 1.12, fahrt: [150, 0] }, tu() { sabo.knochen.kopf.rotation.z -= 0.1; sabo.zustand.lid = 0.6; } },
    ];
  }),
  kurz({ id: 'C02', von: 30, bis: 33, stark: ['Ersatz', 'Stelly', 'verrät', 'brennen', 'Weltadliger', 'sauber'], ein: { art: 'schub', richtung: 'links' } }, (W) => {
    const o = W.ort(sabo_orte, { teil: 'zimmer', zeit: 'nacht', ruhig: true }), m = W.ort(muell, { feuer: 0.4, zeit: 'nacht' }), m2 = W.ort(muell, { feuer: 1, zeit: 'nacht' }), see = W.ort(meer, { zeit: 'nacht', stadt: true }), WL = see.anker.boot[1];
    const sabo = W.f(erstelleSaboKind, K, 62), stelly = W.f(erstelleStelly, 0.6, 63), wa = W.f(erstelleWeltadliger, V, 60, { schatten: false }), schiff = W.z(stelle(W.b, erstelleAdelsschiff, { x: 100, y: WL + 110, massstab: 0.42, ebene: 56, zustand: { wasser: 0 } }));
    const reling = gelaender(W), fr = feuerVorn(W);
    return [
      { t: T(30), n: 'heim', o, f: [S(sabo, 0, 380, 'traurig', null, { geh: [60, 330, 0, 1.6] }), S(stelly, 800, 390, 'hohn', sabo)], k: { x: 540, y: 850, zoom: 1.08 }, tu() { hand(stelly, 'R', -0.45, -1.75, 1); hand(stelly, 'L', 0.45, -1.75, 1); } },
      { t: T(30, 'Ersatz', -0.1), n: 'stelly', o, f: [S(stelly, 760, 390, 'hohn', [300, 800])], k: { p: stelly, g: 0.17 }, tu(t, I) { hand(stelly, 'R', -0.45, -1.75, 1); hand(stelly, 'L', 0.55, -0.75, weich(I.s, 0.3, 0.7), 'offen'); } },
      { t: T(30, 'namens', -0.1), n: 'blick', o, f: [S(sabo, 330, 380, 'neutral', [760, 780])], k: { p: sabo, g: 0.17 } },
      { t: T(31), n: 'fluestert', o, f: [S(sabo, 380, 380, 'neutral', stelly), S(stelly, 690, 390, 'hohn', sabo)], k: { a: 0.52, bisHuefte: true }, tu(t, I) { const k = weich(I.s, 0.1, 0.5); stelly.knochen.bauch.rotation.z += 0.12 * k; hand(stelly, 'R', -0.42, -0.35, k, 'offen'); } },
      { t: T(31, 'heute', -0.1), n: 'ahnt', o, f: [S(sabo, 380, 380, 'schreck', [700, 800])], k: { p: sabo, g: 0.18 }, tu(t, I) { sabo.zustand.pupille = 1 - 0.3 * weich(I.s, 0.2, 0.6); } },
      { t: T(32), n: 'beginnt', o: m, f: [], k: { x: 540, y: 1150, zoom: 0.8, fahrt: [40, 0] } },
      { t: T(32, 'brennen', -0.1), n: 'brennt', o: m2, f: [], z: [fr], k: { x: 620, y: 1100, zoom: 0.9, fahrt: [60, 30] }, tu(t) { fr.mal(t); } },
      { t: T(33), n: 'schiff', o: see, f: [], z: [schiff], k: { x: 520, y: 1000, zoom: 0.85, fahrt: [40, 0] }, tu(t, I) { schiff.wurzel.position.set(60 + 30 * I.s, WL + 110 + 6 * Math.sin(t * 1.3), 0); Object.assign(schiff.zustand, { wiegen: t * 1.3, wind: t * 2, flagge: t * 3 }); schiff.aktualisiere(); } },
      { t: T(33, 'und', -0.05), n: 'adliger', o: see, f: [S(wa, 540, 520, 'ernst', [200, 300])], z: [reling], k: { p: wa, g: 0.17, tief: 0.6 }, tu(t, I) { reling.position.set(540, 900, 0); hand(wa, 'R', -1.0, -0.8, weich(I.s, 0.2, 0.6), 'offen'); } },
    ];
  }),
  kurz({ id: 'C03', von: 34, bis: 38, stark: ['zu', 'brennt', 'Umhang', 'schäme', 'Gesicht'], ein: { art: 'vordergrund', sorte: 'wolke' } }, (W) => {
    const o = W.ort(sabo_orte, { teil: 'tor' }), m = W.ort(muell, { feuer: 1, zeit: 'nacht' }), sabo = W.f(erstelleSaboKind, K, 64), dragon = W.f(erstelleDragon, V, 60), fr = feuerVorn(W);
    return [
      { t: T(34), n: 'rennt', o, f: [S(sabo, 0, 380, 'schreck', null, { renn: [-320, 520, 0, 1.45] })], k: { x: 300, y: 880, zoom: 0.98, fahrt: [170, 0] } },
      { t: T(34, 'aber', -0.05), n: 'zu', o, f: [S(sabo, 540, 392, 'wut')], k: { x: 540, y: 830, zoom: 1.35 }, tu(t) { const a = Math.sin(t * 13); fasse(sabo, 'R', [470, 1050 + 40 * Math.max(0, a)], 1); fasse(sabo, 'L', [610, 1050 + 40 * Math.max(0, -a)], 1); sabo.knochen.bauch.rotation.z += 0.04 * a; }, nach() { schattenriss(sabo, 1, 0x1a1018); } },
      { t: T(35), n: 'feuer', o: m, f: [], z: [fr], k: { x: 600, y: 1040, zoom: 0.9, fahrt: [0, 60] }, tu(t) { fr.mal(t); } },
      { t: T(35, 'alles', -0.1), n: 'weint', o, f: [S(sabo, 540, 330, 'traurig', [540, 1400])], k: { p: sabo, g: 0.18 }, tu(t) { sabo.zustand.traenen = 0.9; sabo.zustand.mundAuf = 0.25 + 0.12 * Math.sin(t * 8); hand(sabo, 'R', -0.4, -1.5, 1); hand(sabo, 'L', 0.4, -1.5, 1); } },
      { t: T(36), n: 'fremder', o, f: [S(dragon, 760, 420, 'ernst', sabo, { wind: 0.7 }), S(sabo, 330, 350, 'schreck', dragon)], k: { auf: [dragon], a: 0.62, x: 560 }, tu() { dragon.zustand.kapuze = 1; } },
      { t: T(36, 'grünen', 0.1), n: 'umhang', o, f: [S(dragon, 760, 420, 'ernst', [330, 800], { wind: 0.8 })], k: { p: dragon, g: 0.13 }, tu() { dragon.zustand.kapuze = 1; } },
      { t: T(37), n: 'schreit', o, f: [S(sabo, 330, 350, 'traurig', [760, 1200])], k: { p: sabo, g: 0.18 }, tu(t) { rede(sabo, t, 37, { staerke: 1.4 }); sabo.zustand.traenen = 1; sabo.zustand.braue.zorn = 0.5; hand(sabo, 'R', -0.66, -2.0, 1); hand(sabo, 'L', 0.66, -2.0, 1); } },
      { t: T(37, 'Adliger', -0.35), n: 'vor_ihm', o, f: [S(dragon, 760, 420, 'ernst', sabo, { wind: 0.7 }), S(sabo, 330, 350, 'traurig', dragon)], k: { auf: [dragon], a: 0.62, x: 560 }, tu(t) { dragon.zustand.kapuze = 1; rede(sabo, t, 37, { staerke: 1.4 }); sabo.zustand.traenen = 1; hand(sabo, 'R', -0.66, -2.0, 1); hand(sabo, 'L', 0.66, -2.0, 1); } },
      { t: T(38), n: 'hoert', o, f: [S(dragon, 700, 420, 'neutral', sabo, { wind: 0.6 }), S(sabo, 380, 350, 'traurig', dragon)], k: { x: 540, y: 900, zoom: 1.15 }, tu(t, I) { dragon.zustand.kapuze = 1 - weich(I.s, 0.4, 0.8); sabo.zustand.traenen = 0.5; fasse(dragon, 'R', amKopf(sabo, 0.2, 0.8), weich(I.s, 0.8, 1.4), 'offen'); } },
      { t: T(38, 'Merk', -0.05), n: 'gesicht', o, f: [S(dragon, 700, 420, 'ernst', null, { wind: 0.7 })], k: { p: dragon, g: 0.2, tief: 0.2 } },
    ];
  }),
  kurz({ id: 'C04', von: 39, bis: 42, stark: ['Brief', 'allein', 'Weltadligen', 'Flammen', 'Hut'], ein: { art: 'schub', richtung: 'rechts' } }, (W, b) => {
    const o = W.ort(sabo_orte, { teil: 'zimmer', zeit: 'nacht' }), see = W.ort(meer, { zeit: 'tag', stadt: true, stadt_x: -330 }), WL = see.anker.boot[1], sabo = W.f(erstelleSaboKind, K, 60), saboF = W.f(erstelleSaboKind, 0.2, 30, { schatten: false }), saboB = W.f(erstelleSaboKind, K, 60, { schatten: false }), wa = W.f(erstelleWeltadliger, 0.42, 58, { schatten: false });
    const brief = W.d(erstelleBrief, 0.6, 66, { variante: 'schlicht' }), bN = W.z(stelle(b, erstelleSaboBoot, { massstab: K, ebene: 61, zustand: { wasser: 0 } })), bF = W.z(stelle(b, erstelleSaboBoot, { massstab: 0.2, ebene: 31, zustand: { wasser: 0 } })), schiff = W.z(stelle(b, erstelleAdelsschiff, { massstab: 0.42, ebene: 56, zustand: { wasser: 0 } }));
    const fl = W.z(flammen(b, 32, { n: 7, breite: 230, hoehe: 260, seed: 4 })), saeule = W.z(wasserSaeule(b, 33)), hut = zylinder(W, 34), blitz = W.g(58), wellen = W.g(33), reling = gelaender(W);
    blitz.add(form(b.stil, [[0, 0], [60, 34], [40, 10], [150, 0], [40, -12], [70, -44], [8, -14], [-50, -28], [-20, 0], [-50, 26]], 0xffd66a, { kontur: 0.8, ordnung: 1 })); blitz.add(form(b.stil, ellipse(0, 0, 26, 26, 0, 14), 0xfff3c4, { kontur: 0, ordnung: 2 }));
    const rg = [0, 1, 2].map((i) => { const q = form(b.stil, ellipse(0, 0, 150, 17, 0, 30), 0x9fd0ea, { kontur: 1, konturFarbe: 0xeef8fc, ordnung: i }); wellen.add(q); return q; });
    const plank = [0, 1, 2, 3].map((i) => { const q = form(b.stil, [[-60, -10], [58, -12], [62, 8], [-56, 12]], i % 2 ? 0x7a5430 : 0x5a3c1e, { kontur: 1, ordnung: 5 + i }); wellen.add(q); return q; });
    const setze = (B, x, y, t) => { B.wurzel.position.set(x, y, 0); Object.assign(B.zustand, { wiegen: t * 1.7, wind: t * 2, flagge: t * 3.2 }); B.aktualisiere(); };
    const drin = (f, B, ms, t) => { const P = B.punkte().stand, w = B.wurzel.position; ruhe(f, t, { seed: 5, x: w.x + (P.p[0] - 100) * ms, y: w.y + (P.p[1] - 150) * ms, staerke: 0.6 }); gefuehl(f, 'ernst'); f.wurzel.rotation.z = P.a; f.zustand.wind = 0.5 + 0.3 * Math.sin(t * 2.1); };
    const adel = (t) => setze(schiff, 40 + 24 * (t - T(40)), WL + 110 + 5 * Math.sin(t * 1.3), t), FX = 1080, FY = 670, tS1 = T(41, 'Schuss', 0.1), tS2 = T(42, 'Schuss', 0.12);
    return [
      { t: T(39), n: 'brief', o, f: [S(sabo, 540, 390, 'traurig')], z: [brief], k: { p: sabo, g: 0.15, tief: 1.0 }, tu(t) { hand(sabo, 'R', -0.28, -1.2, 1); hand(sabo, 'L', 0.32, -1.25, 1); aufrecht(sabo, 'R', brief, -0.25 + 0.03 * Math.sin(t * 5)); sabo.zustand.blick = [-0.1, -0.7]; sabo.zustand.traenen = 0.3; } },
      { t: T(39, 'segelst', -0.15), n: 'segelt', o: see, f: [S(saboB, 480, WL + 80, 'ernst')], z: [bN], k: { x: 620, y: WL + 480, zoom: 1.15, fahrt: [90, 0] }, tu(t, I) { setze(bN, 430 + 60 * I.s, WL + 44 + 7 * Math.sin(t * 1.7), t); drin(saboB, bN, K, t); saboB.zustand.lid = 0.9; } },
      { t: T(40), n: 'kreuzt', o: see, f: [S(saboF, 0, 0, 'ernst')], z: [bF, schiff], k: { x: 620, y: 1040, zoom: 0.78, fahrt: [20, 0] }, tu(t) { adel(t); setze(bF, FX + 10 * (t - tS1), FY + 3 * Math.sin(t * 1.7), t); drin(saboF, bF, 0.2, t); } },
      { t: T(40, 'Weltadligen', -0.1), n: 'zielt', o: see, f: [S(wa, 300, WL + 250, 'ernst', [1400, 700])], z: [reling], k: { p: wa, g: 0.15, tief: 0.6 }, tu() { wa.pose('schiessen'); gefuehl(wa, 'ernst'); wa.wurzel.position.set(300, WL + 250, 0); reling.position.set(300, WL + 560, 0); } },
      { t: T(41), n: 'schuss', o: see, f: [], z: [bF, schiff, blitz], k: { x: 620, y: 1040, zoom: 0.8 }, tu(t, I) { adel(t); setze(bF, FX + 10 * (t - tS1), FY + 3 * Math.sin(t * 1.7), t); const p = schiff.wurzel.position, u = I.s - (tS1 - I.t0); blitz.visible = u >= 0 && u < 0.2; blitz.position.set(p.x + 1370 * 0.42 + 30, p.y + 800 * 0.42, 0); blitz.scale.setScalar(1.6 * (1 - 3 * Math.max(0, u - 0.08))); } },
      { t: T(41, 'dein', 0), n: 'flammen', o: see, f: [], z: [bF, fl], k: { x: FX + 30, y: FY + 220, zoom: 2.0 }, tu(t, I) { setze(bF, FX + 10 * (t - tS1), FY + 3 * Math.sin(t * 1.7), t); fl.zeichne(t, [FX + 50, FY + 30], weich(I.s, 0, 0.6)); } },
      { t: T(42), n: 'saeule', o: see, f: [], z: [saeule, schiff], k: { x: 760, y: 1010, zoom: 0.92 }, tu(t) { adel(t); saeule.zeichne(t, tS2 - 0.05, [FX, FY - 22], true); } },
      { t: T(42, 'und', 0.15), n: 'hut', o: see, f: [], z: [hut, wellen], k: { x: 540, y: 560, zoom: 1.7, fahrt: [0, 40] }, utFrei: true, tu(t, I) {
        const x = 520 + 14 * I.s, y = 480 + 7 * Math.sin(t * 1.9); hut.position.set(x, y, 0); hut.rotation.z = 0.12 * Math.sin(t * 1.5) - 0.06; hut.scale.setScalar(1.1);
        rg.forEach((q, i) => { const u = (I.s * 0.35 + i / 3) % 1; q.position.set(x, 470 - i, 0); q.scale.set(0.8 + 1.6 * u, 0.8 + 1.2 * u, 1); q.visible = u < 0.95; q.renderOrder = -1; }); plank.forEach((q, i) => { q.position.set([180, 860, 300, 760][i] + 10 * I.s, [400, 440, 520, 530][i] + 6 * Math.sin(t * 1.6 + i * 2), 0); q.rotation.z = [0.3, -0.2, 0.1, 0.4][i] + 0.05 * Math.sin(t * 1.3 + i); }); } },
    ];
  }),
];
void klemme; void glut; void weinen; void zeigen; void gruppe;
