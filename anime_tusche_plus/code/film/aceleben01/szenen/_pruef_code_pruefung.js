// _pruef_code_pruefung.js – Probe-Datei des unabhängigen Prüfers für das Paket code_pruefung. Nicht für den Film.
// Aufruf: o=test:pruef_code_pruefung;ohneut:1;q:PREVIEW;fall:<name>     oder     ...;modus:ueb  (Übergänge)
// Die Schnipsel „zum Abschreiben“ aus dem Bericht des Bauers stehen hier wörtlich. Alles hängt nur an t.
import * as THREE from 'three';
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { knieSitz as knieSitzAce } from './hilf_ace.js';   // nur für den Gegenversuch knie:1
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleGarp } from '/flach2d/figur_garp_plus.js';
import { erstelleJinbe } from '/flach2d/figur_jinbe_plus.js';
import { erstelleRuffy17x } from '/flach2d/figur_ruffy17x_plus.js';
import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';
import { erstelleMarine } from '/flach2d/figur_marine_plus.js';
import { erstelleBandit } from '/flach2d/figur_bandit_plus.js';
import { erstelleMenge } from '/flach2d/hilf_menge_plus.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { baue as baueGefaengnis } from '../orte/gefaengnis.js';
import { baue as baueMeer } from '../orte/meer.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { baue as baueWueste } from '../orte/wueste.js';
import { baue as baueGrab } from '../orte/treppe_grab.js';
import { baue as baueDressrosa } from '../orte/dressrosa.js';
import { schriftMesh } from '../motor/buehne2d.js';
import { flaeche, form } from '../motor/effekte2d.js';
import { ellipse } from '../flach2d/form2d.js';
import { ruhe, gefuehl, fertig, mitGewicht, liegen, aufstehen, knien, sitzen, sitzHoehe } from '../motor/bewegung_plus.js';
import { legeOrt, gruppe, figur, kamera, sitzKiste } from './hilf_plus.js';
import { handAufsicht } from './hilf_faeden.js';

// ---- wörtlich aus dem Bericht des Bauers ----
export const zeigeOrt = (ort, an) => { for (const s of ort.schichten) if (s.gruppe) s.gruppe.visible = !!an; };
export const aus = (f, an) => { f.wurzel.visible = !!an; if (f.schatten) f.schatten.visible = !!an; };
export function schattenriss(fig, k = 1, ton = 0x1a1016) {   // je Bild NACH fertig(fig)
  const mat = fig.zeichner?.mat; if (!mat) return; const tc = new THREE.Color(ton);
  for (const [, m] of mat) { const u = m.uniforms?.farbe; if (!u) continue; if (!m.userData.c0) m.userData.c0 = u.value.clone(); u.value.copy(m.userData.c0).lerp(tc, k); }
}
// ---------------------------------------------

const O = (() => { const o = {}; for (const teil of String(new URLSearchParams(location.search).get('o') ?? '').split(';')) { const i = teil.indexOf(':'); if (i > 0) o[teil.slice(0, i)] = teil.slice(i + 1); } return o; })();
const schild = (b, text, y = 1850, gr = 26) => { const hud = new THREE.Group(); b.hudEbene(hud, 97); const m = schriftMesh(text, { groesse: gr, maxBreite: 1040 }); m.position.set(540, y, 0); hud.add(m); };
const N = (v, d) => (v === undefined ? d : Number(v));

const FAELLE = {
  // H01 genau wie im Bericht („Zelle H01“)
  h01(b) {
    const ort = legeOrt(b, baueGefaengnis, { teil: 'zelle', stock: 'blau' });
    const ace = figur(b, erstelleAce, { x: 620, y: 390, massstab: 0.36, ketten: true, hut: false, ebene: 64, name: 'ace' });
    const jinbe = figur(b, erstelleJinbe, { x: 250, y: 396, massstab: 0.36, ebene: 62, name: 'jinbe' });
    const garp = figur(b, erstelleGarp, { x: 1050, y: 384, massstab: 0.36, ebene: 63, name: 'garp' });
    schild(b, 'H01 wie im Bericht · boden ' + ort.boden + (b.o.ohnegarp ? ' · ohne Garp' : ''));
    if (b.o.ohnegarp) aus(garp, false);
    return (t) => { ort.zeichne(t);
      ruhe(ace, t, { seed: 5, x: 620, y: 390, staerke: 0.4 }); if (b.o.knie) knieSitzAce(ace, 1, { hoch: 0.8 }); else mitGewicht(ace, 1, () => ace.pose('knien_ketten'), { fuesse: false }); gefuehl(ace, 'ernst');
      ruhe(jinbe, t, { seed: 2, x: 250, y: 396 }); ruhe(garp, t, { seed: 3, x: 1050, y: 384 });
      fertig(jinbe); fertig(garp); fertig(ace);
      kamera(b, t, [{ t: -1, x: N(b.o.kx, 640), y: N(b.o.ky, 1020), zoom: N(b.o.zoom, 0.85) }], { treib: 0 }); };
  },
  // C06 genau wie im Bericht („Meer mit Boot“)
  c06(b) {
    const ort = legeOrt(b, baueMeer, { zeit: b.o.zeit ?? 'tag', boot: true });
    const ace = figur(b, erstelleAce, { x: 540, y: 372, massstab: 0.3, ebene: 62, name: 'ace', hut: true, schatten: false });
    schild(b, 'C06 wie im Bericht · boden ' + ort.boden + ' · bootY ' + typeof ort.bootY + ' · zeit ' + (b.o.zeit ?? 'tag'));
    return (t) => { ort.zeichne(t); const y = 372 + ort.bootY(t); ruhe(ace, t, { seed: 2, x: 540, y }); ace.wurzel.rotation.z = ort.bootRot(t); ace.zustand.hutAn = 0; fertig(ace);
      kamera(b, t, [{ t: -1, x: N(b.o.kx, 540), y: N(b.o.ky, 620), zoom: N(b.o.zoom, 1.5) }], { treib: 0 }); };
  },
  // Klippe wie im Bericht, aber: nur EINE Figur dunkel, die andere bleibt in Farbe. k frei wählbar. rueck:1 = erst 1, dann 0 im selben Bild.
  klippe(b) {
    const ort = legeOrt(b, baueCorvo, { teil: 'klippe', ...(b.o.zeit ? { zeit: b.o.zeit } : {}) });
    const ace = figur(b, erstelleAceKind, { x: 430, y: ort.boden, massstab: 0.42, ebene: 62, name: 'acekind' });
    const ace2 = figur(b, erstelleAceKind, { x: 180, y: ort.boden, massstab: 0.42, ebene: 61, name: 'acekind2' });
    const garp = figur(b, erstelleGarp, { x: 730, y: ort.boden, massstab: 0.36, ebene: 60, name: 'garp' });
    const k = N(b.o.k, 1);
    schild(b, 'klippe · boden ' + ort.boden + ' · rand ' + ort.anker.rand + ' · Ace Mitte k=' + k + (b.o.rueck ? ' dann 0' : '') + ' · Ace links und Garp ohne Schattenriss · zeit ' + (b.o.zeit ?? 'Standard'));
    return (t) => { ort.zeichne(t); ruhe(ace, t, { seed: 2, x: 430, y: ort.boden }); ruhe(ace2, t, { seed: 4, x: 180, y: ort.boden }); ruhe(garp, t, { seed: 3, x: 730, y: ort.boden });
      fertig(ace); fertig(ace2); fertig(garp); schattenriss(ace, k); if (b.o.rueck) schattenriss(ace, 0);
      kamera(b, t, [{ t: -1, x: 540, y: 920, zoom: 1 }], { treib: 0 }); };
  },
  // I04: Ace liegt am Boden (liegen aus dem Bericht), Ruffy 17 kniet daneben. Ort marineford ruinen.
  liegen(b) {
    const ort = legeOrt(b, baueMarine, { teil: 'ruinen' }), BO = ort.boden, ri = N(b.o.ri, 1);
    const ace = figur(b, erstelleAce, { x: 420, y: BO, massstab: 0.38, ebene: 62, name: 'ace', hut: false });
    const ruffy = figur(b, erstelleRuffy17x, { x: 820, y: BO, massstab: 0.3, ebene: 63, name: 'ruffy', verband: true });
    schild(b, 'marineford ruinen · boden ' + BO + ' · liegen(ace, 1, { richtung: ' + ri + ' })' + (b.o.auf ? ' · aufstehen u=' + b.o.auf : ''));
    return (t) => { ort.zeichne(t); ruhe(ace, t, { seed: 1, x: 420, y: BO }); if (b.o.auf) aufstehen(ace, N(b.o.auf, 0.5) * 1.5, 0, { richtung: ri, dauer: 1.5 }); else liegen(ace, 1, { richtung: ri }); gefuehl(ace, 'ernst');
      ruhe(ruffy, t, { seed: 2, x: 820, y: BO }); knien(ruffy, 1); gefuehl(ruffy, 'traurig'); fertig(ace); fertig(ruffy);
      kamera(b, t, [{ t: -1, x: N(b.o.kx, 560), y: N(b.o.ky, BO + 330), zoom: N(b.o.zoom, 1.15) }], { treib: 0 }); };
  },
  // G02 Ausweich: wueste teil oase
  oase(b) {
    const ort = legeOrt(b, baueWueste, b.o.teil === 'ohne' ? {} : { teil: b.o.teil ?? 'oase' }), BO = ort.boden, a = ort.anker?.mitte ?? ort.anker?.boden_mitte ?? [540, BO];
    const ruffy = figur(b, erstelleRuffy17x, { x: a[0] - 200, y: BO, massstab: 0.46, ebene: 62, name: 'ruffy' });
    const ace = figur(b, erstelleAce, { x: a[0] + 200, y: BO, massstab: 0.46, ebene: 64, name: 'ace', hut: true });
    schild(b, 'wueste teil ' + (b.o.teil ?? 'oase') + ' · boden ' + BO + ' · breite ' + ort.breite + ' · Anker ' + Object.keys(ort.anker ?? {}).join(' '), 1850, 22);
    return (t) => { ort.zeichne(t); ruhe(ruffy, t, { seed: 2, x: a[0] - 200, y: BO }); ruhe(ace, t, { seed: 3, x: a[0] + 200, y: BO }); gefuehl(ace, 'ernst'); fertig(ruffy); fertig(ace);
      kamera(b, t, [{ t: -1, x: a[0], y: BO + 470, zoom: N(b.o.zoom, 0.9) }], { treib: 0 }); };
  },
  // I06: Grab mit regen-Option, Sabo auf vor_grab, y = ort.boden
  grab(b) {
    const ort = legeOrt(b, baueGrab, { teil: 'grab', ...(b.o.regen ? { regen: true } : {}) }), [vx, vy] = ort.anker.vor_grab;
    const sabo = figur(b, erstelleSabo, { x: vx, y: ort.boden, massstab: 0.42, ebene: 64, name: 'sabo' });
    schild(b, 'grab' + (b.o.regen ? ' regen' : '') + ' · boden ' + ort.boden + ' · vor_grab ' + vx + ',' + vy + ' · grab ' + ort.anker.grab.map((v) => Math.round(v)));
    return (t) => { ort.zeichne(t); ruhe(sabo, t, { seed: 2, x: vx, y: ort.boden }); gefuehl(sabo, 'traurig'); fertig(sabo); kamera(b, t, [{ t: -1, x: 480, y: ort.boden + 480, zoom: 1 }], { treib: 0 }); };
  },
  // I05: Arena, Sabo auf dem Anker podest
  arena(b) {
    const ort = legeOrt(b, baueDressrosa, { teil: 'arena' }), p = ort.anker.podest;
    const sabo = figur(b, erstelleSabo, { x: p[0], y: p[1], massstab: 0.46, ebene: 64, name: 'sabo' });
    schild(b, 'arena · boden ' + ort.boden + ' · podest ' + p + ' · truhe ' + ort.anker.truhe);
    return (t) => { ort.zeichne(t); ruhe(sabo, t, { seed: 2, x: p[0], y: p[1] }); mitGewicht(sabo, 1, () => sabo.pose('feuerfaust')); sabo.zustand.feuer = 1; fertig(sabo); kamera(b, t, [{ t: -1, x: 560, y: p[1] + 420, zoom: 1 }], { treib: 0 }); };
  },
  // D02/D01: Marine-Bote ohne Gewehr (salut), Bandit nr 4 drohen, Menge mit eigenem Aussehen (H04)
  leute(b) {
    const ort = legeOrt(b, baueMarine, { teil: 'platz' }), BO = ort.boden;
    const m = figur(b, erstelleMarine, { x: 250, y: BO, massstab: 0.42, ebene: 62, name: 'bote', nr: 2 });
    const ba = figur(b, erstelleBandit, { x: 800, y: BO, massstab: 0.42, ebene: 63, name: 'bandit', nr: N(b.o.nr, 4) });
    let menge = null;
    try { menge = erstelleMenge(b.stil, { x: 540, y: BO - N(b.o.my, 160), massstab: 0.2, anzahl: 18, breite: 1100 }, { name: 'pirat', anzahlVarianten: 6, variante: (nr) => ({ haut: 0xe2b088, haar: 0x2a2018, top: [0xb03a2e, 0x2e6a8a, 0xd8c9a0][nr % 3], hose: 0x3a3a48, schuh: 0x1c1a22, kopf: ['tuch', 'haar', 'glatze'][nr % 3], kopfFarbe: 0xc43a3a, waffe: nr % 2 ? 'schwert' : null }) });
      b.ebene(menge.wurzel, 70); } catch (e) { console.warn('pruef: erstelleMenge mit eigener Art → ' + e.message); }
    schild(b, 'Marine nr 2 stehen + waffe = null · Bandit nr ' + N(b.o.nr, 4) + ' drohen · Menge pirat (eigene Art) ' + (menge ? 'ok, Zustand ' + Object.keys(menge.zustand ?? {}).join(',') : 'FEHLER'), 1850, 22);
    return (t) => { ort.zeichne(t); ruhe(m, t, { seed: 1, x: 250, y: BO }); m.pose('stehen'); m.zustand.waffe = null; ruhe(ba, t, { seed: 2, x: 800, y: BO }); ba.pose('drohen'); fertig(m); fertig(ba);
      if (menge) { menge.zustand.t = t; menge.zustand.jubel = 1; (menge.aktualisiere ?? menge.zeichne ?? (() => {})).call(menge, t); }
      kamera(b, t, [{ t: -1, x: 540, y: BO + 380, zoom: 1 }], { treib: 0 }); };
  },
  // Hand-Aufsicht, Boden stein, Zustand als Zahl
  hand(b) { const ha = handAufsicht(b, { boden: 'stein' }); schild(b, 'handAufsicht stein · Zustand ' + N(b.o.zu, 0.5)); return (t) => ha.zeichne(t, N(b.o.zu, 0.5)); },
  // sitzen: Ace-Kind und Garp am Klippenrand (B02 „beide sitzen am Rand“)
  sitz(b) {
    const ort = legeOrt(b, baueCorvo, { teil: 'klippe' }), BO = ort.boden;
    const L = [[erstelleAceKind, 400, 0.42, 'ace'], [erstelleGarp, 720, 0.36, 'garp']].map(([e, x, ms, n]) => { const f = figur(b, e, { x, y: BO, massstab: ms, ebene: 62, name: n }), k = sitzKiste(b, { x, boden: BO, breite: n === 'ace' ? 200 : 320, hoehe: sitzHoehe(f), ebene: 55 }); return { f, k, x }; });
    schild(b, 'klippe · sitzen(fig, k.sitzY) auf sitzKiste · AceKind 0.42, Garp 0.36');
    return (t) => { ort.zeichne(t); for (const { f, k, x } of L) { ruhe(f, t, { seed: 3, x, y: k.fussY }); sitzen(f, k.sitzY); fertig(f); } kamera(b, t, [{ t: -1, x: 540, y: 920, zoom: 1 }], { treib: 0 }); };
  },
};

// ---- Übergänge: iris und zoomPunkt mit Funktion (alt) => alt.auge(), wirbel mit Farbe, welle mit dauer 0.9, nebel, wolke
const AUGE = [260, 1380];
const EIN = [null, { art: 'iris', punkt: (alt) => alt?.auge?.() ?? [540, 900] }, { art: 'zoomPunkt', punkt: (alt) => alt?.auge?.() ?? [540, 900] }, { art: 'wirbel', farbe: 0xd8b070 }, { art: 'vordergrund', sorte: 'welle', dauer: 0.9 }, { art: 'vordergrund', sorte: 'nebel' }, { art: 'vordergrund', sorte: 'wolke' }, { art: 'schub', richtung: 'hoch' }];
const NAME = ['0 Start', '1 iris Punkt-Funktion', '2 zoomPunkt Punkt-Funktion', '3 wirbel 0xd8b070', '4 welle 0.9', '5 nebel', '6 wolke', '7 schub hoch'];
const FARBEN = [[0x2f6f9f, 0xe9c46a], [0x7a4a2a, 0x9ad0a0], [0x243b55, 0xd97a5a], [0x4f8a4a, 0xf1e3c0]];
const UEB = EIN.map((ein, i) => ({ id: 'pc' + i, von: i + 1, bis: i === EIN.length - 1 ? 133 : i + 1, ut: 'aus', ...(ein ? { ein } : {}),
  baue(b) {
    const [f1, f2] = FARBEN[i % 4], g = gruppe(b, 10);
    b.hintergrund = new THREE.Color(f1);
    g.add(flaeche(b.stil, [[-800, -800], [1900, -800], [1900, 2800], [-800, 2800]], f1, { ordnung: 0 }));
    for (let k = 0; k < 28; k++) { const o = form(b.stil, i % 2 ? ellipse(0, 0, 70, 70, 0, 20) : [[-70, -60], [70, -60], [70, 60], [-70, 60]], f2, { ordnung: 1 + k }); o.position.set(120 + (k % 4) * 280, 150 + Math.floor(k / 4) * 270, 0); g.add(o); }
    const au = form(b.stil, ellipse(0, 0, 60, 36, 0, 24), 0xffffff, { ordnung: 60 }); au.position.set(AUGE[0], AUGE[1], 0); g.add(au);
    const pu = form(b.stil, ellipse(0, 0, 20, 20, 0, 16), 0x101014, { ordnung: 61 }); pu.position.set(AUGE[0], AUGE[1], 0); g.add(pu);
    const hud = new THREE.Group(); b.hudEbene(hud, 97); const m = schriftMesh(NAME[i], { groesse: 56 }); m.position.set(540, 1700, 0); hud.add(m);
    return { auge: () => b.zuBild(AUGE[0], AUGE[1]), zeichne() { b.schaue(540, 960, 1, 0); } };
  } }));

export const szenen = O.modus === 'ueb' ? UEB : [
  { id: 'pruef', von: 1, bis: 133, ut: 'aus', stark: [],
    baue(b) {
      const fn = FAELLE[b.o.fall ?? 'h01'];
      if (!fn) { console.warn('pruef: Fall ' + b.o.fall + ' gibt es nicht'); return { zeichne() { b.schaue(540, 960, 1, 0); } }; }
      const z = fn(b);
      return { zeichne(t) { z(t); } };
    } },
];
