# Mama-Film, neue Fassung (ab 26.12.)

Auftrag: gleicher Text, gleiche Stimmen, gleiche Reihenfolge; Bild, Bewegung und Ton neu, näher am Vorbild.

## Stand
- [x] Neuer Kopf und langer Hals für das Wesen (`web/wesen-kopf.js`)
- [ ] Probeszenen 61–75, 137–143, 172–183 s (Licht, Bewegung, Ton) → Freigabe vom zentralen Chat
- [ ] Rest des Films, danach ganzer Film + drei Teile

## Befehle
- Figuren bauen: `MH_DATA=<daten> python3 bau/mama.py falsch doppel`
- Schnell ansehen: `NODE_PATH=$(npm root -g) FILM=mama node film/schau.js <bau> aus.jpg 4 "62-75:1.5"`
