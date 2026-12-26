// sz_B05.js – Szene B05 (Sätze 24–28): Schuppen am Müllberg, dann draußen. BAUPLAN Abschnitt 5, Zeile B05.
// Ruffy wird von Piraten festgehalten und sagt kein Wort. Ace und Sabo holen ihn raus. Draußen: „Allein sein ist schlimmer als Schmerzen.“ Ace hat einen kleinen Bruder.
// Rücksicht: kein verletztes Kind, kein Schlag, keine Waffe. Die Piraten sind nur ruhige stehende Schatten (schatten_plus.js, wer: 'pirat').
//   Die fertige Schattenwand des Orts (teil: 'schatten': ausholende Faust, hängender Junge) wird NICHT genommen (Empfehlung Bauplan 7a, Punkt 11).
//   Dafür malt diese Datei eine eigene helle Lampenwand vor die Rückwand des Schuppens (nur in der ersten Einstellung).
// Zeiten: alles hängt an satz() und wort(). Keine feste Sekunde. Kein Zufall, keine Uhr.
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { setzeSchatten } from '/flach2d/schatten_plus.js';
import { baue as baueSchuppen } from '../orte/muellberg_schuppen.js';
import { baue as baueBrand } from '../orte/muellberg_brand.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, weich, huegel, klemme, mische } from '../motor/zeit.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { ruhe, gehen, greifen, schauZu, gefuehl, fertig, kopfPunkt, zuWelt, masse, haltFuesse } from '../motor/bewegung_plus.js';
import { legeOrt, figur, gruppe, autoUt, traenenTropfen } from './hilf_plus.js';
import { einstellungen, kam, zeigeOrt, zeig, pose, ohneBlessuren, rede, zoomFuer } from './hilf_ace.js';

const M = 0.55;                                                                       // Maßstab der Kinder in diesem Film
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** Eigene helle Lampenwand (deckend, flach, harte Lichtstufen) vor der Rückwand des Schuppens. Nur für die Schatten-Einstellung. */
function lampenWand(b, ebene, { x0 = -700, x1 = 1800, y0 = 520, y1 = 2400, licht = [900, 1240] } = {}) {
  const g = gruppe(b, ebene), st = b.stil;
  g.add(flaeche(st, R(x0, y0, x1, y1), 0xe9b866, { ordnung: 0 }));
  [[720, 0xeec272], [570, 0xf3cc80], [420, 0xf7d690], [270, 0xfbe0a2]].forEach(([r, f], i) => g.add(flaeche(st, ellipse(licht[0], licht[1], r, r * 0.84, 0, 44), f, { ordnung: 1 + i })));
  for (let x = x0 + 30, i = 0; x < x1; x += 98, i++) {                                // Bretterfugen
    g.add(flaeche(st, R(x - 5, y0, x + 6, y1), 0x7a5030, { ordnung: 6 }));
    g.add(flaeche(st, R(x + 6, y0, x + 9, y1), 0xb88a50, { ordnung: 7 }));
    if (i % 3 === 1) g.add(flaeche(st, [[x + 22, 700 + (i * 137) % 400], [x + 78, 716 + (i * 137) % 400], [x + 78, 720 + (i * 137) % 400], [x + 22, 704 + (i * 137) % 400]], 0xa87a40, { ordnung: 7 }));
    if (i % 4 === 2) g.add(flaeche(st, ellipse(x + 50, 1020 + (i * 211) % 500, 7, 9, 0, 10), 0x8a5a34, { ordnung: 7 }));   // Astloch
  }
  g.add(form(st, R(x0, 800, x1, 842), 0x6e4a30, { kontur: 0.6, ordnung: 8 }));        // Querlatte
  g.add(form(st, R(x0, y0, x1, y0 + 26), 0x5e3e28, { kontur: 0.6, ordnung: 8 }));     // Fußleiste
  return g;
}

export const szene = {
  id: 'B05', von: 24, bis: 28, ut: 'auto', stark: ['Piraten', 'Schatz', 'kein', 'Allein', 'Schmerzen', 'Bruder'],
  ein: { art: 'zoomPunkt', punkt: (alt) => alt?.ritze?.() ?? alt?.auge?.() ?? [540, 900] },   // B04 gibt (wenn vorhanden) ritze() oder auge() in Bild-Pixeln zurück
  baue(b) {
    // ---------- 1. Zeiten: nur über satz() und wort()
    const t24 = satz(24).start, tPir = wort(24, 'Piraten'), tSchatz = wort(24, 'Schatz'), tRuffy = wort(25, 'Ruffy'), tWort = wort(25, 'Wort');
    const tRaus = wort(26, 'raus'), tFragst = wort(26, 'fragst'), tWarum = wort(26, 'warum'), t27 = satz(27).start, tSchl = wort(27, 'schlimmer'), e27 = satz(27).ende;
    const tMoment = wort(28, 'Moment'), tBruder = wort(28, 'Bruder'), tEnde = satz(29).start;
    const tBruch = tRaus - 0.2;                                                       // die Bretter kippen schon: beim Schnitt auf „raus“ sind sie mitten im Fall, Ace und Sabo stehen in der Lücke

    // ---------- 2. Orte: Schuppen innen (bis „raus“), Müllberg außen am Abend (ab „fragst“)
    const innen = legeOrt(b, baueSchuppen, { teil: 'innen', bruch: tBruch });
    const draus = legeOrt(b, baueBrand, { feuer: 0, zeit: 'abend' });
    const BI = innen.boden, BA = draus.boden;
    const wand = lampenWand(b, 11);
    // Das Seil mit der Schlinge am Balken (Teil des Orts) wird in dieser Szene nicht gezeigt (keine Schlinge neben einem Kind, nichts vor den Schatten).
    const seil = [];
    for (const s of innen.schichten) s.gruppe?.traverse((o) => { if (Math.abs(o.position.x - 560) < 0.5 && Math.abs(o.position.y - 1394) < 0.5) seil.push(o); });
    // drei ruhige Piraten-Schatten (stehen nur). In der ersten Einstellung groß auf der Lampenwand, danach zwei davon hinter Ruffy an der Rückwand.
    const SCH = [
      { nr: 1, x: 560, m: 0.66, vx: -1500, d: 0.0 },                                  // massiger Glatzkopf, Mitte
      { nr: 0, x: 215, m: 0.6, vx: -1300, d: 0.16 },                                  // Anführer mit Dreispitz, links
      { nr: 2, x: 905, m: 0.6, vx: 1300, d: 0.3 },                                    // Rundlicher mit Zipfelmütze, rechts
    ].map((o) => ({ ...o, s: setzeSchatten(b, { wer: 'pirat', nr: o.nr, x: o.x, y: 524, massstab: o.m, ebene: 14 }) }));

    // ---------- 3. Figuren
    const RXI = 1040, AXI = 572, SXI = 822;                                            // innen: Ruffy rechts unter der Lampe, Ace und Sabo in der Bruchstelle
    const AXA = draus.anker.vor_schuppen[0] - 40, RXA = draus.anker.ruffy[0] + 40, AXN = RXA - 180;   // außen: Ace vor dem Schuppen, Ruffy rechts. AXN = Ace dicht bei Ruffy (letzte Einstellung)
    const ruffy = ohneBlessuren(figur(b, erstelleRuffyKindBerg, { x: RXI, y: BI, massstab: M, ebene: 60, name: 'ruffy', gefesselt: true }));
    const ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AXI, y: BI, massstab: M, ebene: 62, name: 'ace', rohr: true }));
    const sabo = figur(b, erstelleSaboKind, { x: SXI, y: BI + 26, massstab: M, ebene: 56, name: 'sabo', rohr: true, hut: true });
    const alle = [ruffy, ace, sabo];
    const tropfen = traenenTropfen(b, ruffy, { n: 4 });
    // Punkte für die Nahaufnahmen (Kopf und Brust), relativ zum Standort, damit sie innen und außen gelten
    const kR = kopfPunkt(ruffy), hR = masse(ruffy).kopfH * M, kA = kopfPunkt(ace), hA = masse(ace).kopfH * Math.abs(ace.wurzel.scale.y);
    const rel = (k, p0, dx, dy) => [k[0] - p0[0] + dx, k[1] - p0[1] + dy];
    const nahR = (x, y, dx, tiefer) => { const q = rel(kR, [RXI, BI], dx, -tiefer * hR * 1.1); return [x + q[0], y + q[1]]; };
    const nahA = (x, y, dx, tiefer) => { const q = rel(kA, [AXI, BI], dx, -tiefer * hA * 1.1); return [x + q[0], y + q[1]]; };

    // ---------- 4. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const E = einstellungen('B05', [
      [t24,     'wand',      { x: 540, y: 1010, zoom: 1.0, fahrt: [0, 30] }],                       // HT Schattenwand: bei „Piraten“ schieben sich die Schatten ins Licht
      [tSchatz, 'gesicht',   { punch: nahR(RXI, BI, -30, 0.3), zoom: zoomFuer(ruffy, 0.47) }],      // PI Ruffys Gesicht, trotzig
      [tWort,   'mund',      { punch: nahR(RXI, BI, -20, 0.22), zoom: zoomFuer(ruffy, 0.565) }],       // PI ganz nah: Mund fest zu
      [tRaus,   'bruch',     { x: 812, y: BI + 330, zoom: zoomFuer(ace, 0.452) }],                   // GK: Wand bricht, Ace und Sabo mit Rohren
      [tFragst, 'draussen',  { auf: [ace, ruffy], anteil: 0.5 }],                                   // HT draußen: Ace vor Ruffy
      [t27,     'ruffy',     { punch: nahR(RXA, BA, 90, 0.5), zoom: zoomFuer(ruffy, 0.47) }],        // PI Ruffy spricht
      [tSchl,   'ruffy_nah', { punch: nahR(RXA, BA, 70, 0.25), zoom: zoomFuer(ruffy, 0.565) }],      // PI enger: Tränen (Zusatz-Schnitt, sonst 3,56 s)
      [tMoment, 'ace',       { punch: nahA(AXA, BA, -90, 0.4), zoom: zoomFuer(ace, 0.58) }],        // PI Ace: Gesicht wird weich
      [tBruder, 'beide',     { auf: [ace, ruffy], anteil: 0.52 }],                                  // HT beide: Hand auf dem Hut
    ], tEnde);

    return { zeichne(t) {
      const e = E.bei(t).name, aussen = t >= tFragst, anWand = e === 'wand';
      // ---------- Orte
      zeigeOrt(innen, !aussen); zeigeOrt(draus, aussen);
      (aussen ? draus : innen).zeichne(t);
      wand.visible = anWand;
      for (const o of seil) o.visible = false;

      // ---------- Schatten der Piraten (nur innen). Sie stehen nur, die Lampe lässt sie leise schwanken.
      for (const [i, o] of SCH.entries()) {
        const s = o.s, sw = Math.sin(t * 1.15 + 0.4) * 0.55, weg = weich(t, tBruch + 0.05, tBruch + 0.5);
        let x = o.x, m = o.m, an = !aussen;
        if (anWand) { const k = weich(t, tPir - 0.7 + o.d, tPir - 0.05 + o.d); x = o.x + o.vx * (1 - k); m = o.m * (0.86 + 0.14 * k); }
        else if (i === 1) { x = RXI - 285; m = 0.43; }                                // hinter Ruffy: zwei Schatten links und rechts an der Rückwand (Köpfe im Bild)
        else if (i === 0) { x = RXI + 262; m = 0.47; }
        else an = false;
        if (!anWand) x += (i === 1 ? -1500 : 1500) * weg;                             // beim Krachen der Wand hauen sie ab
        s.wurzel.visible = an;
        if (!an) continue;
        s.wurzel.position.set(x, 524, 0); s.wurzel.scale.setScalar(m);
        s.zustand.schwank = sw; s.zustand.atem = Math.sin(t * 2 + i * 1.7);
        s.aktualisiere();
      }

      // ---------- Ruffy
      if (!aussen) {
        ruhe(ruffy, t, { seed: 4, x: RXI, y: BI });
        pose(ruffy, 1, 'gefesselt');
        gefuehl(ruffy, 'trotzig'); ruffy.zustand.mundAuf = 0;
        const stur = weich(t, tRuffy - 0.1, tRuffy + 0.35);                           // „Ruffy sagt kein Wort“: er dreht den Kopf weg und schüttelt ihn leicht
        schauZu(ruffy, [mische(RXI - 420, RXI + 380, stur), BI + mische(900, 560, stur)], 0.85);
        ruffy.knochen.kopf.rotation.z += 0.05 * Math.sin((t - tRuffy) * 9) * huegel(t, tRuffy + 0.2, tRaus - 0.1, 0.2);
        ruffy.zustand.backen = 1 + 0.25 * weich(t, tWort - 0.1, tWort + 0.2);
        if (t >= tRaus) {                                                             // die Wand kracht: er zuckt und schaut hin (erst mit dem Schnitt)
          const zuck = 1 - 0.75 * weich(t, tRaus + 0.1, tRaus + 0.7);                 // eigener Ruck ohne Arme: die Hände bleiben gebunden vor dem Bauch
          haltFuesse(ruffy, () => { ruffy.knochen.becken.position.x += 16 * masse(ruffy).f * zuck; ruffy.knochen.becken.position.y += 5 * masse(ruffy).f * zuck; ruffy.knochen.brust.rotation.z -= 0.06 * zuck; });
          gefuehl(ruffy, 'schreck'); ruffy.zustand.mund = 'zu'; ruffy.zustand.mundAuf = 0; ruffy.zustand.backen = 0;   // große Augen, Mund bleibt zu (der Erzähler spricht)
          schauZu(ruffy, [AXI + 60, BI + 560], 0.9);
        }
      } else {
        ruhe(ruffy, t, { seed: 4, x: RXA, y: BA });
        ruffy.zustand.gefesselt = false;                                              // frei
        const spricht = rede(ruffy, t, 27, { geste: false, seed: 2 });
        const hoch = weich(t, t27 - 0.25, t27 + 0.15);                                // hebt den Kopf, bevor er spricht
        gefuehl(ruffy, 'traurig');
        ruffy.zustand.traenen = 0.34 * weich(t, t27 - 0.1, t27 + 0.3) + 0.66 * weich(t, tSchl - 0.2, tSchl + 0.5);   // Tränen erst, wenn er spricht
        if (!spricht) ruffy.zustand.mundAuf = 0;
        if (t < t27) ruffy.zustand.mund = 'ernst';                                    // bis er selbst spricht, bleibt der Mund ein fester Strich
        const schluchz = Math.sin(t * 10) * (0.5 + 0.5 * Math.sin(t * 2.3)) * weich(t, e27, e27 + 0.4) * (1 - weich(t, tBruder + 0.3, tBruder + 0.7));
        haltFuesse(ruffy, () => { ruffy.knochen.becken.position.y -= 4 * Math.abs(schluchz) * masse(ruffy).f; ruffy.knochen.brust.rotation.z += 0.012 * schluchz; });
        const zuAce = kopfPunkt(ace);
        schauZu(ruffy, [mische(RXA - 40, zuAce[0], hoch), mische(BA + 120, zuAce[1] + 40, hoch)], 0.85);
        ruffy.knochen.kopf.rotation.z += 0.06 * (1 - hoch);
        const hut = weich(t, tBruder + 0.4, tBruder + 0.6);                         // die Hand drückt den Hut leicht herunter
        ruffy.zustand.hutHoch = -5 * hut;                                             // fester Wert je Bild (nichts sammelt sich über die Bilder an)
      }

      // ---------- Ace und Sabo
      if (!aussen) {
        gehen(ace, t, { x0: AXI + 60, x1: AXI, t0: tRaus - 0.1, t1: tRaus + 0.4, seed: 2, y: BI + 46, y1: BI });
        pose(ace, 1, 'rohr_schulter');
        gefuehl(ace, 'wut'); schauZu(ace, [RXI - 520, BI + 620], 0.7);
        const sk = weich(t, tRaus - 0.05, tRaus + 0.3);                              // Sabo springt hinter Ace durch die Lücke (kleiner Hüpfer, das Rohr bleibt an seiner Seite)
        ruhe(sabo, t, { seed: 7, x: SXI - 56 * (1 - sk), y: BI + 26 + 34 * Math.sin(Math.PI * sk) + 20 * (1 - sk) });
        gefuehl(sabo, 'ernst'); schauZu(sabo, kopfPunkt(ruffy), 0.8);
      } else {
        ruhe(ace, t, { seed: 2, x: t >= tBruder ? AXN : AXA, y: BA });               // mit dem Schnitt auf „Bruder“ steht er dicht bei Ruffy
        const weichK = weich(t, tMoment + 0.25, tMoment + 0.85);                      // „Moment“: die Brauen lösen sich, der Blick wird weich
        gefuehl(ace, weichK > 0.55 ? 'neutral' : 'ernst');
        ace.zustand.braue = { hoch: mische(-0.35, 0.18, weichK), zorn: mische(0.85, -0.15, weichK) };
        ace.zustand.augeOffen = mische(0.72, 0.84, weichK);
        ace.zustand.mundAuf = 0;
        schauZu(ace, kopfPunkt(ruffy), 0.9);
        const frage = huegel(t, tWarum - 0.25, t27 - 0.1, 0.3);                       // „warum“: kleine offene Hand zu Ruffy hin (linke Hand = im Bild rechts, bleibt auf ihrer Seite)
        if (frage > 0) { greifen(ace, 'L', [ace.wurzel.position.x + 118, BA + 318], frage, { hand: 'offen' }); ace.zustand.arm.L = 'vor'; }
        const heb = weich(t, tBruder - 0.12, tBruder + 0.12), hand = weich(t, tBruder + 0.08, tBruder + 0.5);   // „Bruder“: erst hebt er die Hand an seiner Seite, dann legt sie sich auf Ruffys Hut
        if (heb > 0) {
          const ax = ace.wurzel.position.x, hp = zuWelt(ruffy, ruffy.hutPunkt([-30, 326]));
          greifen(ace, 'L', [mische(ax + 104, hp[0], hand), mische(BA + 575, hp[1] + 6, hand)], heb, { hand: 'offen', handWinkel: 1.35 * hand }); ace.zustand.arm.L = 'vor';
        }
        ruhe(sabo, t, { seed: 7, x: draus.anker.sabo[0] - 140, y: draus.anker.sabo[1] });
      }

      // ---------- wer ist zu sehen (nur mit einem Schnitt ein- und ausschalten)
      zeig(ruffy, !anWand && e !== 'ace');                                             // in Aces Nahaufnahme stünde sonst ein Stück Hutkrempe am Bildrand
      zeig(ace, aussen || e === 'bruch');
      zeig(sabo, e === 'bruch');

      // ---------- Kamera, Untertitel, zeichnen
      kam(b, t, E, { ort: aussen ? draus : innen });
      autoUt(b, alle);
      for (const f of alle) fertig(f);
      tropfen.zeichne(t, aussen ? klemme((ruffy.zustand.traenen - 0.5) * 2.2) : 0);
    } };
  },
};
