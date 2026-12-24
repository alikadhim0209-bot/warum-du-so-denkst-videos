# Baukasten fuer vier neue Folgen im Stil des viralen Dashcam-Videos
(Pfade mit /tmp/... und v4/ meinen die alte Arbeitsumgebung: Quellen liegen in src/, Vorbilder in stand/ und im Stilbuch-PDF. Neue Folge anlegen: werkzeug/neue_folge.sh.)
Ziel: Ein Zuschauer des Kanals soll glauben, die neuen Folgen kaemen aus derselben Produktion wie das Original. Das Original ist die Messlatte: Bilder unter /tmp/claude-0/s/368286664060/scratchpad/v4/alle/s_%04d.jpg (5 je Sekunde, Bild n = (n-1)/5 s), Uebersichten v4/b_1.jpg..b_4.jpg, Bauplan v4/FORMAT.md. Deutsch in Kommentaren und Dateinamen, Bildtexte Englisch.

## Technik
Three.js 0.170 in Headless-Chromium (SwiftShader, 4 CPU-Kerne, wird geteilt). Quellen: /tmp/claude-0/s/368286664060/scratchpad/f/src. Koordinaten in Metern, y oben, Autos zeigen nach +x.
- engine.js: Renderer mit Tuschelinien (ID/Normalen/Tiefe), Bloom, Farbkorrektur, Schaerfe; Helfer mat(), glow(), mesh(geo, mat, {p,r,oid,kind}), canvasTex(w,h,malen), rng, newId. Transparente Netze bekommen keine Tuschelinie. NICHT veraendern, ausser ein Fehler verlangt es.
- world.js: MOODS (day, dusk, rain), sky(scene, mood, renderer, opts) -> {M, focus,...}, highway(mood), house(), forest(), grass(), station(), rain(), Smoke.
- car.js: makeCar(typ, farbe, {lights, plate}) mit TYPES coupe, rover, box80, sedan...; rollWheels(car, strecke).
- figure.js/cast.js: aeltere Figur (nur als Startpunkt).
- folge.js: Zeitplan, folge(), Kamera, spur(), KURVEN, stoss(), zitter().
- Szenenmodul: export async function build(R, plan, q) -> {duration, frames(t), shot(id,t) -> {scene, cam, look}}; am einfachsten ueber folge(R, plan, [{id, ab, bau(R, plan) -> {scene, cam, look, zeige(t)}, rein:{art:'blende'|'reiss'|'reissrechts'|'reisshoch', dauer}}]). Beispiel: probe.js.
- Testbilder: python3 bild.py SRC SZENE ZEITEN AUS.jpg [--q "s=1"] [--w 540] [--orig 11.5,14] (haelt sich an hoechstens 3 Render gleichzeitig). Einzelne Befehle unter ca. 1 Minute halten; keine ganzen Filme rendern. Bogen immer mit dem Read-Werkzeug ansehen und ehrlich mit dem Original vergleichen.
- Alles ist zeitgesteuert: jeder Zustand folgt nur aus t (kein Aufsummieren zwischen Bildern), weil in parallelen Bereichen gerendert wird. Kein Math.random (rng(seed)).
- Leistung: ein Bild 1080x1920 soll allein auf der Maschine unter ca. 1,5 s bleiben (instanzieren, Geometrien zusammenfassen, Schattenkarte <= 3072).
- Keine Pixel aus dem Original einbetten; alles selbst zeichnen. Keine echten Markennamen oder Logos.
