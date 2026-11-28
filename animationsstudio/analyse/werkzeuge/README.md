# Analyse-Werkzeuge (für neue Referenzvideos)

Mit diesen Skripten wurden die Referenzen gemessen (Python 3, außerhalb von Blender).

```bash
pip install opencv-python-headless scenedetect librosa faster-whisper soundfile scipy
pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu && pip install demucs   # nur für audio_ana.py
python3 -I shots.py       <ordner>/video.mp4 <ordner>   # harte Schnitte (shots.json)
python3 -I visual_ana.py  <ordner>                      # Kamerabewegung, Farben, Untertitel-Lage
python3 -I audio_ana.py   <ordner>                      # Lautheit, Stimme/Musik-Trennung, Tempo, Tonhöhe, Transkript
```

Ergebnisse je Referenz liegen in `analyse/R*/`. Bedeutung und Grenzen der Messwerte: `docs/01_referenz-analyse.md`, Abschnitt 0.
