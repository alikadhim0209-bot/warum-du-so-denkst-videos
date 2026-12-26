// _pruef_faeden.js – Probe des unabhängigen Prüfers für szenen/hilf_ace_faeden.js. Gehört nicht zum Film.
// Aufruf:  node render/render.mjs film/aceleben01 --bild N --param "o=test:pruef_faeden;ohneut:1" --aus ausgabe/aceleben01/pruef_faeden/<name>.png
// Die Aufrufe stehen so da, wie der Bericht des Bauers sie nennt (fester Import von stadt_am_berg.js statt ladeGasse).
// Schalter:  ers:1 (Startbild ohne Ort = Ersatz) · z:<zeit> (Klippe) · f:<0…1> (Faust) · n:<−1…1> (Kopf neigen) · rs:1 (Ruffy sitzt)
//            bo:<boden> · zs:<zustand> · g:<geben> (Hand) · ek:<k> · er:<radius> · ex:<x> · ey:<y> (Erinnerungsbild)
import { erstelleAce } from '/flach2d/figur_ace_plus.js';
import { erstelleRouge } from '/flach2d/figur_rouge_plus.js';
import { baue as baueStadt } from '../orte/stadt_am_berg.js';
import { baue as baueMarine } from '../orte/marineford.js';
import { baue as baueGeburt } from '../orte/geburtsinsel.js';
import { satz, wort, weich, anteil, klemme } from '../motor/zeit.js';
import { ruhe, gefuehl, fertig, kopfPunkt, mitGewicht } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';
import { startbildAce, loopU, letztesBild, WELT0, klippeAce, handAufsichtAce, erinnerungsBild } from './hilf_ace_faeden.js';

const zahl = (v, d) => (v == null || v === '' || isNaN(Number(v)) ? d : Number(v));

export const szenen = [
  // --- A01 wie im Bericht
  { id: 'pf_start', von: 1, bis: 1, ut: 'unten',
    baue(b) {
      const sb = startbildAce(b, { baueOrt: b.o.ers ? null : baueStadt, ortOpt: { teil: 'gasse', zeit: 'abend', katzeFlieht: WELT0 + 3.6, kistenStoss: WELT0 + 3.6 } });
      console.log('PRUEF startbild plaetze ' + JSON.stringify(sb.plaetze) + ' kam ' + JSON.stringify(sb.kam) + ' letztesBild ' + letztesBild());
      return { zeichne(t) { const u = loopU(t, 'anfang'); sb.zeichne(u, { krug: b.o.kr != null ? zahl(b.o.kr, 0) : weich(u, 2.4, 3.2) }); } };
    } },
  // --- A02 wie im Bericht
  { id: 'pf_klippe_ace', von: 2, bis: 3, ut: 'aus',
    baue(b) {
      const kl = klippeAce(b, { besetzung: 'ace', ...(b.o.z ? { zeit: b.o.z } : {}) }), s = satz(2);
      console.log('PRUEF klippe ace plaetze ' + JSON.stringify(kl.plaetze) + ' kam ' + JSON.stringify(kl.kam));
      return { zeichne(t) { const u = t - s.start; kl.zeichne(t, { faust: b.o.f != null ? zahl(b.o.f, 1) : weich(u, 0.4, 1.5), neig: 0 }); } };
    } },
  // --- B02
  { id: 'pf_klippe_garp', von: 4, bis: 4, ut: 'aus',
    baue(b) {
      const kl = klippeAce(b, { besetzung: 'ace_garp', ...(b.o.z ? { zeit: b.o.z } : {}) });
      return { zeichne(t) { kl.zeichne(t, { neig: zahl(b.o.n, 0) }); } };
    } },
  // --- C05
  { id: 'pf_klippe_ruffy', von: 5, bis: 5, ut: 'aus',
    baue(b) {
      const kl = klippeAce(b, { besetzung: 'ace_ruffy', ruffySitzt: !!b.o.rs, ...(b.o.z ? { zeit: b.o.z } : {}) });
      return { zeichne(t) { kl.zeichne(t, { faust: zahl(b.o.f, 1), neig: zahl(b.o.n, 0) }); } };
    } },
  // --- G02 / I03
  { id: 'pf_hand', von: 6, bis: 8, ut: 'aus',
    baue(b) {
      const ha = handAufsichtAce(b, { boden: b.o.bo ?? 'sand' });
      return { zeichne(t) {
        const zs = b.o.zs == null ? 'heil' : (isNaN(Number(b.o.zs)) ? b.o.zs : Number(b.o.zs));
        if (b.o.g == null) ha.zeichne(t, zs); else ha.zeichne(t, zs, { geben: zahl(b.o.g, 1) });
      } };
    } },
  // --- H02: Ace am Gerüst, im Kreis Rouge mit der roten Blüte. Mit Übergang davor (ein) und danach.
  { id: 'pf_erinnerung', von: 9, bis: 10, ut: 'aus', ein: { art: 'wirbel' },
    baue(b) {
      const s = satz(9), ort = legeOrt(b, baueMarine, { teil: 'geruest' }), G = ort.anker.geruest_oben ?? ort.anker.mitte;
      const ace = figur(b, erstelleAce, { x: G[0], y: G[1], massstab: 0.42, name: 'ace', ebene: 60, hut: false });
      const eb = erinnerungsBild(b, { radius: zahl(b.o.er, 300) }), i = eb.sicht;
      const o2 = legeOrt(i, baueGeburt, { teil: 'aussen' }), S = o2.anker.strauch;
      const rouge = figur(i, erstelleRouge, { x: S[0], y: S[1], massstab: 0.45, ebene: 56, name: 'rouge_e', gesicht: 1, licht: 'weich' });
      return { zeichne(t) {
        const u = t - s.start;
        ort.zeichne?.(t); ruhe(ace, t, { seed: 4 }); gefuehl(ace, 'traurig'); fertig(ace);
        b.schaue(G[0] + 40, G[1] + 520, 1.35, 0);
        o2.zeichne?.(t);
        ruhe(rouge, t, { seed: 5 }); mitGewicht(rouge, 1, () => rouge.pose('brust')); rouge.zustand.gesicht = 1; fertig(rouge);
        const kp = kopfPunkt(rouge); i.schaue(kp[0], kp[1] - 110, 1.5, 0);
        eb.zeichne(t, { mitte: [zahl(b.o.ex, 330), zahl(b.o.ey, 1480)], k: b.o.ek != null ? zahl(b.o.ek, 1) : anteil(u, 0.4, 1.6), zuWelt: kopfPunkt(ace) });
      }, entferne() { eb.entferne(); } };
    } },
  { id: 'pf_nach', von: 11, bis: 11, ut: 'aus', ein: { art: 'klinge' },
    baue(b) { const kl = klippeAce(b, { besetzung: 'ace' }); return { zeichne(t) { kl.zeichne(t, { faust: 0 }); } }; } },
  // --- I07 wie im Bericht
  { id: 'pf_ende', von: 133, bis: 133, ut: 'unten',
    baue(b) {
      const sb = startbildAce(b, { baueOrt: b.o.ers ? null : baueStadt }), tF = wort(133, 'Frage');
      return { zeichne(t) {
        const u = loopU(t, 'ende');
        if (t >= tF) { sb.zeichne(u); return; }
        sb.stelle(u, { krug: 1 }); gefuehl(sb.ace, 'wut'); mitGewicht(sb.ace, 1, () => sb.ace.pose('stehen')); sb.fertig();
        kamera(b, t, [{ t: 0, punch: sb.ace, zoom: 1.7 }]);
      } };
    } },
];
