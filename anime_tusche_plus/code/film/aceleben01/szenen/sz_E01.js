// sz_E01.js – Szene E01 (Sätze 60–64): Ace wacht frei auf Whitebeards Schiff auf. Hundert Angriffe, jedes Mal fliegt er über Bord, Marco fischt ihn heraus.
// BAUPLAN Abschnitt 5, Zeile E01. Ort: whitebeard_deck.js (Tag) und dasselbe Deck bei Nacht (für „im Schlaf“).
// Einstellungen (jede an einem Wort):  HT Ace liegt, setzt sich auf · PI Gesicht · PI freie Hände · GK Anlauf · GK Schlaf (Nacht) · GK Essen · PI Messer · GK Feuer ·
//   PI Strichliste · GK Whitebeard schnippt ihn weg · W über die Reling · PI Platsch · HT Crew lacht · HT Netz · PI Ace im Netz
// Regeln: kein Treffer, keine Wunde. Der Dolch berührt niemanden. Alle Münder zum Sprechen zu (Erzähler), Lachen ist erlaubt.
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WBF } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleMarco } from '/flach2d/figur_marco_plus.js';
import { erstelleNetz } from '/flach2d/dinge_ace_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { satz, wort, weich, klemme, mische, easeAus, zufall } from '../motor/zeit.js';
import { form, flaeche } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { ruhe, rennen, sitzen, liegen, gefuehl, schauZu, armZu, beinZu, haltFuesse, greifen, halten, fertig, masse, kopfPunkt, handPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt, setzeEbene } from './hilf_plus.js';
import { einstellungen, kam, zeigeOrt, zeig, pose } from './hilf_ace.js';
import { deckCrew } from './hilf_ace_gruppen.js';
import { ding } from './hilf_faeden.js';

/** Kleiner Dolch, Griff im Ursprung, Klinge zeigt nach +y. */
function dolch(b, ebene, ms) {
  const g = gruppe(b, ebene), st = b.stil, K = (p) => p.map(([x, y]) => [x * ms, y * ms]);
  g.add(form(st, K([[-13, 34], [13, 34], [15, 190], [0, 246], [-15, 190]]), 0xd8dde6, { ordnung: 0 }));
  g.add(flaeche(st, K([[1, 40], [11, 40], [12, 188], [1, 232]]), 0x98a2b4, { ordnung: 1 }));
  g.add(form(st, K([[-40, 22], [40, 22], [40, 40], [-40, 40]]), 0xd4a82e, { ordnung: 2 }));
  g.add(form(st, K([[-12, -56], [12, -56], [12, 24], [-12, 24]]), 0x6a3a1c, { ordnung: 1.5 }));
  return g;
}
/** Tau zwischen zwei Weltpunkten (straff). */
function tau(b, ebene, dick = 9) {
  const g = gruppe(b, ebene), o = form(b.stil, [[0, -dick / 2], [100, -dick / 2], [100, dick / 2], [0, dick / 2]], 0xc8b078, { kontur: 0.7, ordnung: 0 }); g.add(o);
  return { g, zieh(a, c, an) { g.visible = an; const l = Math.hypot(c[0] - a[0], c[1] - a[1]); g.position.set(a[0], a[1], 0); g.rotation.z = Math.atan2(c[1] - a[1], c[0] - a[0]); g.scale.set(l / 100, 1, 1); } };
}

/** Wasserspritzer hinter der Reling: runde Wölkchen am Fuß, glatte Tropfen fliegen auf Bögen hoch und fallen zurück. */
function spritzer(b, ebene) {
  const g = gruppe(b, ebene), teile = [];
  for (let i = 0; i < 16; i++) { const o = form(b.stil, ellipse(0, 0, 15, 19 + 7 * zufall(i, 4), 0, 26), i % 4 === 3 ? 0xbfe3f2 : 0xffffff, { kontur: 0.55, ordnung: 20 + i }); g.add(o); teile.push({ o, vx: (zufall(i, 1) - 0.5) * 560, vy: 720 + 420 * zufall(i, 2), gr: 0.55 + 0.7 * zufall(i, 3), hub: 0.09 * zufall(i, 5) }); }
  const kr = [-120, -74, -26, 24, 72, 118].map((x, i) => { const o = form(b.stil, ellipse(0, 0, 40 - 5 * Math.abs(i - 2.5), 40 - 5 * Math.abs(i - 2.5), 0, 34), 0xffffff, { kontur: 0.6, ordnung: i }); g.add(o); return { o, x, i }; });
  return { gruppe: g, zeichne(t, t0, [X, Y], m = 1) {
    const u = t - t0; g.visible = u > 0 && u < 1.5; if (!g.visible) return;
    for (const { o, vx, vy, gr, hub } of teile) { const v = u - hub; o.visible = v > 0; o.position.set(X + vx * v * m, Y - 40 + (vy * v - 1250 * v * v) * m, 0); o.scale.setScalar(gr * m * Math.min(1, 0.5 + v * 5)); o.rotation.z = -Math.atan2(vx, vy - 2500 * v) * 1; }
    for (const { o, x, i } of kr) { const k = Math.min(1, u / 0.18) * (1 - Math.max(0, (u - 0.5) / 0.9)); o.position.set(X + x * m * (1 + 0.35 * u), Y - 40 + (60 + 34 * Math.sin(i * 2.1)) * k * m, 0); o.scale.setScalar(Math.max(0.01, k) * 1.5 * m); }
  } };
}

export const szene = {
  id: 'E01', von: 60, bis: 64, ut: 'auto', stark: ['frei', 'fesselt', 'Feuer', 'hundert', 'Bord'], ein: 'blinzeln',
  baue(b) {
    // ---------- 1. Zeiten
    const t60 = satz(60).start, tWach = wort(60, 'wachst'), tFrei = wort(60, 'frei'), tFess = wort(61, 'fesselt'), t62 = satz(62).start;
    const tSchlaf = wort(62, 'im'), tEssen = wort(62, 'beim'), tMesser = wort(62, 'mit'), tFeuer = wort(62, 'mit', 2), t63 = satz(63).start;
    const t64 = satz(64).start, tFlieg = wort(64, 'fliegst'), tBord = wort(64, 'Bord'), tJedes = wort(64, 'jedes', 2), tFisch = wort(64, 'fischen'), tRaus = wort(64, 'wieder'), tEnde = satz(65).start;

    // ---------- 2. Orte
    const tag = legeOrt(b, baueWbDeck, { teil: 'deck', striche: [t63 + 0.1, t64 - 0.35, 18, 104] }), nacht = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'nacht' });
    const A = tag.anker, BO = tag.boden, [SX, SY] = A.sitz, KR = A.kran;

    // ---------- 3. Figuren und Dinge
    const G = 4035;                                                                     // Ace ist 720 px = 1,75 m groß → 411 px je Meter → g in px/s²
    const MS = 0.45, WM = MS * WBF;
    const wb = figur(b, erstelleWhitebeard, { x: SX, y: SY, massstab: WM, ebene: 56, name: 'wb' });
    const ace = figur(b, erstelleAce, { x: A.liege_fuss[0], y: A.liege_fuss[1], massstab: MS, ebene: 64, name: 'ace' });
    const marco = figur(b, erstelleMarco, { x: -240, y: 440, massstab: MS, ebene: 62, name: 'marco' });
    const crewA = deckCrew(b, tag, { anzahl: 3, art: 'kreis', plaetze: [[60, 462], [330, 470], [600, 460]], seed: 21 });            // steht freundlich um den Schläfer
    const crewB = deckCrew(b, tag, { anzahl: 4, art: 'lachen', plaetze: [[-190, 420], [780, 420], [100, 452], [610, 440]], seed: 60 });  // schaut ihm nach und lacht
    const dol = dolch(b, 65, MS), seil = tau(b, 60);
    const NM = 0.8, nh = ding(b, erstelleNetz, { massstab: NM, ebene: 63, punkt: 'haken', schicht: 'hinten' }), nv = ding(b, erstelleNetz, { massstab: NM, ebene: 65, punkt: 'haken', schicht: 'vorn' });
    const pl = spritzer(b, 21.5);
    // Schnarch-Zeichen: drei Z aus Formen (Nacht)
    const zg = gruppe(b, 70), zs = [0, 1, 2].map((i) => { const o = form(b.stil, [[-20, 24], [22, 24], [22, 12], [-4, -14], [22, -14], [22, -26], [-22, -26], [-22, -14], [4, 12], [-20, 12]], 0xf4f1e8, { kontur: 0.8, ordnung: i }); zg.add(o); return o; });

    // ---------- 4. Einstellungen
    const LX = 350;                                                                      // hier sitzt er (Becken beim Liegen rund x 320)
    const E = einstellungen('E01', [
      [t60,     'liegt',   { x: LX, y: 800, zoom: 1.2, fahrt: [0, 20] }],
      [tFrei,   'gesicht', { x: LX + 30, y: 640, zoom: 2.3 }],
      [tFess,   'haende',  { x: LX + 20, y: 560, zoom: 2.0 }],
      [t62,     'anlauf',  { x: 1960, y: 960, zoom: 0.98 }],
      [tSchlaf, 'schlaf',  { x: 2070, y: 1000, zoom: 1.2 }],
      [tEssen,  'essen',   { x: 2420, y: 980, zoom: 1.16 }],
      [tMesser, 'messer',  { x: 1950, y: 980, zoom: 1.45 }],
      [tFeuer,  'feuer',   { x: 2040, y: 990, zoom: 1.12 }],
      [t63,     'striche', { x: -372, y: 1000, zoom: 1.46, fahrt: [0, 20] }],
      [t64,     'schnipp', { x: 1960, y: 1000, zoom: 1.0 }],
      [tFlieg,  'flug',    { x: 350, y: 1010, zoom: 0.86, weit: true }],
      [tBord,   'platsch', { x: 300, y: 900, zoom: 1.35 }],
      [tJedes,  'lacht',   { x: 640, y: 860, zoom: 1.5 }],
      [tFisch,  'netz',    { x: 470, y: 880, zoom: 1.16 }],
      [tRaus,   'raus',    { x: 640, y: 860, zoom: 1.9 }],
    ], tEnde);

    // ---------- 5. Haltungen, die nur diese Szene braucht
    /** Ace setzt sich aus dem Liegen auf (k 0…1): Beine bleiben flach liegen, der Oberkörper kommt hoch, die Hand hinter ihm stützt. */
    const aufsetzen = (t, k) => {
      const K = ace.knochen, th = 1.36 * k, M = masse(ace), bk = K.becken, W0 = ace.punkte(), fL = W0.fuss_L.p.slice(), fR = W0.fuss_R.p.slice();
      bk.rotation.z += th; bk.position.x += 26 * k; K.brust.rotation.z += 0.04 * k;
      beinZu(ace, 'L', [mische(fL[0], M.stand.L[0] - 6, k), fL[1] + 34 * k], 0.1, 1); beinZu(ace, 'R', [fR[0] + 40 * k, fR[1] + 10 * k], -0.1, 1);
    };
    /** Punkt neben dem Rumpf in Figur-Koordinaten der Brust: aus = nach außen, hoch = nach oben (0 = Schulter). */
    const ander = (X, aus, hoch) => { const W = ace.punkte(), s = X === 'L' ? 1 : -1, p = W['oberarm_' + X].p, a = W.brust.a, u = [Math.cos(a), Math.sin(a)], v = [-Math.sin(a), Math.cos(a)]; return [p[0] + s * aus * u[0] + hoch * v[0], p[1] + s * aus * u[1] + hoch * v[1]]; };
    /** Ace dreht sich frei in der Luft um seine Mitte (Weltpunkt c, Winkel w). */
    const inDerLuft = (c, w, t, ms = 1) => {
      ruhe(ace, t, { seed: 6, x: 0, y: 0, staerke: 0.2 }); const wu = ace.wurzel, h = 800 * wu.scale.y;
      wu.rotation.z = w; wu.position.set(c[0] + h * Math.sin(w), c[1] - h * Math.cos(w), 0);
      for (const [X, s] of [['L', 1], ['R', -1]]) { const p = ace.punkte()['oberarm_' + X].p; armZu(ace, X, [p[0] + s * 330, p[1] + 90 + 90 * Math.sin(t * 17 + s)], s * 1.9, 1, { knick: -s }); ace.zustand.hand[X] = 'offen'; const f = ace.punkte()['fuss_' + X].p; beinZu(ace, X, [f[0] + s * (90 + 40 * Math.sin(t * 15 + s)), f[1] + 90 + 50 * Math.sin(t * 15 + 2 * s)]); }
      gefuehl(ace, 'schreck'); ace.zustand.mundAuf = 0.6; ace.zustand.wind = Math.sin(t * 13);
    };
    /** Aces Beine rennen auf der Stelle (er wird festgehalten). */
    const strampelt = (t) => { for (const [X, s] of [['L', 1], ['R', -1]]) { const ph = t * 19 + (s > 0 ? 0 : Math.PI), st = masse(ace).stand[X]; beinZu(ace, X, [st[0] + 60 * Math.cos(ph), masse(ace).knoechel + 70 * Math.max(0, Math.sin(ph))]); } };
    const wbSitzt = (t, name, ges) => { ruhe(wb, t, { seed: 3, x: SX, y: SY, staerke: 0.5 }); pose(wb, 1, name, { fuesse: false }); gefuehl(wb, ges); };

    return { zeichne(t) {
      const e = E.bei(t).name, amSitz = E.ist(t, 'anlauf', 'schlaf', 'essen', 'messer', 'feuer', 'schnipp'), istNacht = e === 'schlaf', ort = istNacht ? nacht : tag;
      const wach = E.ist(t, 'liegt', 'gesicht', 'haende'), imNetz = E.ist(t, 'netz', 'raus');
      zeigeOrt(tag, !istNacht); zeigeOrt(nacht, istNacht); ort.zeichne(t);
      zeig(wb, amSitz); zeig(marco, e === 'striche' || imNetz); zeig(crewA.figs, wach); zeig(crewB.figs, E.ist(t, 'flug', 'platsch', 'lacht'));
      zeig(ace, e !== 'striche' && e !== 'lacht' && !(t >= tBord && t < tFisch));
      dol.visible = E.ist(t, 'schlaf', 'messer'); zg.visible = istNacht; nh.halter.visible = nv.halter.visible = imNetz; seil.g.visible = false;
      setzeEbene(ace, e === 'flug' ? 21 : 64); if (ace.schatten) ace.schatten.visible = !E.ist(t, 'flug', 'schnipp', 'netz', 'raus') && ace.wurzel.visible;
      ace.schattenAn = !E.ist(t, 'flug', 'schnipp', 'netz', 'raus'); ace.bodenY = null;

      // ---------- Ace
      if (wach) {
        const k = weich(t, tWach + 0.35, tWach + 1.25), auf = weich(t, tWach + 0.05, tWach + 0.3);
        ruhe(ace, t, { seed: 6, x: A.liege_fuss[0], y: A.liege_fuss[1], staerke: 0.35 });
        liegen(ace, 1, { richtung: 1, natur: 0 }); aufsetzen(t, k);
        const hk = weich(t, tFess - 0.2, tFess + 0.15);
        if (k > 0) {
          armZu(ace, 'L', ander('L', 150, -345), 0.6, k * (1 - hk), { knick: 1 }); armZu(ace, 'R', ander('R', 70, -330), null, k * (1 - hk), { knick: -1 });
          if (hk > 0) for (const [X, s] of [['L', 1], ['R', -1]]) armZu(ace, X, ander(X, 190 + 8 * Math.sin(t * 9 + s), -70), s * 2.7 + ace.punkte().brust.a, hk, { knick: s > 0 ? -1 : 1 });
        }
        for (const X of ['L', 'R']) { ace.zustand.hand[X] = hk > 0.5 ? (Math.sin(t * 8) > 0.2 ? 'offen' : 'locker') : 'locker'; if (hk > 0.4) ace.zustand.arm[X] = 'vor'; }
        gefuehl(ace, t < tFrei ? 'neutral' : hk > 0.5 ? 'neutral' : 'schreck'); if (t >= tFrei && hk < 0.5) { ace.zustand.mundAuf = 0; ace.zustand.mund = 'zu'; }
        ace.lider((t < tFess ? auf : 1) * (ace.zustand.lid > 0.4 || auf < 1 ? 1 : ace.zustand.lid));
        ace.zustand.blick = hk > 0.3 ? [Math.sin(t * 5) * 0.8, -0.8] : t >= tFrei ? [Math.sin((t - tFrei) * 7) * 0.8, 0.2] : [0, 0.2];
      } else if (e === 'anlauf') {
        rennen(ace, t, { x0: 1300, x1: 1760, t0: t62 - 0.35, t1: tSchlaf + 0.05, seed: 6, y: BO }); gefuehl(ace, 'wut'); schauZu(ace, kopfPunkt(wb), 0.8);
      } else if (e === 'schlaf') {                                                       // schleicht heran, der Dolch ist erhoben
        ruhe(ace, t, { seed: 6, x: 1775, y: BO, staerke: 0.5 }); const p = ace.punkte().oberarm_L.p; armZu(ace, 'L', [p[0] + 190, p[1] + 200 + 20 * Math.sin(t * 6)], 2.9, 1, { knick: -1 }); ace.zustand.arm.L = 'vor';
        const q = ace.punkte().oberarm_R.p; armZu(ace, 'R', [q[0] - 150, q[1] - 250], -0.6, 1, { knick: -1 }); ace.zustand.hand.R = 'faust';
        gefuehl(ace, 'hohn'); schauZu(ace, [SX, 1100], 1); halten(ace, 'L', dol, { winkel: -ace.punkte().hand_L.a - 0.55 });
      } else if (e === 'essen') {                                                        // von der anderen Seite: Whitebeards Hand hält ihn am Hut fest
        ruhe(ace, t, { seed: 6, x: 2650 + 8 * Math.sin(t * 19), y: BO, staerke: 0.4 }); strampelt(t); ace.knochen.brust.rotation.z += 0.1;
        for (const [X, s, dy] of [['R', -1, 40], ['L', 1, -120]]) { const p = ace.punkte()['oberarm_' + X].p, u = Math.sin(t * 21 + (s > 0 ? 2 : 0)); armZu(ace, X, [p[0] + s * (210 + 60 * u), p[1] + dy - 40 * u], s * 1.7, 1, { knick: s }); ace.zustand.hand[X] = 'faust'; }
        gefuehl(ace, 'wut'); schauZu(ace, [SX, 1100], 1);
      } else if (e === 'messer') {
        ruhe(ace, t, { seed: 6, x: 1800 + 8 * Math.sin(t * 19), y: BO, staerke: 0.4 }); strampelt(t); ace.knochen.brust.rotation.z -= 0.1;
        const u = Math.sin(t * 17), p = ace.punkte().oberarm_L.p; armZu(ace, 'L', [p[0] + 250 + 30 * u, p[1] + 30 + 90 * u], 1.9, 1, { knick: -1 }); ace.zustand.arm.L = 'vor';
        const q = ace.punkte().oberarm_R.p; armZu(ace, 'R', [q[0] - 210, q[1] - 90 - 60 * u], -1.6, 1, { knick: -1 }); ace.zustand.hand.R = 'faust';
        gefuehl(ace, 'wut'); schauZu(ace, [SX, 1000], 1); halten(ace, 'L', dol, { winkel: -ace.punkte().hand_L.a + 0.12 + 0.25 * u });
      } else if (e === 'feuer') {                                                        // springt mit brennenden Fäusten heran
        const s = t - tFeuer + 0.1, T = 0.72, st = Math.min(s, T), luft = Math.min(1, s / 0.12, Math.max(0, (T - s) / 0.1)), na = s - T, fed = na > 0 ? Math.min(1, na / 0.09) * Math.exp(-Math.max(0, na - 0.09) * 5) : 0; ruhe(ace, t, { seed: 6, x: 1570 + 150 * st / T + 14 * Math.min(1, Math.max(0, na) / 0.1), y: BO + G / 2 * st * (T - st), staerke: 0.2 }); ace.bodenY = BO;   // echte Wurfbahn, dann federt er in die Knie
        if (fed > 0.01) haltFuesse(ace, () => { ace.knochen.becken.position.y -= 130 * fed; });
        ace.knochen.brust.rotation.z -= 0.08; const p = ace.punkte().oberarm_L.p, q = ace.punkte().oberarm_R.p;
        armZu(ace, 'L', [p[0] + 330, p[1] + 60], 1.7, 1, { knick: 1 }); ace.zustand.arm.L = 'vor'; armZu(ace, 'R', [q[0] - 230, q[1] - 60], -1.9, 1, { knick: -1 });
        ace.zustand.hand.L = ace.zustand.hand.R = 'faust'; { const a = ace.punkte().fuss_L.p, c = ace.punkte().fuss_R.p; if (luft > 0) { beinZu(ace, 'L', [a[0] + (150 - a[0]) * luft, a[1] + (210 - a[1]) * luft]); beinZu(ace, 'R', [c[0] + (-160 - c[0]) * luft, c[1] + (130 - c[1]) * luft]); } }
        ace.zustand.flammen = 1; ace.zustand.flammenT = t; gefuehl(ace, 'hohn'); schauZu(ace, [SX, 1000], 1); ace.zustand.wind = -0.8;
      } else if (e === 'schnipp') {
        const s = Math.max(0, t - t64 - 0.06), u = s / 0.7; inDerLuft([1790 - 540 * u, 830 + 2040 * s - G / 2 * s * s], 0.2 + 3.4 * u, t);
      } else if (e === 'flug') {
        const u = klemme((t - tFlieg) / (tBord - tFlieg)); const T = tBord - tFlieg, s = u * T; inDerLuft([770 - 460 * u, 1310 + (G / 2 * T - 670 / T) * s - G / 2 * s * s], 1.2 + 3.6 * u, t); setzeEbene(ace, 770 - 460 * u > 468 ? 64 : 21);   // fliegt vor Segel und Kran her und fällt hinter der Reling
      } else if (imNetz) {
        ruhe(ace, t, { seed: 6 });
      }
      if (!E.ist(t, 'feuer')) ace.zustand.flammen = 0;

      // ---------- Whitebeard
      if (amSitz) {
        if (e === 'schlaf') { wbSitzt(t, 'schlafen', 'schlaf'); const a = Math.sin(t * 3); wb.zustand.atem = 1.4 * a; wb.knochen.kopf.rotation.z += 0.015 * a; wb.zustand.nick = -1.4; }
        else if (e === 'essen') { wbSitzt(t, 'trinken_abwehr', 'neutral'); wb.zustand.blick = [0, 0]; wb.zustand.lid = 0.7; }
        else if (e === 'messer') { wbSitzt(t, 'halten_kopf', 'laecheln'); schauZu(wb, kopfPunkt(ace), 0.8); }
        else if (e === 'feuer') { wbSitzt(t, 'lachen', 'lachen'); wb.zustand.mundAuf = 0.5 + 0.2 * Math.sin(t * 12); wb.knochen.brust.rotation.z += 0.015 * Math.sin(t * 12); }
        else if (e === 'schnipp') { wbSitzt(t, 'thronen', 'laecheln'); pose(wb, weich(t, t64 - 0.1, t64 + 0.12), 'abwehr', { fuesse: false }); gefuehl(wb, 'laecheln'); schauZu(wb, [1300, 1300], 0.8); }
        else { wbSitzt(t, 'thronen', 'ernst'); schauZu(wb, kopfPunkt(ace), 0.7); }
      }
      zs.forEach((o, i) => { const u = (t * 0.7 + i / 3) % 1; o.position.set(SX + 150 + 130 * u + 14 * Math.sin(u * 9), 1240 + 210 * u, 0); o.scale.setScalar(0.5 + 1.1 * u); o.rotation.z = -0.2 + 0.2 * Math.sin(u * 7); });

      // ---------- Marco: macht einen Strich an die Wand · zieht das Netz
      if (e === 'striche') {
        ruhe(marco, t, { seed: 5, x: -50, y: 440, staerke: 0.5 }); const u = Math.sin(t * 14); greifen(marco, 'R', [-262, 1010 + 26 * u], 1, { handWinkel: -1.8, knick: 1, hand: 'faust' }); marco.zustand.arm.R = 'vor';
        gefuehl(marco, 'laecheln'); schauZu(marco, [-420, 1060], 1);
      } else if (imNetz) {
        const n = 0.5 - 0.5 * Math.cos((t - tFisch) * 7.4), hub = weich(t, tFisch - 0.1, tRaus + 0.1);
        ruhe(marco, t, { seed: 5, x: 170, y: 425, staerke: 0.4 }); pose(marco, 1, 'netz_fassen'); pose(marco, n, 'netz_ziehen'); gefuehl(marco, 'laecheln'); schauZu(marco, [KR[0], 850], 0.8);
        const hy = KR[1] - 95 * (1 - hub) + 10 * n;
        for (const d of [nh, nv]) { Object.assign(d.zustand, { last: 1, schwing: 0.05 * Math.sin(t * 2.6), tropfen: 1, zeit: t, tauL: 40 }); d.neu(); d.halter.position.set(KR[0], hy, 0); }
        const P = nv.d.punkte(), wp = (q) => [KR[0] + (q[0] - P.haken.p[0]) * NM, hy + (q[1] - P.haken.p[1]) * NM], sitz = wp(P.sitz.p), bod = wp(P.boden.p);
        ruhe(ace, t, { seed: 6, x: sitz[0], y: bod[1] + 34, staerke: 0.5 }); sitzen(ace, sitz[1] - 20, 1); ace.wurzel.rotation.z = 0.05 * Math.sin(t * 2.6);
        gefuehl(ace, 'ernst'); ace.zustand.blick = [e === 'raus' ? -0.5 : 0.3, -0.35]; ace.zustand.lid *= 0.75;
        fertig(marco); const h = handPunkt(marco, 'R'); seil.zieh([KR[0] - 14, KR[1] + 6], h, true);
      }

      // ---------- Crew
      if (wach) crewA.zeichne(t, { ziel: [LX, 620] });
      if (crewB.figs[0].wurzel.visible) crewB.zeichne(t, { ziel: e === 'flug' ? [560, 1240] : [620, 1000] });
      pl.zeichne(t, tBord - 0.03, [320, 660], 1.15); if (!E.ist(t, 'flug', 'platsch')) pl.gruppe.visible = false;

      kam(b, t, E, { ort });
      autoUt(b, [ace], { reihe: [E.ist(t, 'liegt', 'platsch') ? 'oben' : 'unten'] });                      // je Einstellung eine feste Lage: springt nie im Bild
      for (const f of [wb, ace, marco]) fertig(f);
    } };
  },
};
