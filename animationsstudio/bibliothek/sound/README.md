# Soundbibliothek (Aufbau ab Phase 4)

```
sound/
├── sfx/        Geräusche: <kategorie>_<name>_<nr>.wav   z.B. whoosh_reissschwenk_01.wav, pop_ausdruck_02.wav
├── musik/      Musikbetten: <stimmung>_<bpm>_<nr>.wav    z.B. moll_verschmitzt_100_01.wav
├── atmo/       Hintergründe: <ort>_<nr>.wav              z.B. markt_01.wav, buero_01.wav
└── QUELLEN.md  Herkunft + Lizenz jeder Datei (Pflicht)
```

- **Format:** WAV, 48 kHz, 24 Bit. Geräusche einzeln normalisiert auf −1 dBTP Spitze.
- **Lizenz:** nur CC0, lizenzfrei oder selbst erzeugt (siehe `docs/06_werkzeuge.md`). Jede Datei wird in `QUELLEN.md` eingetragen.
- **Kategorien aus den Referenzen:** whoosh (Reißschwenk), pop (Ausdruck), schritt, tuer, aufprall, geld, riser (vor der Pointe), ding (Pointe), menge_lachen, wind, motor, regen.
