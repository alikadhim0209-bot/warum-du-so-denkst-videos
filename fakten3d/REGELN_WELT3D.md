# 3D-Welten wie im Film

Feste Regel seit 27.12.2026. Gilt für neue Videos, fertige werden dafür nicht neu gebaut.

**Kern:** „Mach es schöner“ reicht nie. Vor dem Bauen für jede Szene festlegen, welche der 12 Techniken sie braucht, und genau diese einbauen. Gilt für neue Videos, in Blender und Three.js. Ergänzt `REGELN_PHYSIK.md` und `REGELN_NATUERLICH.md`. Bei 2D, Stickman und echten Aufnahmen nur nehmen, was passt.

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

## Was die Engine hier schon kann
- 12 Hände und Füße über Zielpunkte: `Mensch.hand`, `Mensch.fuss`. 4 und 5 Stoffe mit feinen Rillen: `stoff(name)`. 7 viele Stücke: `b.viele(...)`, Größe, Drehung und Farbe über die Nummer mischen. 3 Staub: `b.staubwolke(...)`. 8 Wasser: `wasser(...)`.
- Fehlt eine Technik (6 Stoff im Wind, 9 Nebel, 10 Blitz, 11 Zerbrechen), dann im eigenen Film bauen, immer mit festem Zufall und nur von der Zeit `t` abhängig, damit nichts flackert.
