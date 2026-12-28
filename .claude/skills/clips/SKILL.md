---
name: clips
description: "Baut Videos im Stil „Streamer-Clips“ (Clip.Haus). Verwenden, wenn Ali /clips schreibt oder diesen Stil nennt."
---

# Streamer-Clips

**Kanäle:** Clip.Haus
**So sieht es aus:** Echte Ausschnitte von Streamern, hochkant geschnitten und mit Untertiteln.
**Merkmale:** Echte Streamer, zum Beispiel AbuGoku, Papaplatte, Monte · Nur der Originalton, kein Sprecher · 1 bis 2 Wörter in Weiß und Rot, dazu ein weißes Schild
**Länge:** etwa 35 Sekunden
**Stimme:** nur Originalton
**Beispiele:** ABU beim ABSCHLEPPDIENST (https://www.youtube.com/watch?v=8bdd59DWLZ4), AbuGoku: alle 17 LEVEL (https://www.youtube.com/watch?v=DUbsQuavLUM)

## Anleitung
Zuerst lesen (Repo Claude-AI, Branch `claude/clipper-youtube-video-editing-ufcwyt`):
- `gh api -H "Accept: application/vnd.github.raw" "repos/alikadhim0209-bot/Claude-AI/contents/.claude/skills/youtube-clipper/SKILL.md?ref=claude/clipper-youtube-video-editing-ufcwyt"`

Das liegt im Repo Claude-AI. Fehlt der Zugriff, zuerst mit `add_repo` dazuholen.

Werkzeuge und Figuren liegen im selben Branch. Eigenen Branch davon anlegen, dort nichts überschreiben.

## Gilt immer
- Stimmen und Geräusche nur von ElevenLabs. Keine Standbilder, kein schwarzes Ende.
- Mit Ali kurz und einfach auf Deutsch, höchstens 3 Stichpunkte.
- Fertige Videos zuerst zu „Ungeplant“. Einen Termin gibt es erst mit Alis Ja, oder wenn sein fester Tagesplan den Kanal nennt.
- Gemeinsame Regeln aller Chats: Repo Claude-AI, Branch `claude/bold-cerf-z1u105`, Ordner `zentrale/`: `README.md`, `lernen.md`, `pruefer.md`, `viral.md`, `figuren.md`.
