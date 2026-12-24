# Einrichten in einer frischen Sitzung
```
cd was-waere-wenn && npm ci && pip install bpy==5.3.1 numba==0.68.1 scipy pillow
mkdir -p build/ep01-ein-bein build/plates && cp ep01-ein-bein/timeline.json build/ep01-ein-bein/
V2=1 node engine/cli.js info ep01-ein-bein opa
```
Der Ton (mix.wav) fehlt dort: Videos entstehen stumm, der Ton kommt beim Zusammensetzen dazu. Alte Standkulissen (build/plates) fehlen ebenfalls; für einen Shot ohne Fahrt vorher `python3 sets/<set>.py --view <x> --final`.
Zeilen und Wortzeiten eines Kapitels: `V2=1 node engine/cli.js info ep01-ein-bein <kapitel>`.
