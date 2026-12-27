# 3D-Welten wie im Film (Regel 11, Pflicht für jedes neue Video, auch für Unterchats)

Ali am 27.12.2026 zu zwei Reels: „Nimm die Infos davon, die du brauchst, und nimm die als Regeln bei dir auf.“ Quelle: instagram.com/reel/DhbFNUuqEUg (arabisch, ein Wüstenrennen, einmal ohne und einmal mit diesen Techniken, alles mit Code gebaut).

**Kern:** „Mach es schöner“ reicht nie. Vor dem Bauen für jede Szene festlegen, welche der 12 Techniken sie braucht, und genau diese einbauen. Gilt für neue Videos, in Blender und Three.js. Ergänzt `PHYSIK.md` und `NATUERLICH.md`. Bei 2D, Stickman und echten Aufnahmen nur nehmen, was passt.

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

## So benutzen
- Je Szene nur die Techniken, die man sieht. Fast immer dabei: 4 (Material), 5 (feine Rillen), 12 (Hände und Füße). Draußen dazu 1, 3 und 7, bei Wetter 9 und 10.
- Gleiche Stücke nie gleich aussehen lassen: Größe, Drehung und Farbe leicht mischen.
- Rechenzeit klein halten: zuerst ein Testbild je Szene, dann rechnen. Kein Flackern bei Teilchen, Nebel und Spiegelung, also feste Zufallszahl.
- Einen Blitz nur kurz und nicht mehrfach schnell hintereinander zeigen (Flackerlicht), höchstens 3 Blitze in einer Sekunde.

## Prüfen
Sieht etwas nach Plastik aus? Ist der Boden glatt wie eine Platte? Steckt ein Rad oder Fuß im Boden? Hängt Stoff steif? Dann fehlt eine Technik aus der Liste.

## Für unseren Stil (flache Figuren in 3D-Welt)
- Die Figuren bleiben flach mit dunklem Umriss. Filmisch wird die Welt um sie herum.
- Passt fast immer: 1 (Boden, Wiese, Schnee, Wasser nicht glatt), 5 (Putz, Holz, Stoff), 7 (Bäume, Häuser, Gras, jedes Stück etwas anders), 12 (`ik3` in `engine/rig2.js`: Hand greift genau, Fuß bleibt stehen).
- Je nach Szene: 3 (Staub, Regen, Schnee), 8 (Pfützen, See), 9 (Nebel, Lichtstrahlen), 10 (Gewitter), 11 (Glas, Kasten), 6 (Vorhang, Fahne, Seil als Feder).
- In `plan.md` steht je Szene eine Zeile: Szene, Nummern der Techniken, warum. Dann ein Testbild je Szene ansehen, erst danach alles rechnen.
- Zufall nur mit fester Zahl (`rnd(i)`), sonst flackert es.
