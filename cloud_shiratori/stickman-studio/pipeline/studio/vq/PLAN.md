# Bildqualität Stickman-Studio (vq) – Plan und Stand 14.12.2026

Referenzen: „The Instinct That Makes You Crash“, „How Mine Salting Worked“ (Drive). Vergleich mit kleid01 v1.

## Unterschiede (gemessen/gesehen)
- Referenzen: echte Lichtrichtung, Kontaktschatten, keine ausgebrannten Flächen; Helligkeit ~95–110, Kontrast hoch.
- kleid01: flaches Umgebungslicht, Lampen brennen aus (2,6 % weiß), kaum Schatten am Boden; Helligkeit 134.
- Größter Abstand: Welt-Details (Steinwände mit Rissen, Holz, viele Requisiten, Kabel, Lampen, Kisten) und Kamera (Nah, Untersicht, Mitfahrt).

## Plan (Priorität)
1. Farbe (fertig): filmische Schulter, Weißabgleich, Vibrance, Kontrast. Figuren geschützt (Alpha-Marke).
2. Kontaktschatten/AO (fertig): Tiefe mit Ebenen-Vorhersage, 4×24 Proben, fest.
3. Licht (fertig): Umgebung innen 0,70, Lampen 1,22, Schatten der 2 nächsten Lampen.
4. Material (fertig): Glanz nur auf Böden/Platten, feine Struktur, Fresnel.
5. Umgebungs-Baukasten (offen): Blender-Modul mit Fußleisten, Stuck, Wandpaneelen, Steckdosen/Schaltern, Kabeln, Pflanzen, Bildern, Kisten, Regal-Kleinkram, Gebrauchsspuren; je Ort 20–40 Kleinteile.
6. Kamera-Regeln (offen): je Satz Wechsel Nah/Halbnah/Weit, Untersicht bei Macht, Detail-Insert bei Beweisstück, Mitfahrt bei Bewegung (regie.py).

## Einbau in eine Produktion
- `vq.js` nach `voll\three\` kopieren, film.js wie `beispiel\film_mit_vq.js` (Stellen mit `VQ`/`VQM` suchen).
- Einschalten: regie.json `"vq": true` oder Render mit `--q vq=1` (Teile aus: `--q vq=1,vq_ao=0`). Debug: `vq_dbg=ao|tiefe`.
- Ohne vq rendert film.js bitgleich wie vorher (geprüft, Abweichung ≤ 2/255 = JPEG).
- Fertige Videos nicht nachträglich umstellen (A6). Laufende Produktion (banane01) nicht umstellen.
