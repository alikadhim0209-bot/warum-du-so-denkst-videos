// abschnitt_I.js – Abschnitt I (Sätze 112–119): Insel der Seifenblasen (BAUPLAN I01–I05).
// I01 Auktionssaal: Schuss, Faustschlag · I02 Hain: Kizaru und Kuma · I03 Kuma schickt die Crew weg · I04 Ruffy kniet · I05 Fall auf die Fraueninsel.
// Alles hängt nur von t ab; Wörter über wort(n,'…'), nie feste Sekunden.
import * as THREE from 'three';
import { erstelleRuffy } from '/flach2d/figur_ruffy_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleWeltadliger, erstelleOkta } from '/flach2d/figur_weltadliger_plus.js';
import { erstelleAdmiral } from '/flach2d/figur_admiral_plus.js';
import { erstelleKuma } from '/flach2d/figur_kuma_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleRobin } from '/flach2d/figur_robin_plus.js';
import { erstelleFranky } from '/flach2d/figur_franky_plus.js';
import { erstelleBrook } from '/flach2d/figur_brook_plus.js';
import { erstelleAmazone } from '/flach2d/figur_amazone_plus.js';
import { baue as baueArchipel } from '../orte/archipel.js';
import { baue as baueFrauen } from '../orte/fraueninsel.js';
import { ellipse } from '../flach2d/form2d.js';
import { satz, wort, wortEnde, zitat, weich, huegel, anteil, klemme, mische, zufall } from '../motor/zeit.js';
import { form } from '../motor/effekte2d.js';
import { armZu, ruhe, gehen, rennen, sprechen, schauZu, greifen, schlag, gefuehl, erschrecken, mitGewicht, posenFolge, knien, liegen, weinen, hinfallen, fertig, kopfPunkt, handPunkt, punktWelt, haltFuesse, masse } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, autoUt, hintergrundLeute, setzeEbene } from './hilf_plus.js';
import { fallBahn } from './hilf_AB.js';
import { pfote, wolke, lichtStreifen, kam, kippe, knieSitz, schweife } from './hilf_IJ.js';

const M45 = 0.52;                       // Maßstab der Crew im Hain
/** Crew (Ruffy + 8) im Hain, in drei Tiefenreihen gestaffelt (vorn Zoro/Ruffy/Sanji/Chopper). x0 = Mitte. o.zoroDx, o.robinDx: Abweichung für einzelne Szenen. */
export function crewHain(b, BO, x0 = 520, m = M45, o = {}) {
  const f = (erstelle, nm, dx, dy, eb) => figur(b, erstelle, { x: x0 + dx, y: BO + dy, massstab: m, ebene: eb, name: nm });
  const c = {
    brook: f(erstelleBrook, 'brook', -205, 15, 61),
    robin: f(erstelleRobin, 'robin', o.robinDx ?? -310, -20, 63), nami: f(erstelleNami, 'nami', -95, -15, 64), lysop: f(erstelleLysop, 'lysop', 118, -15, 64), franky: f(erstelleFranky, 'franky', 345, -20, 63),
    zoro: f(erstelleZoro, 'zoro', o.zoroDx ?? -200, -110, 67), sanji: f(erstelleSanji, 'sanji', 222, -110, 67), ruffy: f(erstelleRuffy, 'ruffy', 12, -115, 68), chopper: f(erstelleChopper, 'chopper', o.chopperDx ?? -335, -150, 69),
  };
  c.liste = [c.ruffy, c.zoro, c.sanji, c.nami, c.lysop, c.chopper, c.franky, c.robin, c.brook];
  return c;
}
/** Vordergrund-Schicht des Hains (große Seifenblasen + Grasblock) ausblenden: sie zog über Gesichter und zeigte bei tiefer Kamera grüne Blöcke. */
const ohneVordergrund = (ort) => { const s = ort.schichten[ort.schichten.length - 1]; if (s?.gruppe) s.gruppe.visible = false; };

export const szenen = [
  // ================================================================================================================ I01 (112–113)
  // Auf der Bühne (frei vom Publikum): rechts der Weltadlige, in der Mitte Okta (der Freund), links Ruffy. Schuss → Okta fällt → Ruffy geht hin → Faust ins Gesicht.
  { id: 'I01', von: 112, bis: 113, ut: 'auto', stark: ['Seifenblasen', 'schießt', 'Faust', 'Gesicht'], ein: { art: 'wirbel' },
    baue(b) {
      const ort = legeOrt(b, baueArchipel, { teil: 'auktion' }), BY = 640;
      const MS = 0.42, AX = 2210, OX = 1880, RX0 = 1610, RX1 = AX - 255;
      const adl = figur(b, erstelleWeltadliger, { x: AX, y: BY + 4, massstab: MS, ebene: 62, name: 'adl' });
      const KZ = kopfPunkt(adl);
      const okta = erstelleOkta(b.stil, { x: OX, y: BY - 6, massstab: MS }); b.ebene(okta.wurzel, 67); const oktaVorn = () => okta.wurzel.traverse((o) => { if (o.isGroup) o.renderOrder = 67; }); oktaVorn();
      const ruffy = figur(b, erstelleRuffy, { x: RX0, y: BY + 8, massstab: MS, ebene: 64, name: 'ruffy' });
      const w1 = wolke(b, 70, 9), w2 = wolke(b, 70, 7);
      const t1 = satz(112).start, tZiel = wort(112, 'schießt') - 0.4, tSchuss = wort(112, 'deinen') - 0.1, t2 = satz(113).start, tSchl = wort(113, 'schlägst'), tMitten = wort(113, 'Mitten');
      const tTreff = Math.max(wort(113, 'Mit', 2), tMitten + 0.7), tGeh = t2 + 0.1, tDa = tTreff - 0.5;
      return {
        zeichne(t) {
          ort.zeichne(t);
          // Weltadliger: hebt die Pistole, schießt auf Okta, senkt sie spöttisch; sieht Ruffy kommen; die Faust trifft ihn, er fliegt nach rechts oben aus dem Bild
          const u = Math.max(0, t - tTreff), flug = u > 0;
          ruhe(adl, t, { seed: 1, x: AX + 1500 * u, y: BY + 4 + 900 * u - 500 * u * u });
          posenFolge(adl, t, [{ t: tZiel, pose: 'stehen' }, { t: tZiel + 0.3, pose: 'schiessen' }, { t: tSchuss + 0.405, pose: 'schiessen' }, { t: tSchuss + 0.42, pose: 'stehen' }, { t: tTreff - 0.04, pose: 'stehen' }, { t: tTreff + 0.08, pose: 'getroffen' }]);
          adl.zustand.kugel = weich(t, tTreff, tTreff + 0.15);
          // Zielen/Schuss sichtbar: der Arm ist angewinkelt, die Pistole liegt VOR Oktas Armen (Ebene 68) mit der Mündung an seiner Seite; nach dem Schnitt ist sie weg
          const zielt = t >= tZiel - 0.05 && t < tSchuss + 0.42;
          setzeEbene(adl, zielt ? 68 : 62);
          if (zielt) armZu(adl, 'R', [-455, 1300], -Math.PI / 2, weich(t, tZiel, tZiel + 0.3), { knick: 1 });
          adl.zustand.muendung = weich(t, tSchuss, tSchuss + 0.02) * (1 - weich(t, tSchuss + 0.12, tSchuss + 0.24)) > 0.5 ? 1 : 0;
          gefuehl(adl, t < tSchuss + 0.1 ? 'ernst' : t < tMitten - 0.2 ? 'lachen' : 'schreck');
          schauZu(adl, t < tMitten - 0.3 ? [OX, BY + 500] : kopfPunkt(ruffy), 0.8);
          if (flug) kippe(adl, -5.5 * u, [0, 800]);
          // Okta: steht vor ihm, wird getroffen (Ruck, taumelt); liegt nach dem Schnitt am Boden
          const getr = weich(t, tSchuss, tSchuss + 0.12), liegt = t >= tSchuss + 0.42;
          okta.pose(liegt ? 'am_boden' : 'stehen'); okta.gesicht(t < tSchuss ? 'standard' : 'schreck');
          okta.wurzel.position.x = OX - (liegt ? 0 : 26 * getr); okta.wurzel.position.y = BY - 6; okta.wurzel.rotation.z = liegt ? 0 : 0.13 * getr + 0.03 * getr * Math.sin((t - tSchuss) * 24);
          okta.aktualisiere(); oktaVorn();
          // Ruffy: sieht den Schuss, erschrickt, geht hinter Okta vorbei auf den Adligen zu und schlägt ihm die Faust ins Gesicht
          gehen(ruffy, t, { x0: RX0, x1: RX1, y: BY + 8, t0: tGeh, t1: tDa, seed: 3 });
          gefuehl(ruffy, t < tSchuss ? 'ernst' : t < tSchuss + 1.0 ? 'schreck' : 'wut');
          erschrecken(ruffy, t, tSchuss + 0.03, { von: [AX, BY + 500], rest: 0.1, dauer: 0.8 });
          schauZu(ruffy, t < tSchuss ? kopfPunkt(adl) : t < t2 ? [OX - 200, BY + 200] : KZ, 0.85);
          schlag(ruffy, t, tTreff, { seite: 'L', ziel: [KZ[0] - 30, KZ[1] - 10], dauer: 0.6, gummi: true });
          if (t > tTreff - 0.25 && t < tTreff + 0.6) gefuehl(ruffy, 'schrei');
          w1.zeichne(t, tTreff, [KZ[0], KZ[1]], { radius: 150, dauer: 0.7 });
          w2.zeichne(t, tTreff + 0.3, [AX + 240, BY + 620], { radius: 220, dauer: 0.8, groesse: 1.3 });
          kamera(b, t, [
            { t: t1 - 1, auf: [ruffy, adl], fahrt: [24, 0] },                                      // Bühne: Ruffy, Okta, Weltadliger
            { t: t1 + 1.5, x: (RX0 + OX) / 2, y: BY + 480, zoom: 1.45 },                                 // Ruffy und sein Freund Okta
            { t: tZiel - 0.05, punch: adl, zoom: 1.5, tiefer: 0.9 },                              // der Adlige hebt die Pistole
            { t: tSchuss - 0.1, x: (OX + AX) / 2 - 40, y: BY + 480, zoom: 1.35 },                  // Schuss trifft Okta
            { t: tSchuss + 0.42, punch: ruffy, zoom: 1.7, tiefer: 0.7 },                          // Ruffy erschrickt, dann Wut
            { t: t2 - 0.05, auf: [ruffy], zoom: 1.5 },                                          // er geht auf ihn zu
            { t: tMitten - 0.15, punch: adl, zoom: 1.6, tiefer: 0.8 },                            // der Adlige sieht ihn kommen
            { t: tTreff - 0.55, auf: [ruffy, adl], zoom: 1.3 },                                   // Ausholen
            { t: tTreff - 0.07, x: KZ[0] - 40, y: KZ[1] - 60, zoom: 1.9 },                        // Großaufnahme: Faust im Gesicht
            { t: tTreff + 0.16, x: AX - 190, y: BY + 520, zoom: 1.15 },                           // er fliegt aus dem Bild, Ruffy steht mit der Faust
          ]);
          fertig(adl); fertig(ruffy);
          autoUt(b, [adl, ruffy], t >= t2 - 0.05 && t < tMitten - 0.15 ? { reihe: ['mitte'] } : {});   // Okta liegt unten im Bild: Schrift in die Mitte (nicht auf sein Gesicht)
        },
      };
    } },

  // ================================================================================================================ I02 (114)
  { id: 'I02', von: 114, bis: 114, ut: 'auto', stark: ['Admiral', 'Riese'], ein: { art: 'schub', richtung: 'links' },
    baue(b) {
      const ort = legeOrt(b, baueArchipel, { teil: 'hain', nr: 12 }), BO = ort.boden; ohneVordergrund(ort);
      const X0 = 1000, KX = 1850, c = crewHain(b, BO, X0);
      const kiz = figur(b, erstelleAdmiral, { x: KX, y: BO - 30, massstab: 0.46, ebene: 63, name: 'kizaru', wer: 'kizaru' });
      const kuma = figur(b, erstelleKuma, { x: -430, y: BO - 10, massstab: 0.28, ebene: 60, name: 'kuma' });
      const strahl = gruppe(b, 90), sf = form(b.stil, [[KX - 40, 3200], [KX + 40, 3200], [KX + 20, BO - 20], [KX - 20, BO - 20]], 0xfff4c0, { kontur: 0, ordnung: 0, alpha: 0.75 }); strahl.add(sf);
      const staub = wolke(b, 70, 10);
      // Mangrove, die fällt (Stamm + Krone, dreht sich um den Fuß)
      const baum = gruppe(b, 44); baum.position.set(KX + 330, BO, 0);
      baum.add(form(b.stil, [[-42, 0], [42, 0], [30, 700], [-30, 700]], 0x7a5a3a, { ordnung: 0, kontur: 1 }));
      baum.add(form(b.stil, ellipse(0, 780, 220, 150, 0, 24), 0x4e9a58, { ordnung: 1, kontur: 1 }));
      const t0 = satz(114).start, tLand = wort(114, 'kommt') + 0.1, tTritt = tLand + 0.75, tKuma = wort(114, 'Riese') - 0.25;
      const angst = [c.lysop, c.chopper, c.nami], links = [c.robin, c.brook, c.zoro, c.chopper, c.nami];
      return {
        zeichne(t) {
          ort.zeichne(t);
          const da = t >= tLand, kumaDa = weich(t, tKuma + 0.5, tKuma + 0.9);
          c.liste.forEach((f, i) => {
            ruhe(f, t, { seed: 5 + i });
            gefuehl(f, da && angst.includes(f) ? 'schreck' : 'ernst');
            erschrecken(f, t, tLand + 0.05 + 0.03 * i, { von: [KX, BO + 400], rest: 0.18, dauer: 0.9, staerke: angst.includes(f) ? 1 : 0.5 });
            schauZu(f, da ? kopfPunkt(kiz) : [KX, BO + 1500], 0.85);
            if (links.includes(f) && kumaDa > 0) schauZu(f, kopfPunkt(kuma), kumaDa);
          });
          posenFolge(c.zoro, t, [{ t: tLand + 0.1, pose: 'verschraenkt' }, { t: tLand + 0.4, pose: 'griff' }]);
          posenFolge(c.lysop, t, [{ t: tLand + 0.1, pose: 'angeber' }, { t: tLand + 0.35, pose: 'angst' }]);
          // Kizaru: Lichtstrahl schlägt ein, er formt sich, zeigt mit dem Finger: der Strahl fällt den Baum
          kiz.wurzel.visible = da; if (kiz.schatten) kiz.schatten.visible = da;
          ruhe(kiz, t, { seed: 9 }); posenFolge(kiz, t, [{ t: tLand, pose: 'stehen' }, { t: tTritt - 0.25, pose: 'stehen' }, { t: tTritt, pose: 'zeigen' }, { t: tTritt + 0.9, pose: 'zeigen' }]);
          kiz.zustand.licht = (da ? 1 : 0) * (0.5 + 0.5 * weich(t, tTritt - 0.1, tTritt + 0.1));
          strahl.visible = t > tLand - 0.35 && t < tLand + 0.25; sf.scale.x = 1; sf.position.x = 0; strahl.scale.set(1, 1, 1);
          sf.visible = true; sf.traverse((o) => { if (o.material?.uniforms?.alpha) o.material.uniforms.alpha.value = 0.75 * klemme(1.3 - Math.abs(t - tLand) * 3.5); });
          staub.zeichne(t, tLand, [KX, BO + 20], { radius: 220, dauer: 0.9 });
          baum.rotation.z = -1.4 * Math.pow(weich(t, tTritt + 0.1, tTritt + 0.95), 2);
          // Kuma tritt links zwischen den Stämmen hervor
          gehen(kuma, t, { x0: 180, x1: 560, t0: tKuma - 0.1, t1: tKuma + 1.7, seed: 4 });
          kam(b, t, [
            { t: t0 - 1, x: X0 + 10, y: BO + 560, zoom: 1.08, fahrt: [20, 0] },                   // die Crew, kampfbereit
            { t: tLand - 0.35, x: KX + 150, y: BO + 640, zoom: 1.0 },                              // Lichtstrahl → Kizaru, Fingerzeig, Baum fällt
            { t: tKuma - 0.05, x: 770, y: BO + 900, zoom: 1.05 },                             // der Riese mit den Bärenohren
            { t: tKuma + 1.35, auf: [c.zoro, c.ruffy, c.sanji], zoom: 1.3 },                      // die Crew zwischen beiden
          ]);
          for (const f of [...c.liste, kiz, kuma]) fertig(f);
          autoUt(b, [...c.liste, kiz, kuma]);
        },
      };
    } },

  // ================================================================================================================ I03 (115–116)
  // Zoro steht allein vor der Crew. Kuma (links, gespiegelt) legt ihm die Tatze auf: Zoro ist weg. Dann verschwinden die anderen einzeln, Lichter fliegen in alle Richtungen.
  { id: 'I03', von: 115, bis: 116, ut: 'auto', stark: ['Zoro', 'weg', 'einzeln', 'Ferne'], ein: { art: 'iris', punkt: [540, 1000] },
    baue(b) {
      const ort = legeOrt(b, baueArchipel, { teil: 'hain', nr: 12 }), BO = ort.boden; ohneVordergrund(ort);
      const X0 = 1560, ZX = 780, c = crewHain(b, BO, X0, M45, { zoroDx: ZX - X0, robinDx: 480 });
      const kuma = figur(b, erstelleKuma, { x: ZX - 330, y: BO - 10, massstab: 0.28, ebene: 60, name: 'kuma' });
      kuma.wurzel.scale.x *= -1;                                                                     // er steht links und greift nach rechts
      const pw = wolke(b, 71, 9), st = lichtStreifen(b, 80, 8), abdruck = pfote(b, 41, 0x4a7a3a);
      const t1 = satz(115).start, tTipp = wort(115, 'berührt') + 0.3, tWeg = wort(115, 'weg'), t2 = satz(116).start, tFerne = wort(116, 'Ferne');
      const reihe = [c.robin, c.brook, c.franky, c.lysop, c.nami, c.sanji, c.chopper], tz0 = t2 + 0.2, dt = Math.max(0.16, (tFerne - 0.45 - tz0) / reihe.length);
      const zeiten = new Map(reihe.map((f, i) => [f, tz0 + i * dt])), puffs = reihe.map(() => wolke(b, 71, 6));
      const ZY = BO - 110, ZK = kopfPunkt(c.zoro);
      return {
        zeichne(t) {
          ort.zeichne(t);
          c.liste.forEach((f, i) => ruhe(f, t, { seed: 2 + i }));
          const hand = weich(t, tTipp - 0.55, tTipp), zw = t >= tWeg - 0.03;
          // Kuma: zieht den Handschuh ab, die Tatze senkt sich auf Zoros Kopf
          ruhe(kuma, t, { seed: 4 }); posenFolge(kuma, t, [{ t: t1 - 0.4, pose: 'handschuh_ausziehen' }, { t: tTipp - 0.55, pose: 'handschuh_ausziehen' }, { t: tTipp - 0.2, pose: 'handflaeche' }, { t: tWeg + 0.8, pose: 'handflaeche' }, { t: tWeg + 1.5, pose: 'stehen' }]);
          if (hand > 0 && t < tWeg + 0.8) { greifen(kuma, 'R', [ZK[0] - 10, ZK[1] + 95], hand, { hand: 'offen' }); kuma.zustand.arm.R = 'vor'; kuma.zustand.pfoten.R = 1; kuma.zustand.handschuh.R = 0; }
          schauZu(kuma, ZK, 0.7);
          // Zoro: Hand am Schwert, schaut hoch, erschrickt; dann ist er weg
          posenFolge(c.zoro, t, [{ t: t1 - 1, pose: 'griff' }, { t: tWeg, pose: 'griff' }]);
          gefuehl(c.zoro, t < tTipp - 0.3 ? 'wut' : 'schreck'); schauZu(c.zoro, kopfPunkt(kuma), 0.9);
          c.zoro.wurzel.visible = !zw; if (c.zoro.schatten) c.zoro.schatten.visible = !zw;
          pw.zeichne(t, tWeg - 0.03, [ZX, ZY + 380], { radius: 190, dauer: 0.8, groesse: 1.3 });
          abdruck.zeichne(t, tWeg - 0.03, [ZX, ZY - 10], 0.9);
          // die anderen verschwinden einzeln (je eine Staubwolke)
          reihe.forEach((f, i) => {
            const tz = zeiten.get(f), weg = t >= tz; f.wurzel.visible = !weg; if (f.schatten) f.schatten.visible = !weg;
            const p = f.wurzel.position; puffs[i].zeichne(t, tz, [p.x, p.y + 330], { radius: 150, dauer: 0.6, groesse: 1.1 });
            gefuehl(f, t < tWeg ? 'ernst' : 'schreck'); schauZu(f, t < tWeg ? ZK : kopfPunkt(c.ruffy), 0.8);
          });
          gefuehl(c.ruffy, t < tWeg ? 'schreck' : t < t2 ? 'schreck' : 'schrei');
          schauZu(c.ruffy, [ZX, ZY + 500], 0.9);
          erschrecken(c.ruffy, t, tWeg + 0.05, { von: [ZX, BO + 400], rest: 0.25, dauer: 0.9 });
          if (t > t2) { const rb = reihe.find((f) => t >= zeiten.get(f) - 0.25 && t < zeiten.get(f) + 0.2); if (rb) schauZu(c.ruffy, [rb.wurzel.position.x, BO + 600], 0.9); }
          if (t > tFerne - 0.3) { schauZu(c.ruffy, [X0, BO + 1800], 0.9); greifen(c.ruffy, 'L', [X0 + 190, BO + 900], weich(t, tFerne - 0.3, tFerne), { hand: 'offen' }); }
          st.zeichne(t, tFerne - 0.45, [X0, BO + 1700], { dauer: 1.5, weite: 1000, y0: 0.8 });
          kam(b, t, [
            { t: t1 - 1, x: ZX - 170, y: BO + 800, zoom: 0.95 },                                   // Kuma und Zoro ganz
            { t: tTipp - 0.5, x: ZX - 130, y: BO + 835, zoom: 1.1 },                               // die Tatze senkt sich auf Zoro
            { t: tWeg - 0.02, x: ZX, y: ZY + 520, zoom: 1.5 },                                    // weg: Staub und Tatzenabdruck
            { t: tWeg + 0.6, punch: c.ruffy, zoom: 1.6, tiefer: 0.8 },                            // Ruffy starrt
            { t: t2 - 0.05, x: X0 + 60, y: BO + 560, zoom: 1.05 },                                // einer nach dem anderen verschwindet
            { t: tFerne - 0.32, x: X0, y: BO + 1720, zoom: 1.0, fahrt: [0, 60] },                 // Lichter fliegen in alle Richtungen
            { t: tFerne + 0.5, auf: [c.ruffy], zoom: 1.45 },                                      // Ruffy allein
          ]);
          for (const f of [...c.liste, kuma]) fertig(f);
          autoUt(b, [...c.liste, kuma], t < tWeg + 0.58 ? { reihe: ['mitte'] } : {});   // Kuma ist gespiegelt (Kopf-Rahmen greift nicht): Schrift fest in die Mitte, unter sein Gesicht und über Zoros Kopf
        },
      };
    } },

  // ================================================================================================================ I04 (117)
  { id: 'I04', von: 117, bis: 117, ut: 'auto', stark: ['keinen', 'Freund', 'retten'], ein: { art: 'reissschwenk', richtung: 'rechts' },
    baue(b) {
      const ort = legeOrt(b, baueArchipel, { teil: 'hain', nr: 12 }), BO = ort.boden; ohneVordergrund(ort);
      const RX = 620, RY = BO - 60, KX = RX + 640;
      const ruffy = figur(b, erstelleRuffy, { x: RX, y: RY, massstab: 0.56, ebene: 66, name: 'ruffy' });
      const kuma = figur(b, erstelleKuma, { x: KX, y: BO - 10, massstab: 0.28, ebene: 60, name: 'kuma' });
      const staub = [wolke(b, 71, 5), wolke(b, 71, 5)], pw = wolke(b, 71, 9), abdruck = pfote(b, 41, 0x4a7a3a);
      const t1 = satz(117).start, tEnd = satz(117).ende, tEin = wort(117, 'einzigen'), tRet = wortEnde(117, 'retten');
      const KX2 = RX + 330, tWeit = wort(117, 'retten') - 0.05, tPuff = tEnd + 0.07;                 // Weitbild: Kuma steht dicht hinter ihm, die Tatze senkt sich auf seinen Kopf; bei tPuff ist Ruffy weg
      const Z = zitat(117);
      return {
        zeichne(t) {
          ort.zeichne(t);
          // Ruffy: auf beiden Knien, hämmert mit den Fäusten abwechselnd auf den Boden, schreit, weint
          ruhe(ruffy, t, { seed: 2, x: RX, y: RY });
          knieSitz(ruffy, 1, { hoch: 0.5 });
          const K = ruffy.knochen, takt = (t - t1) * 8.5, hz = (s) => Math.pow(Math.max(0, Math.sin(takt + s)), 1.5), M = 0.56;
          K.kopf.rotation.z += 0.05 * Math.sin(takt * 0.5); K.brust.rotation.z += 0.05 * Math.sin(takt);
          K.becken.position.y -= 14 * (hz(0) < 0.2 || hz(Math.PI) < 0.2 ? 1 : 0.3);
          for (const [X, s, q] of [['L', 0, 1], ['R', Math.PI, -1]]) greifen(ruffy, X, [RX + q * 235 * M, RY + (40 + 330 * hz(s)) * M], 1, { handWinkel: Math.PI + q * 0.15, hand: 'faust' });
          gefuehl(ruffy, t < tEin ? 'schrei' : 'weinen'); ruffy.zustand.traenen = weich(t, t1 + 0.4, t1 + 1.2);
          if (Z) sprechen(ruffy, t, Z.woerter, { geste: false });
          staub.forEach((w, i) => { const n = Math.floor((takt + (i ? 0 : Math.PI) - 4.71) / 6.283), tt = t1 + (n * 6.283 + 4.71 - (i ? 0 : Math.PI)) / 8.5; w.zeichne(t, t < tPuff ? tt : t + 9, [RX + (i ? -1 : 1) * 235 * M, RY + 20], { radius: 60, dauer: 0.5, hoch: 30, groesse: 0.7 }); });
          // Kuma (dicht rechts hinter ihm, erst im Weitbild zu sehen) senkt die Tatze auf Ruffys Kopf: Berührung → Ruffy ist weg (Staub, Tatzenabdruck)
          const weg = t >= tPuff, hand = weich(t, tWeit, tRet - 0.03), kR = kopfPunkt(ruffy);
          ruhe(kuma, t, { seed: 4, x: t < tWeit ? KX : KX2, y: BO - 10 }); posenFolge(kuma, t, [{ t: t1, pose: 'handschuh_ausziehen' }, { t: tWeit, pose: 'handschuh_ausziehen' }, { t: tWeit + 0.25, pose: 'handflaeche' }]);
          if (hand > 0) { haltFuesse(kuma, () => { const K = kuma.knochen; K.becken.position.y -= 0.17 * masse(kuma).bein * hand; K.bauch.rotation.z += 0.42 * hand; K.brust.rotation.z += 0.3 * hand; });   // er beugt sich zu dem Knienden hinunter
            greifen(kuma, 'R', [kR[0] + 12, kR[1] + 118], hand, { hand: 'offen' }); kuma.zustand.arm.R = 'vor'; kuma.zustand.pfoten.R = 1; kuma.zustand.handschuh.R = 0; }
          schauZu(kuma, [RX, BO + 300], 0.7);
          ruffy.wurzel.visible = !weg; if (ruffy.schatten) ruffy.schatten.visible = !weg;
          pw.zeichne(t, tPuff, [RX, RY + 250], { radius: 190, dauer: 0.8, groesse: 1.3 });
          abdruck.zeichne(t, tPuff, [RX, RY - 10], 0.9);
          kam(b, t, [
            { t: t1 - 1, auf: [ruffy], zoom: 1.75 },                                               // er kniet und hämmert auf den Boden
            { t: tEin - 0.1, punch: ruffy, zoom: 2.2, tiefer: 0.5 },                               // Gesicht: er schreit es hinaus
            { t: tWeit, x: RX + 190, y: BO + 880, zoom: 0.88 },                                    // Kuma steht hinter ihm, die Tatze senkt sich auf seinen Kopf: weg
          ]);
          fertig(ruffy); fertig(kuma);
          autoUt(b, [ruffy, kuma]);
        },
      };
    } },

  // ================================================================================================================ I05 (118–119)
  // Ruffy stürzt taumelnd vom Himmel, schlägt neben dem Teich ein (Krater mit Rand und Rissen), liegt verdreht auf dem Rücken. Drei Kriegerinnen
  // laufen herbei und knien sich um ihn. Am Ende fliegen acht Lichter mit Schweif über den Himmel auseinander (Schlussbild: Himmel über dem Kraterrand).
  { id: 'I05', von: 118, bis: 119, ut: 'auto', stark: ['allein', 'Frauen', 'verstreut'], ein: { art: 'zoomPunkt', punkt: [540, 900] },
    baue(b) {
      const ort = legeOrt(b, baueFrauen, { teil: 'krater', zeit: 'tag' }), BO = ort.boden;
      const KX = ort.anker?.krater_boden?.[0] ?? 1050, LX = KX - 400, LY = BO - 118, MS = 0.46;
      const ruffy = figur(b, erstelleRuffy17x, { x: LX, y: LY, massstab: MS, ebene: 64, name: 'ruffy' });
      const AP = [[-390, 80, 61, -760], [390, 70, 62, 800], [40, 160, 60, 900]];
      const am = AP.map(([dx, dy, eb], i) => figur(b, erstelleAmazone, { nr: i, x: LX + dx, y: BO + dy, massstab: 0.4, ebene: eb, name: 'amazone' + i }));
      // Einschlagkrater: dunkle Mulde, aufgeworfener Rand aus Brocken, Risse
      let zi = 0; const loch = gruppe(b, 58), rz = () => zufall(41, zi++);
      loch.add(form(b.stil, ellipse(LX, BO - 72, 400, 78, 0, 30), 0x6e5638, { ordnung: 0, kontur: 0.9 })); loch.add(form(b.stil, ellipse(LX, BO - 80, 320, 54, 0, 30), 0x3e2e1c, { ordnung: 1, kontur: 0.5 }));
      for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.2, x = LX + Math.cos(a) * 405, y = BO - 72 + Math.sin(a) * 80, w = 46 + 40 * rz(), h = 26 + 30 * rz() + (Math.sin(a) > 0 ? 18 : 0);
        loch.add(form(b.stil, [[x - w, y - 10], [x - w * 0.5, y + h], [x + w * 0.2, y + h * 0.7], [x + w, y + h * 0.9 * rz()], [x + w * 0.8, y - 12]], i % 2 ? 0x8a7458 : 0x7a6448, { ordnung: Math.sin(a) > 0 ? 0.5 : 3, kontur: 0.8 })); }
      for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + 0.5, r0 = 420, r1 = 520 + 120 * rz(), p = (r, da) => [LX + Math.cos(a + da) * r, BO - 72 + Math.sin(a + da) * r * 0.2];
        loch.add(form(b.stil, [p(r0, -0.02), p((r0 + r1) / 2, 0.05), p(r1, 0), p((r0 + r1) / 2, 0.02), p(r0, 0.02)], 0x3a2c1c, { ordnung: 0.2, kontur: 0 })); }
      loch.visible = false;
      const staub = wolke(b, 71, 12), staub2 = wolke(b, 59, 8, 0xc8b89a);
      const lichter = schweife(b, 10, [0x8fe08a, 0xffb060, 0xffe070, 0x8ac8ff, 0xffa0c0, 0xc8a0f0, 0x70e0e0, 0xf4f4f4]);
      // Kraterrand im Vordergrund der Schluss-Einstellung (die Kamera schaut über die Felskante in den Himmel)
      const kante = gruppe(b, 86), kp = [[200, 100]]; for (let x = 200; x <= 1900; x += 85) kp.push([x, 800 + 60 * Math.sin(x * 0.011) + 46 * rz()]); kp.push([1900, 100]);
      kante.add(form(b.stil, kp, 0x6a5a48, { ordnung: 0, kontur: 1 })); kante.add(form(b.stil, kp.map(([x, y]) => [x, y - 90 - 40 * Math.sin(x * 0.02)]), 0x57493a, { ordnung: 1, kontur: 0 }));
      for (let i = 0; i < 9; i++) { const x = 300 + i * 180 + 60 * rz(), y = 800 + 60 * Math.sin(x * 0.011); kante.add(form(b.stil, [[x - 12, y - 20], [x - 70, y + 120], [x - 10, y + 60], [x + 6, y + 170], [x + 30, y + 60], [x + 90, y + 110], [x + 14, y - 20]], i % 2 ? 0x4e9a58 : 0x3f8a4c, { ordnung: 2, kontur: 0.7 })); }
      kante.visible = false;
      const t1 = satz(118).start, tAllein = wort(118, 'allein'), tFrauen = wort(118, 'Frauen'), t2 = satz(119).start, tEnd = satz(119).ende;
      const tDaR = satz(117).ende + 0.07;
      const tHit = Math.min(tAllein, t1 + 1.3) - 0.02, tFall0 = tHit - 1.1, tLauf = tHit + 0.45, tDa = Math.max(tLauf + 0.9, tFrauen - 0.15), tSchluss = t2 + 1.0;
      return {
        zeichne(t) {
          ort.zeichne(t);
          const fall = klemme((t - tFall0) / (tHit - tFall0)), liegt = t >= tHit;
          const y = liegt ? LY : mische(BO + 3600, LY + 60, fall * fall);
          loch.visible = liegt; kante.visible = false;
          // Ruffy: taumelt kopfüber herab → Einschlag → liegt verdreht auf dem Rücken, hebt benommen den Kopf, schaut in den Himmel
          ruhe(ruffy, t, { seed: 2, x: LX, y, staerke: liegt ? 0.5 : 1 });
          ruffy.wurzel.visible = t >= tDaR; if (ruffy.schatten) ruffy.schatten.visible = liegt;     // erst da, wenn Kuma ihn in I04 weggeschickt hat (sonst doppelt im Übergang); im Sturz kein Bodenschatten
          const R = ruffy.knochen, RZ = ruffy.zustand;
          if (!liegt) {
            mitGewicht(ruffy, 1, () => ruffy.pose('schrei'), { fuesse: false });
            const w = Math.sin(t * 19); R.oberarm_L.rotation.z += 1.2 + 0.5 * w; R.oberarm_R.rotation.z -= 1.0 - 0.5 * w; R.oberschenkel_L.rotation.z += 0.5 * w; R.oberschenkel_R.rotation.z -= 0.4 * w; R.unterschenkel_L.rotation.z -= 0.6; R.unterschenkel_R.rotation.z += 0.4;
            RZ.nacken = 0; gefuehl(ruffy, 'schrei'); kippe(ruffy, Math.PI * 3 * (1 - fall * fall) + Math.PI, [0, 760]);
          } else {
            mitGewicht(ruffy, 1, () => ruffy.pose('am_boden'), { fuesse: false });
            const auf = weich(t, tHit + 0.9, tHit + 1.5), zuck = Math.exp(-(t - tHit) * 5) * Math.sin((t - tHit) * 30);
            R.unterschenkel_R.rotation.z += 0.75; R.oberschenkel_R.rotation.z += 0.3; R.unterschenkel_L.rotation.z -= 0.35; R.unterarm_L.rotation.z += 0.5 + 0.2 * zuck; R.oberarm_R.rotation.z += 0.35;
            R.kopf.rotation.z += 0.28 * auf + 0.1 * zuck; R.hals.rotation.z += 0.12 * auf;
            ruffy.wurzel.position.y = LY + 30 * Math.abs(zuck);
            gefuehl(ruffy, t < t2 - 0.1 ? 'schreck' : 'traurig'); RZ.hut = false;
          }
          staub.zeichne(t, tHit, [LX, BO - 20], { radius: 420, dauer: 0.9, groesse: 1.2, hoch: 160 });
          staub2.zeichne(t, tHit + 0.05, [LX, BO + 40], { radius: 300, dauer: 1.1, groesse: 1.3, hoch: 260 });
          // Drei Kriegerinnen laufen herbei (von links und rechts) und knien sich um ihn
          am.forEach((f, i) => {
            const [dx, dy, , von] = AP[i], zx = LX + dx, da = t >= tLauf - 0.05; f.wurzel.visible = da; if (f.schatten) f.schatten.visible = da;
            if (t < tDa - 0.02 + i * 0.12) rennen(f, t, { x0: LX + von, x1: zx, y: BO + dy, t0: tLauf + i * 0.12, t1: tDa + i * 0.12, seed: 20 + i });
            else { ruhe(f, t, { seed: 20 + i, x: zx, y: BO + dy }); const kn = weich(t, tDa + 0.15 + i * 0.2, tDa + 0.7 + i * 0.2);
              if (i === 2) knien(f, kn, { bein: 'beide', haende: false }); else knien(f, kn, { bein: i ? 'L' : 'R', haende: 'knie' });
              if (i !== 2) greifen(f, i ? 'R' : 'L', [LX + (i ? 250 : -270), BO + 130], kn * 0.9, { hand: 'offen' }); }
            gefuehl(f, t < tDa + 0.5 ? 'schreck' : i === 1 ? 'ernst' : 'neutral'); schauZu(f, [LX - 120, BO + 20], 0.9);
          });
          // Acht Lichter (die Crew) fliegen mit Schweif über den Himmel auseinander und verschwinden hinter dem Kraterrand
          for (let i = 0; i < 8; i++) { const u = anteil(t, tSchluss - 0.1 + i * 0.07, tSchluss + 2.6 + i * 0.07), a = (i / 8) * 6.283 + 0.4, d = 110 + 1250 * u;
            lichter.setze(i, [KX + Math.cos(a) * d, BO + 1700 + Math.sin(a) * d * 0.8], Math.atan2(Math.sin(a) * 0.8, Math.cos(a)), 1.5 - 0.8 * u, t >= tSchluss - 0.1 + i * 0.07 && u < 1); }
          const kR = kopfPunkt(ruffy);
          kam(b, t, [
            { t: t1 - 1, x: LX, y: y + 330, zoom: 1.2 },                                           // er stürzt, die Kamera fällt mit
            { t: tHit - 0.08, x: LX, y: BO + 540, zoom: 1.3 },                                     // Einschlag
            { t: tHit + 0.95, x: kR[0] + 120, y: kR[1] + 130, zoom: 1.8 },                         // er liegt benommen da
            { t: tDa - 0.45, x: LX + 10, y: BO + 560, zoom: 1.12 },                                 // die Kriegerinnen sind da, knien sich hin
            { t: t2 - 0.05, x: kR[0] + 70, y: kR[1] + 40, zoom: 2.4 },                           // er schaut in den Himmel
            { t: tSchluss, x: KX, y: BO + 1100, zoom: 0.8, fahrt: [0, 200] },                      // Schlussbild wie bisher: Himmel über dem Krater, die Lichter
          ]);
          fertig(ruffy); am.forEach(fertig);
          autoUt(b, [ruffy, ...am]);
        },
      };
    } },
];
