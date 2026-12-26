// _pruef_dinge.js – Probe des unabhängigen Prüfers für das Paket „dinge“ (flach2d/dinge_ace_plus.js, orte/ace_teile.js). Nur mit o=test:pruef_dinge;ohneut:1;a:<ansicht>
// Ansichten: deck_netz · deck_strich · deck_suppe · deck_schale · wand_roll · banaro · grab · brand · hutkopf · kuchen2 · schnecke_nah · rucksack_geh · garp_geh · frucht_vorn · zeitung_vgl
// ;k:0…1 stellt den Zustand fest ein. ;nm:<Zahl> = Maßstab des Netzes.
import * as THREE from 'three';
import {
  erstelleDunkleFrucht, erstelleKuchen, erstelleSuppenschale, erstelleNetz, erstelleBrief, erstelleRucksack, erstelleAceHut, erstelleBluete,
  erstelleTuchbuendel, erstelleSprechSchnecke, erstelleTrinkschale, erstelleDecke, erstelleAceZeitung,
} from '/flach2d/dinge_ace_plus.js';
import { erstelleZeitung, erstelleStrohhut, erstelleTeufelsfrucht, erstelleFeuerfrucht, erstelleBierkrug, erstelleVivreCard, erstelleSchatzkiste } from '/flach2d/dinge_plus.js';
import { erstelleAce, SK as ACE_SK } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleThatch, FILM_MASSSTAB as TH_FM } from '/flach2d/figur_thatch_plus.js';
import { erstelleMarco } from '/flach2d/figur_marco_plus.js';
import { erstelleBlackbeard, FILM_MASSSTAB as BB_FM } from '/flach2d/figur_blackbeard_plus.js';
import { erstelleWhitebeard, FILM_MASSSTAB as WB_FM } from '/flach2d/figur_whitebeard_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { baue as baueWbDeck } from '../orte/whitebeard_deck.js';
import { baue as baueBanaro } from '../orte/banaro.js';
import { baue as baueGrab } from '../orte/treppe_grab.js';
import { satz, weich } from '../motor/zeit.js';
import { flaeche } from '../motor/effekte2d.js';
import { ruhe, gehen, sitzen, gefuehl, armZu, greifen, halten, fertig, masse, punktWelt, handPunkt, sitzHoehe, mitGewicht, schauZu } from '../motor/bewegung_plus.js';
import { gruppe, figur, kamera, sitzKiste, legeOrt } from './hilf_plus.js';
import { ding } from './hilf_faeden.js';
import { Ort } from '../orte/bau_ort.js';
import { strichliste } from '../orte/ace_teile.js';

const BO = 400, MS = 0.45;
const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const sg = (X) => (X === 'L' ? 1 : -1);
function handBei(fig, X, aus, hoch, hw = null) {
  const M = masse(fig), s = fig.punkte()['oberarm_' + X].p, L = M.OA + M.UA;
  armZu(fig, X, [s[0] + sg(X) * aus * L, s[1] + hoch * L], hw); fig.zustand.arm[X] = 'vor';
  return fig;
}
const aufrecht = (fig, X, extra = 0) => -fig.punkte()['hand_' + X].a - fig.wurzel.rotation.z + extra;
const dingPunkt = (d, name, von = 'griff') => { const P = d.d.punkte(), a = P[name].p, g = P[von].p; return [d.halter.position.x + (a[0] - g[0]) * d.massstab, d.halter.position.y + (a[1] - g[1]) * d.massstab]; };
const kameraFest = (b, x, y, zoom) => kamera(b, 0, [{ t: -1, x, y, zoom }]);
const K = (b, t, t0, a = 0.3, e = 2.3) => (b.o.k != null ? +b.o.k : weich(t, t0 + a, t0 + e));
function boden(b, farbe = 0xcfe3ee) {
  b.hintergrund = new THREE.Color(farbe);
  const hg = gruppe(b, 10);
  hg.add(flaeche(b.stil, R(-1500, BO + 40, 2600, 3200), farbe, { ordnung: 0 }));
  hg.add(flaeche(b.stil, R(-1500, -600, 2600, BO + 40), 0xf1ead8, { ordnung: 1 }));
  for (let x = -1400; x <= 2500; x += 100) hg.add(flaeche(b.stil, R(x - 2, BO - 70, x + 2, BO + 40), x % 500 === 0 ? 0x8a7a5a : 0xc9bea2, { ordnung: 2 }));
  return hg;
}

const ANSICHT = {
  // E01 im echten Ort: Netz hängt am Anker kran, Ace sitzt darin, Marco steht am Anker netz_zug
  deck_netz(b, t0) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'tag', striche: 103 }), A = ort.anker, NM = +(b.o.nm ?? 0.8), TL = +(b.o.tl ?? 60);
    const marco = figur(b, erstelleMarco, { x: A.netz_zug[0], y: A.netz_zug[1], massstab: MS, ebene: 62, name: 'marco' });
    const nh = ding(b, erstelleNetz, { massstab: NM, ebene: 57, punkt: 'haken', schicht: 'hinten' }), nv = ding(b, erstelleNetz, { massstab: NM, ebene: 59, punkt: 'haken', schicht: 'vorn' });
    const ace = figur(b, erstelleAce, { x: 620, y: 500, massstab: MS, ebene: 58, name: 'ace', hut: false, schatten: false });
    return (t) => {
      ort.zeichne(t);
      ruhe(marco, t, { seed: 3, x: A.netz_zug[0], y: A.netz_zug[1], staerke: 0.4 });
      const sw = 0.06 * Math.sin((t - t0) * 1.6);
      for (const n of [nh, nv]) { Object.assign(n.zustand, { last: 1, schwing: sw, tropfen: 1, zeit: t, tauL: TL }); n.neu(); n.halter.position.set(A.kran[0], A.kran[1], 0); }
      const P = nv.d.punkte(), W = (n) => [A.kran[0] + (P[n].p[0] - P.haken.p[0]) * NM, A.kran[1] + (P[n].p[1] - P.haken.p[1]) * NM];
      const sitz = W('sitz'), bod = W('boden');
      ruhe(ace, t, { seed: 7, x: sitz[0], y: bod[1] + 34, staerke: 0.3 }); sitzen(ace, sitz[1] - 20, 1); gefuehl(ace, 'ernst');
      console.log('pruef netz', JSON.stringify({ NM, TL, sitz, bod, deck: ort.boden }));
      kameraFest(b, 560, 860, 0.95); fertig(marco); fertig(ace);
    };
  },
  // Strichliste des Orts (opt.striche) neben der Strichliste aus ace_teile.js (rechts daneben, gleiche Zahl)
  deck_strich(b) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'tag', striche: 103 }), A = ort.anker;
    const o2 = new Ort(b, { breite: 4800, hoehe: 2600, boden: BO }), m = o2.schicht(27, 1).maler({ kontur: 0 });
    const r = strichliste(m, A.strichliste[0] + 560, A.strichliste[1], 103, { art: 'kreide', jeZeile: 5 });
    console.log('pruef strich', JSON.stringify(r));
    const o = o2.fertig({}); for (const s of o.schichten) b.ebene(s.gruppe, s.ebene, { parallaxe: s.parallaxe });
    const ace = figur(b, erstelleAce, { x: -200, y: BO, massstab: MS, ebene: 62, name: 'ace' });
    return (t) => { ort.zeichne(t); ruhe(ace, t, { seed: 7, x: -200, y: BO }); kameraFest(b, -200, 900, 1.0); fertig(ace); };
  },
  // E02 im echten Ort, Abend, Feuer: Ace (mit Hut) sitzt mit Decke auf der linken Sitzkiste, Marco reicht die Schale mit LINKS, Ace fasst mit RECHTS an den Rand
  deck_suppe(b, t0) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'abend', feuer: true }), A = ort.anker;
    const ace = figur(b, erstelleAce, { x: A.am_feuer_l[0], y: A.am_feuer_l[1], massstab: MS, ebene: 60, name: 'ace' });
    const marco = figur(b, erstelleMarco, { x: 900, y: 400, massstab: MS, ebene: 64, name: 'marco' });
    const sc = ace.wurzel.scale.x, dh = ding(b, erstelleDecke, { massstab: sc, ebene: 59, schicht: 'hinten' }), dv = ding(b, erstelleDecke, { massstab: sc, ebene: 61, schicht: 'vorn' });
    const schale = ding(b, erstelleSuppenschale, { massstab: MS, ebene: 65, loeffel: false });
    return (t) => {
      ort.zeichne(t);
      ruhe(ace, t, { seed: 7, x: A.am_feuer_l[0], y: A.am_feuer_l[1], staerke: 0.5 }); sitzen(ace, A.am_feuer_l_oben[1], 1, { haende: false }); gefuehl(ace, 'ernst');
      ruhe(marco, t, { seed: 3, x: 900, y: 400, staerke: 0.5 }); handBei(marco, 'L', 0.52, -0.5, 1.5); marco.zustand.hand.L = 'offen';
      schale.zustand.dampfT = t; schale.zustand.neigen = 0.1 * Math.sin((t - t0) * 2); schale.neu();
      halten(marco, 'L', schale.halter, { faust: false, winkel: aufrecht(marco, 'L') });
      fertig(marco);
      const rd = dingPunkt(schale, 'rand_l'); // nach fertig(marco) steht der Halter
      greifen(ace, 'R', [rd[0] + 150, rd[1] - 10], 1, { hand: 'offen' });
      fertig(ace);
      const rl = dingPunkt(schale, 'rand');
      console.log('pruef suppe rand', JSON.stringify({ rd, rl, hand: handPunkt(ace, 'R') }));
      const W = ace.punkte(), S = (W.oberarm_L.p[0] - W.oberarm_R.p[0]) / 2 + 40;
      for (const d of [dh, dv]) { Object.assign(d.zustand, { schulter: S, laenge: 600, zu: 0.75, nass: 1, zeit: t, wind: (t - t0) * 2 }); d.neu(); const p = punktWelt(ace, 'hals'); d.halter.position.set(p[0], p[1], 0); }
      kameraFest(b, 1080, 760, 1.3);
    };
  },
  // Whitebeard thront am Anker sitz mit der Trinkschale (Ding) in der linken Hand, eine zweite Schale steht auf dem Fass am Anker tisch_oben
  deck_schale(b, t0) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'deck', zeit: 'tag' }), A = ort.anker;
    const WM = MS * WB_FM, wb = figur(b, erstelleWhitebeard, { x: A.sitz[0], y: A.sitz[1], massstab: WM, ebene: 60, name: 'whitebeard' });
    const s1 = ding(b, erstelleTrinkschale, { massstab: WM, ebene: 61 }), s2 = ding(b, erstelleTrinkschale, { massstab: WM, ebene: 63 });
    return (t) => {
      ort.zeichne(t);
      ruhe(wb, t, { seed: 3, x: A.sitz[0], y: A.sitz[1], staerke: 0.4 }); mitGewicht(wb, 1, () => wb.pose('thronen'));
      handBei(wb, 'L', 0.3, -0.3, 1.5); wb.zustand.hand.L = 'offen'; s1.zustand.neigen = 0.25 * weich(t, t0 + 0.5, t0 + 1.5); s1.neu();
      halten(wb, 'L', s1.halter, { faust: false, winkel: aufrecht(wb, 'L') });
      s2.zustand.fuell = 0.2; s2.neu(); s2.halter.position.set(A.tisch_oben[0], A.tisch_oben[1], 0);
      kameraFest(b, 2000, 900, 0.85); fertig(wb);
    };
  },
  // F02 im echten Ort 'wand' bei Nacht: die Frucht rollt von roll_start nach roll_ende, mit Schein
  wand_roll(b, t0) {
    const ort = legeOrt(b, baueWbDeck, { teil: 'wand' }), A = ort.anker;
    const fr = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 64, punkt: 'boden' });
    const thatch = figur(b, erstelleThatch, { x: 250, y: BO, massstab: MS * TH_FM, ebene: 62, name: 'thatch' });
    const f2 = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 63 });
    return (t) => {
      ort.zeichne(t);
      const k = K(b, t, t0, 0.2, 2.6), x = A.roll_start[0] + 300 + (A.roll_ende[0] - A.roll_start[0] - 300) * k;
      fr.zustand.roll = -(x - A.roll_start[0] - 300) / (95 * MS); fr.zustand.schein = 0.6; fr.zustand.scheinT = t; fr.neu(); fr.halter.position.set(x, BO, 0);   // rollt nach rechts
      ruhe(thatch, t, { seed: 5, x: 250, y: BO, staerke: 0.5 }); thatch.hebeFrucht(1); thatch.zustand.hand.R = 'halten';
      f2.zustand.schein = 1; f2.zustand.scheinT = t; f2.neu(); halten(thatch, 'R', f2.halter, { faust: false, versatz: [0, 50], winkel: aufrecht(thatch, 'R') });   // Frucht VOR der Hand (Ebene 63)
      console.log('pruef roll', fr.zustand.roll.toFixed(2));
      kameraFest(b, 560, 760, 1.2); fertig(thatch);
    };
  },
  // G03: Hut fällt und liegt am Anker hut, Nacht
  banaro(b, t0) {
    const ort = legeOrt(b, baueBanaro, { zeit: 'nacht' }), A = ort.anker, HM = MS * ACE_SK;
    const ace = figur(b, erstelleAce, { x: A.ace[0], y: A.ace[1], massstab: MS, ebene: 62, name: 'ace', hut: false });
    const h = ding(b, erstelleAceHut, { massstab: HM, ebene: 64, punkt: 'boden' }), h3 = ding(b, erstelleAceHut, { massstab: HM, ebene: 64, punkt: 'mitte' });
    return (t) => {
      ort.zeichne(t);
      ruhe(ace, t, { seed: 7, x: A.ace[0], y: A.ace[1] }); gefuehl(ace, 'ernst');
      h.zustand.staub = 1; h.zustand.kipp = 0.12; h.neu(); h.halter.position.set(A.hut[0], A.hut[1] - 20, 0);
      const f = K(b, t, t0, 0.1, 2.6); h3.zustand.kipp = -0.6 + 1.4 * f; h3.zustand.riemen = +(b.o.riemen ?? 1); h3.neu(); h3.halter.position.set(760, 1250 - 500 * f * f, 0);
      kameraFest(b, 520, 760, 1.25); fertig(ace);
    };
  },
  // I06: Hut am Grab (der Ort setzt ihn selbst über ace_zusatz.js), daneben derselbe Hut als Ding im Gras
  grab(b) {
    const ort = legeOrt(b, baueGrab, { teil: 'grab', ace: true }), A = ort.anker;
    const h = ding(b, erstelleAceHut, { massstab: 0.46 * ACE_SK, ebene: 64, punkt: 'boden' });
    console.log('pruef grab anker', JSON.stringify(A), ort.boden);
    return (t) => { ort.zeichne(t); h.zustand.kipp = -0.1; h.neu(); h.halter.position.set(A.vor_grab[0] + 260, ort.boden - 10, 0); kameraFest(b, A.grab[0] + 100, ort.boden + 420, 1.3); };
  },
  // Brief brennt in Aces LINKER Hand: drei Zustände nebeneinander, rechts das Kind mit Sabos Brief in der linken Hand
  brand(b) {
    boden(b);
    const ks = [0.5, 0.86, 1.0], figs = ks.map((k, i) => figur(b, erstelleAce, { x: 150 + i * 270, y: BO, massstab: MS, ebene: 62, name: 'ace' + i, hut: i !== 1 }));
    const brs = ks.map(() => ding(b, erstelleBrief, { massstab: MS, ebene: 61 }));
    const kind = figur(b, erstelleAceKind, { x: 940, y: BO, massstab: MS, ebene: 64, name: 'kind' }), b3 = ding(b, erstelleBrief, { massstab: MS, ebene: 63, variante: 'schlicht' });
    return (t) => {
      figs.forEach((a, i) => { ruhe(a, t, { seed: 7 + i, x: 150 + i * 270, y: BO, staerke: 0.5 }); handBei(a, 'L', 0.3, -0.52, 0.9); brs[i].zustand.brand = ks[i]; brs[i].neu(); halten(a, 'L', brs[i].halter, { winkel: aufrecht(a, 'L') }); });
      ruhe(kind, t, { seed: 9, x: 940, y: BO, staerke: 0.5 }); handBei(kind, 'L', 0.4, -0.5, 1.0); b3.zustand.brand = 0.3; b3.neu(); halten(kind, 'L', b3.halter, { winkel: aufrecht(kind, 'L', -0.1) });
      kameraFest(b, 540, 760, 1.25); figs.forEach(fertig); fertig(kind);
    };
  },
  // Hut an der Figur gegen Hut als Ding: links Ace mit Hut, rechts Ace ohne Hut, das Ding sitzt an punkt 'kopf' auf seinem Kopf; daneben das Ding frei
  hutkopf(b) {
    boden(b);
    const a1 = figur(b, erstelleAce, { x: 260, y: BO, massstab: MS, ebene: 62, name: 'a1' }), a2 = figur(b, erstelleAce, { x: 760, y: BO, massstab: MS, ebene: 62, name: 'a2', hut: false });
    const h = ding(b, erstelleAceHut, { massstab: MS * ACE_SK, ebene: 64, punkt: 'kopf' }), hf = ding(b, erstelleAceHut, { massstab: MS * ACE_SK, ebene: 64, punkt: 'mitte' });
    return (t) => {
      ruhe(a1, t, { seed: 7, x: 260, y: BO, staerke: 0 }); ruhe(a2, t, { seed: 7, x: 760, y: BO, staerke: 0 });
      kameraFest(b, 510, 1010, 1.9); fertig(a1); fertig(a2);
      const P = a1.punkte(); if (!ANSICHT._log) { ANSICHT._log = 1; console.log('pruef ace punkte', Object.keys(P).join(' ')); }
      h.zustand.riemen = 0; h.neu(); const k = punktWelt(a2, 'kopf'); h.halter.position.set(k[0], k[1] + (+(b.o.dy ?? 0)), 0);
      hf.zustand.riemen = 0; hf.neu(); hf.halter.position.set(510, 1240, 0);
    };
  },
  // Kuchen gespiegelt: Stück in der LINKEN Hand (seite +1), Teller in der RECHTEN. Ohne die Pose essen.
  kuchen2(b, t0) {
    boden(b);
    const teach = figur(b, erstelleBlackbeard, { x: 540, y: BO, massstab: MS * BB_FM, ebene: 62, name: 'teach', outfit: 'bord' });
    const st = ding(b, erstelleKuchen, { massstab: MS * 1.15, ebene: 63 }), te = ding(b, erstelleKuchen, { massstab: MS * 1.25, ebene: 63, variante: 'teller' });
    return (t) => {
      ruhe(teach, t, { seed: 4, x: 540, y: BO, staerke: 0.5 }); gefuehl(teach, 'froh');
      const Z = teach.zustand; handBei(teach, 'L', 0.25, -0.2, 2.2); handBei(teach, 'R', 0.3, -0.5, -1.4); Z.hand.L = 'faust'; Z.hand.R = 'offen';
      const k = K(b, t, t0); st.zustand.biss = Math.floor(k * 3.99); st.zustand.seite = 1; st.zustand.kruemel = 0.5; st.neu(); te.zustand.biss = 3; te.neu();
      halten(teach, 'L', st.halter, { faust: false, winkel: aufrecht(teach, 'L', 0.3), versatz: [0, 34] });
      halten(teach, 'R', te.halter, { faust: false, winkel: aufrecht(teach, 'R'), versatz: [0, 6] });
      kameraFest(b, 540, 880, 1.25); fertig(teach);
    };
  },
  // H02: Schnecke nah (Zoom 2,6), Hörer abgenommen
  schnecke_nah(b, t0) {
    boden(b, 0x2c3350);
    const tisch = sitzKiste(b, { x: 540, boden: BO, breite: 520, hoehe: 300, ebene: 55, farbe: 0x8a6a4a });
    const SM = MS * 0.9, sn = ding(b, erstelleSprechSchnecke, { massstab: SM, ebene: 61, punkt: 'boden' });
    return (t) => {
      sn.halter.position.set(520, tisch.sitzY + 16, 0);
      Object.assign(sn.zustand, { hoerer: b.o.k != null ? null : [330, 250], hoererW: 0.9, mund: 0.5 + 0.5 * Math.sin((t - t0) * 9), lid: 0.2 + 0.6 * weich(t, t0 + 1.2, t0 + 1.4), blick: [-0.6, -0.3], wippen: (t - t0) * 3 }); sn.neu();
      kameraFest(b, 560, tisch.sitzY + 90, 2.6);
    };
  },
  // Ace geht und trägt den Rucksack in der linken Hand (Arm schwingt mit), rechts hängt die Schlaufe am Punkt 'schulter' über der Hand
  rucksack_geh(b, t0) {
    boden(b);
    const a1 = figur(b, erstelleAce, { x: 200, y: BO, massstab: MS, ebene: 62, name: 'a1' });
    const r1 = ding(b, erstelleRucksack, { massstab: MS, ebene: 61 });
    const a2 = figur(b, erstelleAce, { x: 820, y: BO, massstab: MS, ebene: 62, name: 'a2' }), r2 = ding(b, erstelleRucksack, { massstab: MS, ebene: 61, punkt: 'schulter' });
    return (t) => {
      gehen(a1, t, { x0: 100, x1: 560, t0, t1: t0 + 3, seed: 2 }); halten(a1, 'L', r1.halter, { winkel: aufrecht(a1, 'L') });
      ruhe(a2, t, { seed: 5, x: 820, y: BO }); handBei(a2, 'L', 0.16, -0.3, 0.2); r2.zustand.fuell = 1; r2.neu(); halten(a2, 'L', r2.halter, { winkel: aufrecht(a2, 'L') });
      kameraFest(b, 540, 880, 1.1); fertig(a1); fertig(a2);
    };
  },
  // Garp geht mit dem Bündel im linken Arm (B01)
  garp_geh(b, t0) {
    boden(b);
    const garp = figur(b, erstelleGarp, { x: 300, y: BO, massstab: MS * 0.62, ebene: 62, name: 'garp' }), tuch = ding(b, erstelleTuchbuendel, { massstab: MS * 0.8, ebene: 63 });
    const bl = ding(b, erstelleBluete, { massstab: MS * 0.79, ebene: 64, punkt: 'boden' }), bl2 = ding(b, erstelleBluete, { massstab: MS * 0.79, ebene: 64, punkt: 'boden', blatt: false });
    return (t) => {
      gehen(garp, t, { x0: 250, x1: 700, t0, t1: t0 + 3, seed: 2 }); handBei(garp, 'L', -0.1, -0.56, 2.0); garp.zustand.hand.L = 'offen';
      tuch.zustand.faust = 1; tuch.zustand.wackel = (t - t0) * 5; tuch.neu(); halten(garp, 'L', tuch.halter, { faust: false, winkel: aufrecht(garp, 'L', 0.18), versatz: [0, -10] });
      bl.zustand.flach = 1; bl.zustand.welk = 0.5; bl.neu(); bl.halter.position.set(880, BO - 30, 0);
      bl2.zustand.flach = 0; bl2.zustand.dreh = 1.2; bl2.neu(); bl2.halter.position.set(1000, BO - 30, 0);
      kameraFest(b, 540, 880, 1.1); fertig(garp);
    };
  },
  // Frucht vor Thatchs Hand (Ebene über der Figur) gegen Frucht hinter der Hand
  frucht_vorn(b, t0) {
    boden(b);
    const t1 = figur(b, erstelleThatch, { x: 330, y: BO, massstab: MS * TH_FM, ebene: 62, name: 't1' }), t2 = figur(b, erstelleThatch, { x: 830, y: BO, massstab: MS * TH_FM, ebene: 62, name: 't2' });
    const f1 = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 61 }), f2 = ding(b, erstelleDunkleFrucht, { massstab: MS, ebene: 63 });
    return (t) => {
      for (const [th, f, x] of [[t1, f1, 330], [t2, f2, 830]]) { ruhe(th, t, { seed: 5, x, y: BO, staerke: 0.5 }); th.hebeFrucht(1); th.zustand.hand.R = 'halten'; f.neu(); halten(th, 'R', f.halter, { faust: false, versatz: [0, 50], winkel: aufrecht(th, 'R') }); }
      kameraFest(b, 440, 1000, 2.0); fertig(t1); fertig(t2);
    };
  },
  // Whitebeard: eingebaute Schale (Pose trinken, rechts im Bild das Ding in gleichem Maßstab frei daneben)
  wb_trinken(b, t0) {
    boden(b);
    const WM = MS * WB_FM, wb = figur(b, erstelleWhitebeard, { x: 430, y: BO, massstab: WM, ebene: 60, name: 'whitebeard' });
    const kiste = sitzKiste(b, { x: 430, boden: BO, breite: 520, hoehe: 560 * 2.5 * WM, ebene: 55 });
    const s1 = ding(b, erstelleTrinkschale, { massstab: WM, ebene: 63, punkt: 'mitte' }), s2 = ding(b, erstelleTrinkschale, { massstab: MS, ebene: 63, punkt: 'boden' });
    return (t) => {
      ruhe(wb, t, { seed: 3, x: 430, y: BO, staerke: 0.4 }); mitGewicht(wb, 1, () => wb.pose('trinken'));
      s1.neu(); s1.halter.position.set(700, 1000, 0); s2.neu(); s2.halter.position.set(880, BO, 0);
      kameraFest(b, 560, 900, 1.2); fertig(wb);
    };
  },
  // Grenzwerte: nichts darf zerbrechen
  grenz(b) {
    b.hintergrund = new THREE.Color(0xe6e9e2);
    gruppe(b, 5).add(flaeche(b.stil, R(-200, -200, 1300, 2200), 0xe6e9e2, { ordnung: 0 }));
    const L = [
      [erstelleBrief, 150, 1760, 0.8, { brand: 0.84 }, {}], [erstelleBrief, 420, 1760, 0.8, { brand: 0.86 }, {}], [erstelleBrief, 690, 1760, 0.8, { offen: 0.5 }, {}], [erstelleBrief, 950, 1760, 0.8, { offen: 0.75, brand: 0.4 }, {}],
      [erstelleRucksack, 150, 1380, 0.45, { offen: 0.5, fuell: 0 }, {}], [erstelleRucksack, 420, 1380, 0.45, { offen: 0.49, fuell: 1 }, {}], [erstelleRucksack, 690, 1380, 0.45, { offen: 1, fuell: 0 }, {}],
      [erstelleKuchen, 950, 1420, 0.6, { biss: 3 }, { variante: 'teller' }], [erstelleKuchen, 950, 1280, 0.8, { biss: 1.5, rot: 0.6 }, {}],
      [erstelleSuppenschale, 150, 1020, 0.9, { fuell: 0, dampf: 1 }, { loeffel: true }], [erstelleSuppenschale, 420, 1020, 0.9, { fuell: 1, neigen: -0.5 }, {}], [erstelleTrinkschale, 720, 1020, 0.45, { fuell: 0, neigen: 0.6 }, {}], [erstelleTrinkschale, 960, 1020, 0.35, { fuell: 1 }, {}],
      [erstelleDecke, 150, 800, 0.4, { zu: 0, laenge: 400 }, {}], [erstelleDecke, 420, 800, 0.4, { zu: 1, wind: 1.5, nass: 0.5, zeit: 2.7 }, {}], [erstelleDecke, 690, 800, 0.4, { schulter: 90, zu: 1 }, {}],
      [erstelleNetz, 930, 560, 0.3, { last: 0.5, schwing: -0.5, tauL: 0, tropfen: 0.5, zeit: 9.3 }, {}],
      [erstelleAceHut, 180, 330, 0.55, { kipp: 3.14, riemen: 1 }, {}], [erstelleAceHut, 520, 330, 0.55, { kipp: -1.2, staub: 0.5, riemen: 1 }, {}],
      [erstelleBluete, 150, 110, 0.8, { welk: 0.5, dreh: 3 }, {}], [erstelleTuchbuendel, 420, 110, 0.5, { faust: 0.3, rot: -0.6 }, {}], [erstelleSprechSchnecke, 700, 110, 0.5, { lid: 1, mund: 0.05, hoerer: [-200, 200], hoererW: -2 }, {}],
      [erstelleDunkleFrucht, 950, 110, 0.7, { roll: 3.14, schein: 0.3, scheinT: 55 }, {}],
    ];
    for (const [e, x, y, ms, z, o] of L) { const d = ding(b, e, { massstab: ms, ebene: 60, punkt: 'mitte', ...o }); Object.assign(d.zustand, z); d.neu(); d.halter.position.set(x, y, 0); }
    return () => kameraFest(b, 540, 960, 1);
  },
  // Stilvergleich: oben vorhandene Dinge (dinge_plus.js), unten neue Dinge, gleicher Maßstab
  stilvgl(b) {
    b.hintergrund = new THREE.Color(0xe6e9e2);
    gruppe(b, 5).add(flaeche(b.stil, R(-200, -200, 1300, 2200), 0xe6e9e2, { ordnung: 0 }));
    const L = [
      [erstelleStrohhut, 220, 1650, 0.8, {}, {}], [erstelleTeufelsfrucht, 560, 1650, 1.2, {}, {}], [erstelleFeuerfrucht, 880, 1650, 1.2, {}, {}],
      [erstelleBierkrug, 200, 1250, 1.0, {}, {}], [erstelleVivreCard, 540, 1250, 1.2, { brand: 0.5 }, {}], [erstelleSchatzkiste, 880, 1250, 0.5, {}, {}],
      [erstelleAceHut, 220, 760, 0.8, {}, {}], [erstelleDunkleFrucht, 560, 800, 1.2, {}, {}], [erstelleSuppenschale, 880, 800, 1.2, {}, {}],
      [erstelleKuchen, 200, 350, 1.2, {}, {}], [erstelleBrief, 540, 350, 1.0, { brand: 0.5 }, {}], [erstelleRucksack, 880, 350, 0.5, {}, {}],
    ];
    for (const [e, x, y, ms, z, o] of L) { const d = ding(b, e, { massstab: ms, ebene: 60, punkt: 'mitte', ...o }); Object.assign(d.zustand, z); d.neu(); d.halter.position.set(x, y, 0); }
    return () => kameraFest(b, 540, 960, 1);
  },
  // Zeitung von Ruffy (vorhanden) neben der neuen Zeitung von Ace, gleicher Maßstab
  zeitung_vgl(b) {
    b.hintergrund = new THREE.Color(0x7a5636);
    gruppe(b, 10).add(flaeche(b.stil, R(-300, -300, 1400, 2300), 0x7a5636, { ordnung: 0 }));
    const z1 = ding(b, erstelleZeitung, { massstab: 0.95, ebene: 60, punkt: 'mitte' }), z2 = ding(b, erstelleAceZeitung, { massstab: 0.95, ebene: 60, punkt: 'mitte' });
    const z3 = ding(b, erstelleAceZeitung, { massstab: MS, ebene: 60, punkt: 'mitte', variante: 'steckbrief' }), z4 = ding(b, erstelleAceZeitung, { massstab: MS * 0.86, ebene: 60, punkt: 'mitte' });
    console.log('pruef zeitung punkte', JSON.stringify(z1.d.punkte()), JSON.stringify(z3.d.punkte()));
    return () => { z1.neu(); z1.halter.position.set(280, 1300, 0); z2.neu(); z2.halter.position.set(800, 1300, 0); z3.neu(); z3.halter.position.set(300, 500, 0); z4.neu(); z4.halter.position.set(760, 500, 0); kameraFest(b, 540, 960, 1); };
  },
};

export const szenen = [
  { id: 'pruef_dinge', von: 1, bis: 3, ut: 'aus',
    baue(b) {
      const a = b.o.a ?? 'deck_netz', bau = ANSICHT[a], t0 = satz(1).start;
      if (!bau) throw new Error('Ansicht fehlt: ' + a);
      const zeichne = bau(b, t0);
      return { zeichne(t) { zeichne(t); } };
    } },
];
