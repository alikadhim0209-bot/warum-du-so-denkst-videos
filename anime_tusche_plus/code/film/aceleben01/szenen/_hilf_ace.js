// _hilf_ace.js – Probe-Szene und MUSTER zum Abschreiben für die Szenen-Dateien sz_<ID>.js (aceleben01). Aufruf: o=test:hilf_ace
// Mit o=test:hilf_ace;rand:1 läuft dieselbe Szene auch davor (Satz 28) und danach (Satz 32). So sieht man die Übergänge und prüft,
// dass die Szene auch 0,5 s vor ihrem Anfang und nach ihrem Ende ein gültiges Bild zeichnet. Ohne rand:1 ist außerhalb der Szene nur Papier (das ist normal).
// Zeigt: ein Ort, zwei Figuren, harte Schnitte an Wort-Haken (einstellungen/kam), ein Sprechsatz mit zitat (rede), Blick, Zuhörer reagiert,
// Arm mit greifen (Hand bleibt auf ihrer Seite), autoUt, lebender Hintergrund (der Ort bringt Wolken, Vögel, Lichtflecken, Libellen, Laub, Glitzern auf dem Meer mit).
// Sätze 29 bis 31 (Lichtung, Sake). Das ist NICHT die fertige Szene C01, nur das Muster. Anleitung: anime-aceleben01/SZENEN_REZEPT.md
import { erstelleAceKind } from '/flach2d/figur_acekind_plus.js';
import { erstelleSaboKind } from '/flach2d/figur_sabokind_plus.js';
import { baue as baueBerg } from '../orte/corvo_berg.js';
import { satz, wort, weich } from '../motor/zeit.js';
import { ruhe, greifen, schauZu, gefuehl, jubeln, fertig, kopfPunkt } from '../motor/bewegung_plus.js';
import { legeOrt, figur, autoUt } from './hilf_plus.js';
import { einstellungen, kam, nahPunkt, rede, hoertZu, ohneBlessuren } from './hilf_ace.js';

const M = 0.55;                                                   // Maßstab der Kinder in diesem Film

export const szene = {
  id: 'hilf_ace', von: 29, bis: 31, ut: 'auto', stark: ['Sake', 'Brüdern', 'drei'], ein: { art: 'schub', richtung: 'links' },
  baue(b) {
    // ---------- 1. Ort und Figuren (einmal beim Bau)
    const ort = legeOrt(b, baueBerg, { teil: 'lichtung', zeit: 'tag' }), BO = ort.boden, SX = ort.anker.stumpf[0];
    const AX = SX + 185, ace = ohneBlessuren(figur(b, erstelleAceKind, { x: AX, y: BO - 14, massstab: M, ebene: 62, name: 'ace' }));
    const sabo = figur(b, erstelleSaboKind, { x: SX - 185, y: BO - 14, massstab: M, ebene: 62, name: 'sabo', hut: true });

    // ---------- 2. Zeiten: nur über satz() und wort(), nie eine feste Sekunde
    const t29 = satz(29).start, tSake = wort(29, 'Sake'), tWer = wort(30, 'Wer'), tBrueder = wort(30, 'Brüdern'), tJetzt = wort(31, 'jetzt'), tDrei = wort(31, 'drei');
    const tEnde = satz(32).start;                                 // = Ende der Szene (Start des Satzes nach „bis“)

    // ---------- 3. Einstellungen: jede Zeile ein harter Schnitt an einem Wort
    const E = einstellungen('hilf_ace', [
      [t29,      'beide',  { auf: [ace, sabo], anteil: 0.47, weit: true }],          // Totale, höchstens 1,5 s
      [tSake,    'ace',    { punch: nahPunkt(ace, 70), zoom: 1.9 }],                // Punch-in auf den, um den es geht (Nachbar bleibt draußen)
      [tWer,     'rede',   { auf: [ace, sabo], anteil: 0.52, bisHuefte: true }],    // beide halbnah: Ace spricht
      [tBrueder, 'sabo',   { punch: nahPunkt(sabo, -70), zoom: 1.9 }],              // Gegenschuss: der Zuhörer reagiert
      [tJetzt,   'schluss', { auf: [ace, sabo], anteil: 0.47 }],
    ], tEnde);

    return { zeichne(t) {
      ort.zeichne(t);                                                               // Hintergrund lebt (hängt nur an t)

      // ---------- 4. je Figur ZUERST die Grundhaltung (setzt die Figur ganz zurück)
      ruhe(ace, t, { seed: 6 });
      ruhe(sabo, t, { seed: 9 });

      // ---------- 5. dann Posen und Arme. Ace hält Sabo die Schale hin, kurz bevor er spricht.
      // Die rechte Hand (im Bild links) bleibt auf ihrer Körperseite, unter der Schulter, der Ellbogen zeigt nach unten.
      const kSchale = weich(t, tWer - 0.3, tWer + 0.15);
      if (kSchale > 0) {
        greifen(ace, 'R', [AX - 150, BO + 330], kSchale, { hand: 'locker' });
        ace.zustand.arm.R = 'vor';                                                  // Zustand immer NACH der Grundhaltung setzen
        if (t >= tWer) { ace.zustand.halt.R = 'schale'; ace.zustand.fuell = 0.85; }  // die Schale kommt mit dem harten Schnitt ins Bild, nicht aus dem Nichts
      }

      // ---------- 6. dann Zusätze: Gefühl, Blick, Sprechen
      const spricht = rede(ace, t, 30, { geste: false, seed: 3 });                  // Satz 30 spricht Ace: nur sein Mund bewegt sich
      gefuehl(ace, spricht || t >= tBrueder ? 'grinsen' : 'ernst');
      schauZu(ace, t < tWer ? [SX, ort.anker.stumpf_oben[1]] : kopfPunkt(sabo), 0.8);
      hoertZu([sabo], ace, 0.9);                                                    // der Zuhörer schaut den Sprecher an
      gefuehl(sabo, t >= tBrueder ? 'lachen' : 'neutral');
      jubeln(sabo, t, weich(t, tDrei - 0.25, tDrei + 0.1));                         // Reaktion an einem Wort

      // ---------- 7. Kamera (nach allen Posen), dann Untertitel-Lage, dann zeichnen
      kam(b, t, E, { ort });
      autoUt(b, [ace, sabo]);
      fertig(ace); fertig(sabo);
    } };
  },
};

// Nur der Prüfstand braucht die Liste. In sz_<ID>.js reicht `export const szene`.
const rand = /(?:^|;)rand:1/.test(new URLSearchParams(location.search).get('o') ?? '');
export const szenen = rand
  ? [{ ...szene, id: 'davor', von: 28, bis: 28, ein: undefined }, szene, { ...szene, id: 'danach', von: 32, bis: 32, ein: { art: 'schub', richtung: 'rechts' } }]
  : [szene];
