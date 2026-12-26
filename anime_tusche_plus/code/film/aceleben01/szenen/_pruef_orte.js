// _pruef_orte.js – Prüfstand der Code-Prüfung (Paket code_pruefung): Orte, Figuren, Fäden und Dinge, die der Bauplan als „da“ nennt.
// Aufruf: o=test:pruef_orte;ohneut:1;q:PREVIEW;fall:<name>   (dazu je nach Fall: zwei:1 = zweiter Ort/zweite Ansicht, sil:0 = ohne Schattenriss)
// Nachbesserung 25.12., 21 Uhr: zelle (knie:1, ringe:1, arme:1, gef:0, staub:1), rundbild (erinnerungsBild), meerboot (ay), liegenboden (dy).
// Eine einzige Szene über alle Sätze. Bild n = Sekunde n/30. Alles hängt nur an t.
import * as THREE from 'three';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleZoro } from '/flach2d/figur_zoro_plus.js';
import { erstelleNami } from '/flach2d/figur_nami_plus.js';
import { erstelleLysop } from '/flach2d/figur_lysop_plus.js';
import { erstelleSanji } from '/flach2d/figur_sanji_plus.js';
import { erstelleChopper } from '/flach2d/figur_chopper_plus.js';
import { erstelleMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleBandit } from '/flach2d/figur_bandit_plus.js';
import { erstelleTeufelsfrucht, erstelleFeuerfrucht, erstelleVivreCard, erstelleSake, erstelleBierkrug, erstelleHandschellen, erstelleEisenrohr, erstelleMesser, erstelleSchatzkiste } from '/flach2d/dinge_plus.js';
import { erstelleFass, erstelleRuderboot, erstelleSaboBoot } from '/flach2d/schiffe_plus.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { baue as baueGefaengnis } from '../orte/gefaengnis.js';
import { baue as baueGrab } from '../orte/treppe_grab.js';
import { baue as baueWueste } from '../orte/wueste.js';
import { baue as baueSchuppen } from '../orte/muellberg_schuppen.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { baue as baueDressrosa } from '../orte/dressrosa.js';
import { baue as baueHafen } from '../orte/fuschia_hafen.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { ruhe, gefuehl, fertig, mitGewicht, liegen, aufstehen, knien, halten, kopfPunkt, sitzen, sitzHoehe } from '../motor/bewegung_plus.js';
import { wort, satz } from '../motor/zeit.js';
import { legeOrt, gruppe, figur, kamera, vignette, sitzKiste } from './hilf_plus.js';
import { klippe, handAufsicht, zeitungsBild, ding } from './hilf_faeden.js';
import { knieSitz } from './hilf_ace.js';
import { erinnerungsBild } from './hilf_ace_faeden.js';

/** Ort ein- oder ausschalten (im Vorbild: hilf_AB.js zeigeOrt). */
const zeigeOrt = (ort, an) => { for (const s of ort.schichten) if (s.gruppe) s.gruppe.visible = !!an; };
/** Figur als Schattenriss: alle Farben k-weit zu einem dunklen Ton (im Vorbild: hilf_IJ.js schattenFigur). Je Bild NACH fertig(fig). */
function schattenriss(fig, k = 1, ton = 0x1a1016) {
  const mat = fig.zeichner?.mat; if (!mat) return false;
  const tc = new THREE.Color(ton);
  for (const [, m] of mat) { const u = m.uniforms?.farbe; if (!u) continue; if (!m.userData.c0) m.userData.c0 = u.value.clone(); u.value.copy(m.userData.c0).lerp(tc, k); }
  return true;
}
const grund = (b, farbe = 0xcfe3ee, boden = 0xe9dfc8, by = 400) => { const g = gruppe(b, 5); g.add(flaeche(b.stil, [[-1500, -900], [2600, -900], [2600, 2900], [-1500, 2900]], farbe)); g.add(flaeche(b.stil, [[-1500, -900], [2600, -900], [2600, by], [-1500, by]], boden, { ordnung: 1 })); };
const schild = (b, text, y = 1820, gr = 40) => { const hud = new THREE.Group(); b.hudEbene(hud, 97); const m = schriftMesh(text, { groesse: gr, maxBreite: 1040 }); m.position.set(540, y, 0); hud.add(m); };
const steh = (f, t, x, y, seed = 1) => { ruhe(f, t, { seed, x, y }); };
const N = (v, d) => (v === undefined ? d : Number(v));
/** Kreis als Punktliste. */
const kreisPunkte = (r, n = 20) => Array.from({ length: n }, (_, k) => [Math.cos(Math.PI * 2 * k / n) * r, Math.sin(Math.PI * 2 * k / n) * r]);
/**
 * Zwei Wandringe für Aces Ketten (erstelleAce mit ketten: true). Die Ketten der Figur enden fest bei [±520, 800] im Maß der Figur
 * (flach2d/figur_ace_plus.js, fesseln). In der Welt ist das [x ± 520 · massstab, y + 800 · massstab]. Dort sitzt je ein Ring an einer Platte.
 * x, y, massstab = die Werte der Figur. ebene: hinter der Figur, vor der Wand. Einmal beim Bau rufen.
 */
function wandRinge(b, x, y, massstab, { ebene = 44, eisen = 0x4a4a54, hell = 0x8d929c } = {}) {
  const g = gruppe(b, ebene), m = massstab;
  for (const s of [1, -1]) {
    const px = x + s * 520 * m, py = y + 800 * m;
    const platte = form(b.stil, [[-34 * m, -34 * m], [34 * m, -34 * m], [34 * m, 34 * m], [-34 * m, 34 * m]], eisen, { kontur: 0.7, ordnung: 0 }); platte.position.set(px, py + 22 * m, 0); g.add(platte);
    const ring = form(b.stil, kreisPunkte(34 * m), hell, { kontur: 0.6, ordnung: 1 }); ring.position.set(px, py - 6 * m, 0); g.add(ring);
    const loch = form(b.stil, kreisPunkte(18 * m), eisen, { kontur: 0.5, ordnung: 2 }); loch.position.set(px, py - 6 * m, 0); g.add(loch);
  }
  return g;
}

const FAELLE = {
  // ---- Faden klippe(b) aus hilf_faeden.js (für C05)
  klippefaden(b) { const kl = klippe(b); schild(b, 'klippe(b) aus hilf_faeden.js'); return (t) => kl.zeichne(t, { blick: 0, weint: 1, faust: 1 }); },
  // ---- Ort corvo_berg 'klippe' mit eigenen Figuren als Schattenriss (A02, B02)
  klippeort(b) {
    const ort = legeOrt(b, baueCorvo, { teil: 'klippe' }), BO = ort.boden, [RX, RY] = ort.anker.rand ?? [540, BO];
    const ace = figur(b, erstelleAceKind, { x: RX - 110, y: RY, massstab: 0.42, ebene: 62, name: 'acekind', rohr: false });
    const garp = b.o.zwei ? figur(b, erstelleGarp, { x: RX + 190, y: RY, massstab: 0.36, ebene: 61, name: 'garp' }) : null;
    const sil = b.o.sil !== '0';
    schild(b, 'corvo_berg teil klippe' + (sil ? ' + Schattenriss' : '') + ' boden ' + BO + ' rand ' + RX + ',' + RY);
    return (t) => { ort.zeichne(t); steh(ace, t, RX - 110, RY, 2); if (garp) steh(garp, t, RX + 190, RY, 3); fertig(ace); if (garp) fertig(garp);
      if (sil) { const ok = schattenriss(ace, 1); if (garp) schattenriss(garp, 1); if (!ok && !b.__w) { b.__w = 1; console.warn('pruef: fig.zeichner.mat fehlt – Schattenriss geht so nicht'); } }
      kamera(b, t, [{ t: -1, x: 540, y: RY + 520, zoom: 1.0 }], { treib: 0 }); };
  },
  // ---- Zelle Impel Down (H01): Ace in Ketten, Jinbe, Garp.
  //      knie:1 = knieSitz aus hilf_ace.js (sonst die alte Pose knien_ketten allein, die als Stehen gelesen wird) · arme:1 = dazu die Arme aus knien_ketten
  //      ringe:1 = Wandringe an den Kettenenden · gef:0 = ohne gemalten Gefangenen · staub:1 = Staub im Licht · ax, jx, gx, kx, ky, zoom
  zelle(b) {
    const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau', ...(b.o.gef === '0' ? { gefangener: false } : {}), ...(b.o.staub ? { staub: true } : {}) }), BO = ort.boden, MS = 0.36;
    const AX = N(b.o.ax, 560), JX = N(b.o.jx, 250), GX = N(b.o.gx, 880), AY = BO - 10;
    if (b.o.ringe) wandRinge(b, AX, AY, MS);
    const ace = figur(b, erstelleAce, { x: AX, y: AY, massstab: MS, ebene: 64, name: 'ace', ketten: true, hut: false });
    const jinbe = figur(b, erstelleJinbe, { x: JX, y: BO - 4, massstab: MS, ebene: 62, name: 'jinbe' });
    const garp = figur(b, erstelleGarp, { x: GX, y: BO - 16, massstab: MS, ebene: 63, name: 'garp' });
    schild(b, 'gefaengnis zelle blau · Massstab ' + MS + (b.o.knie ? ' · knieSitz hoch 0.8' : ' · nur Pose knien_ketten') + (b.o.arme ? ' + Arme knien_ketten' : '') + (b.o.ringe ? ' · Wandringe' : '') + (b.o.gef === '0' ? ' · gefangener: false' : '') + (b.o.staub ? ' · staub' : ''), 1840, 26);
    return (t) => { ort.zeichne(t);
      ruhe(ace, t, { seed: 5, x: AX, y: AY, staerke: 0.4 });
      if (!b.o.knie || b.o.arme) mitGewicht(ace, 1, () => ace.pose('knien_ketten'), { fuesse: false });
      if (b.o.knie) knieSitz(ace, 1, { hoch: 0.8 });
      gefuehl(ace, 'ernst');
      steh(jinbe, t, JX, BO - 4, 2); steh(garp, t, GX, BO - 16, 3);
      fertig(jinbe); fertig(garp); fertig(ace);
      kamera(b, t, [{ t: -1, x: N(b.o.kx, 700), y: N(b.o.ky, BO + 620), zoom: N(b.o.zoom, 0.8) }], { treib: 0 }); };
  },
  // ---- Grab (I06): Bodenhöhe
  grab(b) {
    const ort = legeOrt(b, baueGrab, { teil: 'grab' }), BO = ort.boden, [VX, VY] = ort.anker.vor_grab ?? [600, BO];
    const sabo = figur(b, erstelleSabo, { x: VX + 260, y: VY, massstab: 0.42, ebene: 64, name: 'sabo' });
    schild(b, 'treppe_grab teil grab · ort.boden = ' + BO + ' · Anker ' + JSON.stringify(ort.anker), 1840, 24);
    return (t) => { ort.zeichne(t); steh(sabo, t, VX + 260, VY, 2); gefuehl(sabo, 'traurig'); fertig(sabo); kamera(b, t, [{ t: -1, x: 600, y: BO + 520, zoom: 0.95 }], { treib: 0 }); };
  },
  // ---- Wüste (G02): Ace, Ruffy 17, Crew hinten (East-Blue-Fassungen)
  wueste(b) {
    const ort = legeOrt(b, baueWueste, {}), BO = ort.boden ?? 380;
    const crew = [[erstelleSanji, -150], [erstelleZoro, -20], [erstelleNami, 110], [erstelleLysop, 230], [erstelleChopper, 60]].map(([e, x], i) => figur(b, e, { x, y: BO + (i === 4 ? -30 : 26), massstab: i === 4 ? 0.34 : 0.34, ebene: i === 4 ? 58 : 54 + (i % 2), name: 'crew' + i }));
    const ruffy = figur(b, erstelleRuffy17x, { x: 470, y: BO, massstab: 0.46, ebene: 62, name: 'ruffy' });
    const ace = figur(b, erstelleAce, { x: 860, y: BO, massstab: 0.46, ebene: 64, name: 'ace', hut: true });
    const card = ding(b, erstelleVivreCard, { massstab: 0.3, ebene: 65 });
    schild(b, 'wueste (ohne teil) · boden ' + BO + ' · breite ' + ort.breite + ' · Anker ' + Object.keys(ort.anker ?? {}).join(' '), 1840, 24);
    return (t) => { ort.zeichne(t); crew.forEach((c, i) => { steh(c, t, c.wurzel.position.x, c.wurzel.position.y, 10 + i); fertig(c); });
      steh(ruffy, t, 470, BO, 2); steh(ace, t, 860, BO, 3); mitGewicht(ace, 1, () => ace.pose('zettel_geben')); ace.zustand.hutAn = 1; halten(ace, 'R', card.halter);
      fertig(ruffy); fertig(ace); kamera(b, t, [{ t: -1, x: 500, y: BO + 470, zoom: 0.9 }], { treib: 0 }); };
  },
  // ---- Hand-Aufsicht (G02, I03)
  hand(b) { const ha = handAufsicht(b, { boden: 'sand' }); schild(b, 'handAufsicht(b, { boden: sand }) · Zustand ' + (b.o.zu ?? 'heil')); const z = b.o.zu === undefined ? 'heil' : isNaN(Number(b.o.zu)) ? b.o.zu : Number(b.o.zu); return (t) => ha.zeichne(t, z); },
  // ---- Schuppen: Schattenwand (B05)
  schuppen(b) { const ort = legeOrt(b, baueSchuppen, { teil: b.o.zwei ? 'innen' : 'schatten' }); schild(b, 'muellberg_schuppen teil ' + (b.o.zwei ? 'innen' : 'schatten') + ' · boden ' + ort.boden, 1840, 30);
    const [sx, sy] = ort.anker.schattenwand ?? [540, 980]; return (t) => { ort.zeichne(t); kamera(b, t, [{ t: -1, x: sx, y: sy, zoom: 1 }], { treib: 0 }); }; },
  // ---- Meer mit Boot (C06): opt.boot des Orts und Ace darin
  meerboot(b) {
    const ort = legeOrt(b, baueMeer, { zeit: 'tag', boot: true }), bx = ort.anker.boot_sitz?.[0] ?? 540;
    const AY = N(b.o.ay, 372), ace = figur(b, erstelleAce, { x: bx, y: AY, massstab: 0.3, ebene: 62, name: 'ace', hut: false, schatten: false });
    schild(b, 'meer zeit tag boot:true · Ace y = ' + AY + ' + bootY · boden ' + ort.boden + ' · breite ' + ort.breite, 1840, 28);
    return (t) => { ort.zeichne(t); const y = AY + (ort.bootY ? ort.bootY(t) : 0); ruhe(ace, t, { seed: 2, x: bx, y }); ace.zustand.hutAn = 0; gefuehl(ace, 'lachen'); if (ort.bootRot) ace.wurzel.rotation.z = ort.bootRot(t); fertig(ace);
      kamera(b, t, [{ t: -1, x: N(b.o.kx, 540), y: N(b.o.ky, 760), zoom: N(b.o.zoom, 1.1) }], { treib: 0 }); };
  },
  // ---- Ace: liegen, aufsetzen, stehen ohne Hut (D04, E01, I04)
  aceliegen(b) {
    grund(b); const BO = 400, MS = 0.36;
    const a = figur(b, erstelleAce, { x: 150, y: BO + 500, massstab: MS, ebene: 60, name: 'liegt', hut: true });
    const m = figur(b, erstelleAce, { x: 420, y: BO, massstab: MS, ebene: 61, name: 'kniet', hut: true });
    const c = figur(b, erstelleAce, { x: 800, y: BO, massstab: MS, ebene: 62, name: 'steht', hut: true });
    schild(b, 'Ace: liegen(k=1) oben · aufstehen bei u=0.5 · stehen mit hutAn=0', 1840, 30);
    return (t) => { ruhe(a, t, { seed: 1, x: 150, y: BO + 500 }); a.zustand.hutAn = 0; liegen(a, 1, { richtung: 1 }); gefuehl(a, 'ernst'); a.lider?.(0);
      ruhe(m, t, { seed: 2, x: 420, y: BO }); m.zustand.hutAn = 0; aufstehen(m, 0.75, 0, { richtung: 1, dauer: 1.5 });
      ruhe(c, t, { seed: 3, x: 800, y: BO }); c.zustand.hutAn = 0;
      fertig(a); fertig(m); fertig(c); kamera(b, t, [{ t: -1, x: 540, y: BO + 520, zoom: 0.95 }], { treib: 0 }); };
  },
  // ---- Ruffy mit 17: Hut und Verband
  ruffy17(b) {
    grund(b, 0xd8e6c8); const BO = 400, MS = 0.4;
    const r1 = figur(b, erstelleRuffy17x, { x: 200, y: BO, massstab: MS, ebene: 60, name: 'r1' });
    const r2 = figur(b, erstelleRuffy17x, { x: 540, y: BO, massstab: MS, ebene: 61, name: 'r2' });
    const r3 = figur(b, erstelleRuffy17x, { x: 880, y: BO, massstab: MS, ebene: 62, name: 'r3', verband: true });
    schild(b, 'erstelleRuffy17x: Standard · zustand.hut=false · verband:true + hut=false', 1840, 28);
    return (t) => { steh(r1, t, 200, BO, 1); steh(r2, t, 540, BO, 2); r2.zustand.hut = false; steh(r3, t, 880, BO, 3); r3.zustand.hut = false; gefuehl(r3, 'traurig'); fertig(r1); fertig(r2); fertig(r3);
      kamera(b, t, [{ t: -1, x: 540, y: BO + 420, zoom: 1.0 }], { treib: 0 }); };
  },
  // ---- Kinder: Ace mit Rohr über der Schulter, Ace schenkt ein, Sabo, Ruffy am Berg (B01–C05)
  kinder(b) {
    grund(b, 0xcfe6d8); const BO = 400, MS = 0.44;
    const a1 = figur(b, erstelleAceKind, { x: 150, y: BO, massstab: MS, ebene: 60, name: 'a1', rohr: true });
    const a2 = figur(b, erstelleAceKind, { x: 420, y: BO, massstab: MS, ebene: 61, name: 'a2' });
    const sa = figur(b, erstelleSaboKind, { x: 690, y: BO, massstab: MS, ebene: 62, name: 'sabo', rohr: true, hut: true });
    const ru = figur(b, erstelleRuffyKindBerg, { x: 940, y: BO, massstab: MS, ebene: 63, name: 'ruffy' });
    schild(b, 'AceKind rohr_schulter · AceKind einschenken · SaboKind rohr · RuffyKindBerg', 1840, 28);
    return (t) => { steh(a1, t, 150, BO, 1); mitGewicht(a1, 1, () => a1.pose('rohr_schulter')); steh(a2, t, 420, BO, 2); mitGewicht(a2, 1, () => a2.pose('einschenken'));
      steh(sa, t, 690, BO, 3); steh(ru, t, 940, BO, 4); [a1, a2, sa, ru].forEach(fertig); kamera(b, t, [{ t: -1, x: 540, y: BO + 380, zoom: 1.0 }], { treib: 0 }); };
  },
  // ---- sitzen() mit grossem Skelett (Jinbe 3,01 m, Garp 2,87 m) und mit Ace
  sitzen(b) {
    grund(b, 0xd6dce8); const BO = 400, MS = 0.3;
    const L = [[erstelleJinbe, 200, 'jinbe'], [erstelleGarp, 560, 'garp'], [erstelleAce, 900, 'ace']].map(([e, x, n]) => { const f0 = figur(b, e, { x, y: BO - 20, massstab: MS, ebene: 62, name: n }), k = sitzKiste(b, { x, boden: BO, breite: n === 'ace' ? 220 : 320, hoehe: sitzHoehe(f0), ebene: 55 }); return { f: f0, k, x }; });
    schild(b, 'sitzen(fig, sitzY) auf sitzKiste: Jinbe · Garp · Ace (Massstab ' + MS + ')', 1840, 30);
    return (t) => { for (const { f, k, x } of L) { ruhe(f, t, { seed: 3, x, y: k.fussY }); sitzen(f, k.sitzY); fertig(f); } kamera(b, t, [{ t: -1, x: 540, y: BO + 380, zoom: 1.0 }], { treib: 0 }); };
  },
  // ---- Zwei Orte in einer Szene, harter Wechsel (Punkt 1) + Erinnerung als Blitzbild mit Vignette (Punkt 5)
  erinnerung(b) {
    const haupt = legeOrt(b, baueMarine, { teil: 'geruest' }), mem = legeOrt(b, baueCorvo, { teil: 'huette' });
    const P = haupt.anker.geruest_oben ?? [540, 780];
    const ace = figur(b, erstelleAce, { x: P[0], y: P[1], massstab: 0.34, ebene: 62, name: 'ace', ketten: true, hut: false });
    const kind = figur(b, erstelleAceKind, { x: 900, y: mem.boden, massstab: 0.5, ebene: 63, name: 'kind' });
    const vig = vignette(b, { innen: 260, aussen: 900 }), zwei = !!b.o.zwei;
    schild(b, zwei ? 'zweiter Ort (corvo huette) + vignette(k=1)' : 'erster Ort (marineford geruest)', 1840, 30);
    return (t) => { zeigeOrt(haupt, !zwei); zeigeOrt(mem, zwei); ace.wurzel.visible = !zwei; if (ace.schatten) ace.schatten.visible = !zwei; kind.wurzel.visible = zwei; if (kind.schatten) kind.schatten.visible = zwei;
      if (!zwei) { haupt.zeichne(t); ruhe(ace, t, { seed: 5, x: P[0], y: P[1], staerke: 0.4 }); mitGewicht(ace, 1, () => ace.pose('knien_ketten'), { fuesse: false }); fertig(ace); kamera(b, t, [{ t: -1, x: P[0], y: P[1] + 420, zoom: 1.0 }], { treib: 0 }); vig.zeichne(0); }
      else { mem.zeichne(t); steh(kind, t, 900, mem.boden, 2); fertig(kind); kamera(b, t, [{ t: -1, x: 900, y: mem.boden + 430, zoom: 1.0 }], { treib: 0 }); const kp = kopfPunkt(kind); vig.zeichne(1, { mitte: b.zuBild(kp[0], kp[1] - 120) }); } };
  },
  // ---- Tag und Nacht in einer Szene: zweimal derselbe Ort mit anderer zeit (Punkt 1)
  tagnacht(b) {
    const tag = legeOrt(b, baueMeer, { zeit: 'abend' }), nacht = legeOrt(b, baueMeer, { zeit: 'nacht' }), zwei = !!b.o.zwei;
    schild(b, 'zwei legeOrt(meer): ' + (zwei ? 'nacht' : 'abend') + ' sichtbar', 1840, 30);
    return (t) => { zeigeOrt(tag, !zwei); zeigeOrt(nacht, zwei); (zwei ? nacht : tag).zeichne(t); kamera(b, t, [{ t: -1, x: 540, y: 960, zoom: 1 }], { treib: 0 }); };
  },
  // ---- Steckbrief: was zeitungsBild zeigt (D01)
  steckbrief(b) { const zb = zeitungsBild(b); schild(b, 'zeitungsBild(b) aus hilf_faeden.js', 1860, 30); return (t) => zb.zeichne(t, { nah: b.o.zwei ? 1 : 0 }); },
  // ---- Dinge: Teufelsfrucht (Farbe), Feuerfrucht, Vivre Card, Sake, Bierkrug, Handschellen, Eisenrohr, Messer, Kiste, Fass
  dinge(b) {
    grund(b, 0xe8e2d2, 0xd8cfb8, 250);
    const L = [[erstelleTeufelsfrucht, 'Teufelsfrucht', 0.5, {}], [erstelleFeuerfrucht, 'Feuerfrucht', 0.5, {}], [erstelleVivreCard, 'VivreCard', 0.5, {}], [erstelleSake, 'Sake', 0.3, {}], [erstelleBierkrug, 'Bierkrug', 0.5, {}],
      [erstelleHandschellen, 'Handschellen', 0.4, {}], [erstelleEisenrohr, 'Eisenrohr', 0.3, {}], [erstelleMesser, 'Messer', 0.4, {}], [erstelleSchatzkiste, 'Schatzkiste', 0.3, {}], [erstelleFass, 'Fass', 0.3, {}], [erstelleSaboBoot, 'SaboBoot', 0.22, {}], [erstelleRuderboot, 'Ruderboot', 0.22, {}]];
    const hud = new THREE.Group(); b.hudEbene(hud, 97);
    L.forEach(([e, name, ms, o], i) => { const x = 180 + (i % 3) * 360, y = 1500 - Math.floor(i / 3) * 420; let d = null;
      try { d = ding(b, e, { massstab: ms, ebene: 60, punkt: 'mitte', ...o }); d.halter.position.set(x, y, 0); } catch (err) { console.warn('pruef dinge: ' + name + ' → ' + err.message); }
      const m = schriftMesh(name + (d ? ' [' + Object.keys(d.zustand ?? {}).join(',') + ']' : ' FEHLER'), { groesse: 22, maxBreite: 340 }); m.position.set(x, y - 190, 0); hud.add(m); });
    return (t) => { b.schaue(540, 960, 1, 0); void t; };
  },
  // ---- Hafenstrand (C06 „W Ufer“), Arena (I05), Marineford-Teile
  ort(b) {
    const M = { hafen: baueHafen, arena: baueDressrosa, marine: baueMarine, corvo: baueCorvo, meer: baueMeer, zelle: baueGefaengnis, wueste: baueWueste }[b.o.ort ?? 'hafen'];
    const opt = {}; for (const k of ['teil', 'zeit', 'stock']) if (b.o[k] !== undefined) opt[k] = b.o[k];
    const ort = legeOrt(b, M, opt), a = ort.anker?.[b.o.anker ?? 'mitte'] ?? [540, ort.boden];
    schild(b, (b.o.ort ?? 'hafen') + ' ' + JSON.stringify(opt) + ' boden ' + ort.boden + ' breite ' + ort.breite + ' · ' + Object.keys(ort.anker ?? {}).join(' '), 1840, 22);
    const f = b.o.fig === 'keine' ? null : figur(b, b.o.fig === 'kind' ? erstelleAceKind : b.o.fig === 'marine' ? erstelleMarine : b.o.fig === 'bandit' ? erstelleBandit : erstelleAce, { x: a[0], y: a[1], massstab: Number(b.o.ms ?? 0.45), ebene: 64, name: 'f', ...(b.o.nr !== undefined ? { nr: Number(b.o.nr) } : {}) });
    return (t) => { ort.zeichne(t); if (f) { steh(f, t, a[0], a[1], 2); if (b.o.pose) mitGewicht(f, 1, () => f.pose(b.o.pose)); if (b.o.ohnewaffe) f.zustand.waffe = null; fertig(f); }
      kamera(b, t, [{ t: -1, x: Number(b.o.kx ?? a[0]), y: Number(b.o.ky ?? a[1] + 440), zoom: Number(b.o.zoom ?? 1) }], { treib: 0 }); };
  },
  // ---- Liegen auf echtem Boden (I04, D04): marineford ruinen. dy = wie viel tiefer als ort.boden der Fußpunkt liegt (0 = auf der Bodenlinie).
  liegenboden(b) {
    const ort = legeOrt(b, baueMarine, { teil: 'ruinen' }), BO = ort.boden, dy = N(b.o.dy, 0), ri = N(b.o.ri, 1), MS = 0.38, AX = N(b.o.ax, 420);
    const ace = figur(b, erstelleAce, { x: AX, y: BO + dy, massstab: MS, ebene: 62, name: 'ace', hut: false, ...(b.o.ohneschatten ? { schatten: false } : {}) });
    schild(b, 'marineford ruinen · boden ' + BO + ' · liegen(ace, 1, { richtung: ' + ri + ' }) · Fußpunkt y = boden ' + (dy < 0 ? '− ' + -dy : '+ ' + dy), 1840, 26);
    return (t) => { ort.zeichne(t); ruhe(ace, t, { seed: 1, x: AX, y: BO + dy }); liegen(ace, 1, { richtung: ri }); gefuehl(ace, 'ernst'); fertig(ace);
      kamera(b, t, [{ t: -1, x: N(b.o.kx, 620), y: N(b.o.ky, BO + 330), zoom: N(b.o.zoom, 1.15) }], { treib: 0 }); };
  },
  // ---- Rundes Erinnerungsbild (H02, I06) mit erinnerungsBild aus hilf_ace_faeden.js: Hauptbild Marineford Gerüst, im Kreis Corvo Hütte mit Ace als Kind. k = Aufgehen 0…1.
  rundbild(b) {
    const haupt = legeOrt(b, baueMarine, { teil: 'geruest' }), P = haupt.anker.geruest_oben ?? [540, 780], K = N(b.o.k, 1);
    const ace = figur(b, erstelleAce, { x: P[0], y: P[1], massstab: 0.34, ebene: 62, name: 'ace', ketten: true, hut: false });
    const eb = erinnerungsBild(b, { radius: N(b.o.r, 300) });
    const mem = legeOrt(eb.sicht, baueCorvo, { teil: 'huette' });
    const kind = figur(eb.sicht, erstelleAceKind, { x: 900, y: mem.boden, massstab: 0.5, ebene: 63, name: 'kind' });
    schild(b, 'erinnerungsBild(b, { radius: ' + N(b.o.r, 300) + ' }) · k = ' + K + ' · Hauptbild marineford geruest · im Kreis corvo huette', 1860, 24);
    return (t) => { haupt.zeichne(t); ruhe(ace, t, { seed: 5, x: P[0], y: P[1], staerke: 0.4 }); knieSitz(ace, 1, { hoch: 0.8 }); gefuehl(ace, 'traurig'); fertig(ace);
      kamera(b, t, [{ t: -1, x: P[0], y: P[1] + 420, zoom: 1.0 }], { treib: 0 });
      mem.zeichne(t); steh(kind, t, 900, mem.boden, 2); fertig(kind); eb.sicht.schaue(900, mem.boden + 330, 1.15);
      const kp = kopfPunkt(ace); eb.zeichne(t, { mitte: [540, 1420], k: K, zuWelt: kp }); };
  },
  // ---- wort(): dieselben drei Proben wie im Node-Skript, im Browser ausgegeben
  wort(b) {
    grund(b); const z = [['48 Feuerfaust', wort(48, 'Feuerfaust')], ['60 auf', wort(60, 'auf')], ['60 auf k=2', wort(60, 'auf', 2)], ['118 Seite', wort(118, 'Seite')], ['118 Seite k=2', wort(118, 'Seite', 2)], ['45 Spade', wort(45, 'Spade')], ['33 und', wort(33, 'und')], ['73 Wir', wort(73, 'Wir')], ['satz 45 start', satz(45).start], ['satz 89 start', satz(89).start]];
    console.log('pruef wort: ' + z.map(([n, v]) => n + ' = ' + Number(v).toFixed(3)).join(' | '));
    const hud = new THREE.Group(); b.hudEbene(hud, 97); z.forEach(([n, v], i) => { const m = schriftMesh(n + ' = ' + Number(v).toFixed(3) + ' s', { groesse: 44 }); m.position.set(540, 1600 - i * 120, 0); hud.add(m); });
    return () => { b.schaue(540, 960, 1, 0); };
  },
};

export const szenen = [
  { id: 'pruef', von: 1, bis: 133, ut: 'aus', stark: [],
    baue(b) {
      const name = b.o.fall ?? 'klippefaden', fn = FAELLE[name];
      if (!fn) { console.warn('pruef: Fall ' + name + ' gibt es nicht. Fälle: ' + Object.keys(FAELLE).join(', ')); grund(b); return { zeichne() { b.schaue(540, 960, 1, 0); } }; }
      const z = fn(b);
      return { zeichne(t) { z(t); } };
    } },
];
