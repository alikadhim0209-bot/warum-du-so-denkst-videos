// _ace_faeden.js – Prüfstand für szenen/hilf_ace_faeden.js (nur mit  o=test:ace_faeden;ohneut:1 ). Gehört nicht zum Film.
// Aufruf:  node render/render.mjs film/aceleben01 --bild N --param "o=test:ace_faeden;ohneut:1" --aus ausgabe/aceleben01/faeden/<name>.png
// Je Satz ein Baustein. Zeiten laufen ab dem Satzanfang (u = t − satz(n).start). Bild N = Sekunde × 30.
//   Satz 1      Startbild A01 (u = t). Ab 2,4 s hebt der mittlere Mann den Krug.  ;kr:<0…1> = Krug fest auf dieser Stufe · ;mess:1 = Plätze und Krug-Bewegung messen (Ausdruck)
//   Satz 2–3    Klippe, Ace allein (A02): Fäuste ballen sich, ab 3 s Punch-in auf die Faust
//   Satz 4      Klippe, Ace + Garp sitzen (B02)
//   Satz 5      Klippe, Ace + Ruffy (C05).  ;rs:1 = Ruffy sitzt
//   Satz 6–8    Hand-Aufsicht mit Aces Hand (G02): geben 0 → 1 in 4 s, danach glimmt der Zettel und wird Asche (I03)
//   Satz 9–10   rundes Erinnerungsbild (I06): Sabo am Grab, im Kreis die drei Kinder am Stumpf
//   Satz 133    I07: erst Ace nah und lachende Männer, ab „Frage“ das Startbild mit u = loopU(t, 'ende') → letztes Bild = Bild 0
//               ;vor:1 = vor dem Bild erst zwei andere Bilder der Szene malen (Probe für den Loop: nichts bleibt hängen)
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { erstelleRuffyKindBerg } from '/flach2d/figur_ruffykindberg_plus.js';
import { erstelleSabo } from '/flach2d/figur_sabo_plus.js';
import { baue as baueCorvo } from '../orte/corvo_berg.js';
import { baue as baueGrab } from '../orte/treppe_grab.js';
import { satz, wort, weich, anteil, klemme } from '../motor/zeit.js';
import { ruhe, gefuehl, fertig, kopfPunkt, schauZu, mitGewicht, masse, pruefeGrenzen } from '../motor/bewegung_plus.js';
import { legeOrt, figur, kamera } from './hilf_plus.js';
import { startbildAce, ladeGasse, loopU, WELT0, klippeAce, handAufsichtAce, erinnerungsBild } from './hilf_ace_faeden.js';

export const szenen = [
  { id: 'af_start', von: 1, bis: 1, ut: 'aus',
    async baue(b) {
      const sb = startbildAce(b, { baueOrt: await ladeGasse(), ortOpt: { teil: 'gasse', zeit: 'abend', katzeFlieht: WELT0 + 3.6, kistenStoss: WELT0 + 3.6 } });
      if (b.o.mess) {                                                             // ;mess:1 = Plätze und Krug-Bewegung in 51 Stufen messen (Gelenkgrenzen, größter Sprung des Ellbogens)
        const m2 = sb.maenner[1], X = ['L', 'R'].find((x) => m2.punkte()['oberarm_' + x].p[0] < m2.punkte().becken.p[0]) ?? 'R', M = masse(m2), aus = new Set(); let vor = null, sprung = 0, weit = 0;
        for (let i = 0; i <= 50; i++) {
          sb.stelle(0, { krug: i / 50 }); for (const n of pruefeGrenzen(m2)) aus.add(n + '@' + (i / 50).toFixed(2)); sb.fertig();
          const W = m2.punkte(), e = W['unterarm_' + X].p, hd = W['hand_' + X].p; if (vor) { sprung = Math.max(sprung, Math.hypot(e[0] - vor[0][0], e[1] - vor[0][1])); weit = Math.max(weit, Math.hypot(hd[0] - vor[1][0], hd[1] - vor[1][1])); } vor = [[...e], [...hd]];
          if (i % 5 === 0) console.log('MESS krug ' + (i / 50).toFixed(2) + ' hand ' + hd.map((v) => Math.round(v)) + ' ellbogen ' + e.map((v) => Math.round(v)) + ' unterarm ' + m2.knochen['unterarm_' + X].rotation.z.toFixed(2) + ' oberarm ' + m2.knochen['oberarm_' + X].rotation.z.toFixed(2));
        }
        console.log('MESS plaetze ' + JSON.stringify(sb.plaetze) + ' kam ' + JSON.stringify(sb.kam) + ' arm ' + X + ' OA ' + M.OA + ' UA ' + M.UA + ' kopfH ' + M.kopfH + ' f ' + M.f.toFixed(3) + ' schulter ' + JSON.stringify(M.schulter) + ' brust ' + m2.punkte().brust.p.map((v) => Math.round(v)));
        console.log('MESS krug: Gelenke über der Grenze: ' + (aus.size ? [...aus].join(' ') : 'keine') + ' · größter Schritt Ellbogen ' + sprung.toFixed(1) + ' · größter Schritt Hand ' + weit.toFixed(1) + ' (Figur-Pixel je 0,02)');
      }
      return { zeichne(t) { const u = loopU(t, 'anfang'); sb.zeichne(u, { krug: b.o.kr != null ? Number(b.o.kr) : weich(u, 2.4, 3.2) }); } };
    } },
  { id: 'af_klippe_ace', von: 2, bis: 3, ut: 'aus',
    baue(b) {
      const kl = klippeAce(b, { besetzung: 'ace', kamera: false }), s = satz(2);
      return { zeichne(t) {
        const u = t - s.start; kl.zeichne(t, { faust: weich(u, 0.4, 1.5) });
        if (u < 3) b.schaue(kl.kam.x, kl.kam.y, kl.kam.zoom, 0); else { const p = kl.faustPunkt('mitte'); b.schaue(p[0], p[1] + 40, 2.5, 0); }
      } };
    } },
  { id: 'af_klippe_garp', von: 4, bis: 4, ut: 'aus',
    baue(b) { const kl = klippeAce(b, { besetzung: 'ace_garp' }), s = satz(4); return { zeichne(t) { kl.zeichne(t, { neig: weich(t - s.start, 0.8, 1.6) }); } }; } },
  { id: 'af_klippe_ruffy', von: 5, bis: 5, ut: 'aus',
    baue(b) { const kl = klippeAce(b, { besetzung: 'ace_ruffy', ruffySitzt: !!b.o.rs }); return { zeichne(t) { kl.zeichne(t, { faust: 1 }); } }; } },
  { id: 'af_hand', von: 6, bis: 8, ut: 'aus',
    baue(b) {
      const ha = handAufsichtAce(b, { boden: 'sand' }), s = satz(6);
      return { zeichne(t) { const u = t - s.start; ha.zeichne(t, klemme((u - 5.2) / 3.4), { geben: anteil(u, 0.3, 4.3) }); } };
    } },
  { id: 'af_erinnerung', von: 9, bis: 10, ut: 'aus',
    baue(b) {
      const s = satz(9), ort = legeOrt(b, baueGrab, { teil: 'grab' }), V = ort.anker.vor_grab;
      const sabo = figur(b, erstelleSabo, { x: V[0] + 190, y: V[1], massstab: 0.42, name: 'sabo', ebene: 60 });
      const eb = erinnerungsBild(b, { radius: 300 }), i = eb.sicht;
      const o2 = legeOrt(i, baueCorvo, { teil: 'lichtung', zeit: 'nachmittag', leute: false }), S = o2.anker.stumpf;
      const ace = figur(i, erstelleAceKind, { x: S[0], y: S[1] + 30, massstab: 0.5, ebene: 56, name: 'ace_e' });
      const sab = figur(i, erstelleSaboKind, { x: S[0] - 330, y: S[1] - 6, massstab: 0.5, ebene: 60, name: 'sabo_e' });
      const ruf = figur(i, erstelleRuffyKindBerg, { x: S[0] + 330, y: S[1] - 6, massstab: 0.5, ebene: 61, name: 'ruffy_e' });
      return { zeichne(t) {
        const u = t - s.start;
        ort.zeichne?.(t); ruhe(sabo, t, { seed: 4 }); gefuehl(sabo, 'ernst'); fertig(sabo);
        b.schaue(V[0] + 60, V[1] + 560, 1, 0);
        o2.zeichne?.(t);
        ruhe(ace, t, { seed: 5 }); gefuehl(ace, 'froh'); ruhe(sab, t, { seed: 6 }); gefuehl(sab, 'lachen'); ruhe(ruf, t, { seed: 7 }); gefuehl(ruf, 'lachen');
        schauZu(sab, kopfPunkt(ace), 0.8); schauZu(ruf, kopfPunkt(ace), 0.8);
        fertig(ace); fertig(sab); fertig(ruf);
        i.schaue(S[0], S[1] + 330, 0.86, 0);
        eb.zeichne(t, { mitte: [400, 1500], k: anteil(u, 0.4, 1.6), zuWelt: kopfPunkt(sabo) });
      }, entferne() { eb.entferne(); } };
    } },
  { id: 'af_ende', von: 133, bis: 133, ut: 'aus',
    async baue(b) {
      const sb = startbildAce(b, { baueOrt: await ladeGasse() }), tF = wort(133, 'Frage');
      const male = (t) => {
        const u = loopU(t, 'ende');
        if (t >= tF) { sb.zeichne(u); return; }                                   // Startbild: gleiche Stellung, gleiche Kamera wie A01 bei t = 0
        sb.stelle(u, { krug: 1 });                                                // davor: andere Haltungen und eine andere Kamera
        const [m1, , m3] = sb.maenner; gefuehl(m1, 'lachen'); gefuehl(m3, 'lachen'); gefuehl(sb.ace, 'wut');
        mitGewicht(sb.ace, 1, () => sb.ace.pose('stehen'));
        sb.fertig();
        kamera(b, t, [{ t: 0, punch: sb.ace, zoom: 1.7 }]);
      };
      // ;vor:1 = vor dem verlangten Bild erst zwei andere Bilder derselben Szene malen (wie im Durchlauf). Prüft, dass vom Bild davor nichts hängen bleibt.
      return { zeichne(t) { if (b.o.vor) { male(tF - 0.5); male(t - 1 / 30); } male(t); } };
    } },
];
