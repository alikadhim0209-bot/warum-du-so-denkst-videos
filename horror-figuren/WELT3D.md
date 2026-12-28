# 3D-Welten wie im Film (Regel 11, für alle Kanäle mit 3D)

Ali am 27.12.2026 zu zwei Reels: „Nimm die Infos davon, die du brauchst, und nimm die als Regeln bei dir auf.“ Quelle: instagram.com/reel/DhbFNUuqEUg (arabisch, ein Wüstenrennen, einmal ohne und einmal mit diesen Techniken, alles mit Code gebaut).

**Kern:** „Mach es schöner“ reicht nie. Vor dem Bauen für jede Szene festlegen, welche der 16 Techniken sie braucht, und genau diese einbauen. Gilt für neue Videos, in Blender und Three.js. Ergänzt `physik.md` und `bewegung.md`. Bei 2D, Stickman und echten Aufnahmen nur nehmen, was passt.

| Nr. | Technik | Wofür | Blender | Three.js |
|---|---|---|---|---|
| 1 | Noise Displacement | Boden, Dünen, Berge, Schnee, Wellen statt flacher Fläche | Displace-Modifier oder Shader-Displacement mit Noise | Punkte im Vertex-Shader oder beim Bauen mit Simplex-Noise verschieben |
| 2 | Raycast Suspension | Räder und Füße stehen auf dem Boden, nicht darin | Strahl nach unten je Rad (Python `ray_cast`), Shrinkwrap | `Raycaster` nach unten je Rad, Federweg dazwischen |
| 3 | GPU Particles | Sand, Staub, Funken, Regen, Atem, Schnee | Partikel oder Geometry Nodes | `Points` mit eigenem Shader |
| 4 | PBR Materials | Metall sieht aus wie Metall, Haut wie Haut, nichts wie Plastik | Principled BSDF: Roughness und Metallic je Stoff | `MeshStandardMaterial` oder `MeshPhysicalMaterial` mit Umgebungslicht |
| 5 | Normal Maps | Feine Rillen: Sand, Holz, Stoff, Putz, Haut | Normal Map oder Bump-Node | `normalMap`, `bumpMap` |
| 6 | Cloth Simulation | Fahnen, Vorhänge, Jacken, Kleider im Wind | Cloth-Physik mit Wind | Stoffpunkte mit Verlet rechnen |
| 7 | GPU Instancing | Aus einem Baum wird ein Wald, aus einem Haus eine Stadt | Geometry Nodes, Sammlungs-Instanzen | `InstancedMesh`, Größe, Drehung und Farbe je Stück anders |
| 8 | Planar Reflections | Pfützen, Wasser, glatter Boden, Spiegel | Cycles kann es von selbst, Eevee mit Reflexions-Ebene oder Raytracing | `Reflector`, `Water` |
| 9 | Volumetric Clouds | Nebel, Rauch, Staubwand, Lichtstrahlen | Principled Volume | Raymarching im Shader oder weiche Rauchbilder in Schichten |
| 10 | Fractal Lightning | Blitze mit Ästen, dazu Licht auf der ganzen Szene | Kurven per Python verzweigen, Emission | Linie immer wieder halbieren und versetzen |
| 11 | Voronoi Fracture | Stein, Glas und Wände zerbrechen in echte Stücke | Cell Fracture mit Rigid Body | vorher zerteilen, Stücke mit Schwerkraft fallen lassen |
| 12 | Inverse Kinematics | Hand greift genau zu, Fuß bleibt stehen, Beine von Monstern | IK-Constraint an Arm und Bein | `CCDIKSolver` oder eigene Zwei-Knochen-Rechnung |
| 13 | Emissive Maps | Fenster, Schilder, Laternen und Bildschirme leuchten selbst | Emission mit Maske, nicht jedes Fenster an, warm und kalt gemischt | `emissiveMap` mit `emissiveIntensity`, dazu etwas Bloom |
| 14 | Procedural Geometry | Häuser mit Fensterrahmen, Simsen, Rohren und Dachkanten statt glatter Kästen | Geometry Nodes oder Python, feste Zufallszahl | Teile per Code setzen, viele davon mit `InstancedMesh` |
| 15 | Volumetric Fog | Nebel, in dem man Lichtkegel von Laternen, Lampen und Scheinwerfern sieht | Volume Scatter in einem großen Würfel, wenig Dichte | Lichtkegel als weiche Kegel oder Raymarching, dazu `FogExp2` |
| 16 | Rain Particles | Regen als kurze Streifen, die an der Kamera vorbeiziehen, Tropfen auf dem Boden | Partikel mit Bewegungsunschärfe, Ringe in Pfützen | gestreckte Linien im Shader, Ringe am Boden |

**Nr. 13 bis 16** kommen aus Alis Reel vom 28.12.2026 (instagram.com/reel/DhdsIP4JTkJ, „Wenn dir was hilft, dann nutzt das“). Es zeigt eine Stadt bei Nacht, Schritt für Schritt vom Klotz zum Filmbild. Die anderen vier Schritte dort (Stoff, Figur mit Skelett, PBR-Material, Spiegelung) stehen schon oben oder in `bewegung.md`. Gemeint ist die Technik, keine fremden Figuren.

**Rezept Stadt bei Nacht:** 14 (Häuser mit Details), 4 (Material), 13 (Fenster und Schilder an), 15 (Nebel mit Lichtkegeln), 16 (Regen), 8 (Licht in den Pfützen). Dazu Regen und Stadt leise von ElevenLabs.

## So benutzen
- Je Szene nur die Techniken, die man sieht. Fast immer dabei: 4 (Material), 5 (feine Rillen), 12 (Hände und Füße). Draußen dazu 1, 3 und 7, bei Wetter 9, 10 und 16, bei Nacht 13 und 15, in der Stadt 14.
- Gleiche Stücke nie gleich aussehen lassen: Größe, Drehung und Farbe leicht mischen.
- Rechenzeit klein halten: zuerst ein Testbild je Szene, dann rechnen. Kein Flackern bei Teilchen, Nebel und Spiegelung, also feste Zufallszahl.
- Einen Blitz nur kurz und nicht mehrfach schnell hintereinander zeigen (Flackerlicht), höchstens 3 Blitze in einer Sekunde.

## Prüfen
Sieht etwas nach Plastik aus? Ist der Boden glatt wie eine Platte? Steckt ein Rad oder Fuß im Boden? Hängt Stoff steif? Sind Häuser glatte Kästen? Ist nachts kein Fenster an? Dann fehlt eine Technik aus der Liste.
