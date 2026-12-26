# „Er hat meine Schuhe“: Handmessung (Korrektur 26.12.)

Werkzeug: `film/handpruefe.js`. Spalten: Einstellung | Zeit | Hand | worin | tiefster Punkt im Bild in mm (Bild) | Punkte > 1 mm | auch außerhalb des Bilds

## Vorher (Fassung 44b1e00, jedes 12. Bild): 53 Stellen über 1 mm
```
0 | 0:00.0-0:02.0 | Mundhand | kopf | 15.7 (0) | 1610 | 15.7  <<<
2 | 0:04.5-0:06.0 | Mundhand | kopf | 14.8 (144) | 1075 | 14.8  <<<
4 | 0:07.5-0:07.5 | Greifhand | Nele rechts | 11.4 (180) | 514 | 11.4  <<<
4 | 0:07.5-0:08.0 | Nele rechts | Box | 19.8 (180) | 2877 | 19.8  <<<
4 | 0:07.5-0:07.5 | Nele rechts | Greifhand | 8.2 (180) | 226 | 8.2  <<<
4 | 0:08.0-0:08.5 | Greifhand | Aermel Nele rechts | 26.7 (192) | 3595 | 26.7  <<<
5 | 0:09.0-0:09.5 | Mundhand | kopf | 14.8 (216) | 1134 | 14.8  <<<
5 | 0:09.5-0:09.5 | Mundhand | mund0 | 2.1 (228) | 6 | 2.1  <<<
6 | 0:10.0-0:11.0 | fluesternde Hand | Boden | 40.3 (240) | 3916 | 44.8  <<<
7 | 0:11.5-0:12.5 | fluesternde Hand | Boden | 43.1 (288) | 4648 | 43.1  <<<
10 | 0:21.0-0:23.5 | Jonas | Extrude | 1.5 (552) | 46 | 1.5  <<<
11 | 0:24.0-0:26.0 | Jonas | Box | 22.5 (576) | 4616 | 22.5  <<<
12 | 0:26.5-0:27.0 | Mundhand | kopf | 14.7 (648) | 1054 | 14.7  <<<
13 | 0:27.5-0:28.5 | fluesternde Hand | Boden | 42.4 (672) | 4346 | 42.4  <<<
15 | 0:31.5-0:33.0 | Nele rechts | Netz | 1.6 (756) | 8 | 1.6  <<<
16 | 0:33.5-0:33.5 | Greifhand | Boden | 12.9 (804) | 446 | 12.9  <<<
16 | 0:33.5-0:33.5 | Greifhand | Aermel Nele links | 31.7 (804) | 7263 | 31.7  <<<
16 | 0:33.5-0:33.5 | Nele links | Boden | 9.6 (804) | 169 | 27.1  <<<
17 | 0:34.0-0:35.5 | fluesternde Hand | Boden | 42.5 (840) | 4617 | 42.5  <<<
18 | 0:36.0-0:37.0 | Nele links | Netz | 1.4 (888) | 3 | 1.4  <<<
20 | 0:39.5-0:39.5 | Mundhand | kopf | 14.7 (948) | 1060 | 14.7  <<<
21 | 0:40.0-0:41.5 | fluesternde Hand | Boden | 44.5 (960) | 4680 | 44.5  <<<
21 | 0:40.0-0:41.5 | fluesternde Hand | Handy | 4.3 (960) | 159 | 4.3  <<<
22 | 0:42.0-0:43.5 | Nele links | Handy | 4.3 (1020) | 1436 | 4.3  <<<
22 | 0:42.5-0:43.5 | Nele links | Boden | 24.9 (1032) | 1465 | 24.9  <<<
24 | 0:47.0-0:48.5 | Nele links | Boden | 21.8 (1164) | 1291 | 25.4  <<<
24 | 0:47.0-0:48.5 | Nele links | Handy | 4.3 (1152) | 1436 | 4.3  <<<
25 | 0:49.0-0:50.0 | Nele links | Boden | 25.4 (1200) | 1459 | 25.4  <<<
25 | 0:49.0-0:50.0 | Nele links | Handy | 4.3 (1176) | 1436 | 4.3  <<<
26 | 0:50.5-0:54.0 | Nele links | Handy | 4.3 (1212) | 869 | 4.3  <<<
27 | 0:54.5-0:55.0 | Mundhand | kopf | 14.7 (1308) | 1074 | 14.7  <<<
28 | 0:55.5-0:57.0 | fluesternde Hand | Boden | 44.8 (1356) | 4987 | 44.8  <<<
28 | 0:55.5-0:57.0 | fluesternde Hand | Handy | 4.2 (1368) | 166 | 4.2  <<<
33 | 1:04.5-1:05.0 | Mundhand | kopf | 14.8 (1548) | 1073 | 14.8  <<<
34 | 1:05.5-1:06.0 | Mundhand | kopf | 14.6 (1572) | 1142 | 14.6  <<<
34 | 1:06.0-1:06.0 | Mundhand | mund0 | 2.4 (1584) | 8 | 2.4  <<<
34 | 1:06.0-1:06.0 | Mundhand | mund1 | 1.3 (1584) | 1 | 1.3  <<<
35 | 1:06.5-1:07.5 | fluesternde Hand | Boden | 37.3 (1608) | 3674 | 43.5  <<<
36 | 1:08.0-1:10.5 | Mundhand | kopf | 15.7 (1632) | 1557 | 15.7  <<<
36 | 1:08.0-1:10.5 | Jonas | Boden | 40.5 (1632) | 3298 | 40.5  <<<
37 | 1:11.0-1:12.0 | Jonas | Boden | 26.1 (1704) | 2007 | 40.5  <<<
38 | 1:12.5-1:14.5 | Mundhand | kopf | 14.7 (1740) | 1074 | 14.7  <<<
39 | 1:15.0-1:16.5 | Mundhand | kopf | 14.8 (1800) | 1067 | 14.8  <<<
40 | 1:17.0-1:18.0 | Mundhand | kopf | 14.8 (1872) | 1067 | 14.8  <<<
40 | 1:17.0-1:18.0 | Greifhand | Boden | 12.9 (1872) | 729 | 12.9  <<<
40 | 1:17.0-1:18.0 | Greifhand | Aermel Nele links | 31.6 (1872) | 7033 | 31.6  <<<
40 | 1:17.0-1:18.0 | Nele links | Boden | 15.3 (1872) | 485 | 27.1  <<<
41 | 1:18.5-1:20.0 | Mundhand | kopf | 14.8 (1884) | 1067 | 14.8  <<<
41 | 1:18.5-1:20.0 | Greifhand | Boden | 4.9 (1884) | 430 | 12.9  <<<
41 | 1:18.5-1:20.0 | Greifhand | Aermel Nele links | 31.6 (1884) | 6575 | 31.6  <<<
41 | 1:18.5-1:18.5 | fluesternde Hand | Boden | 6.3 (1884) | 256 | 6.3  <<<
41 | 1:18.5-1:20.0 | Nele links | Boden | 25.9 (1884) | 483 | 27.1  <<<
43 | 1:23.0-1:25.5 | Mundhand | kopf | 15.7 (2004) | 1610 | 15.7  <<<
```
## Jetzt (jedes 2. Bild): 0 Stellen über 1 mm
```
1029 Bilder geprueft. Einstellung | Zeit | Hand | worin | im Bild tiefster Punkt mm (Bild) | Punkte > 1 mm | auch ausserhalb des Bilds mm
3 | 0:06.5-0:07.3 | FigurRight | Netz | 0.0 (168) | 0 | 106.3
3 | 0:06.5-0:07.3 | FigurLeft | Box | 0.0 (168) | 0 | 11.9
3 | 0:06.5-0:07.3 | FigurLeft | Netz | 0.0 (168) | 0 | 125.2
41 | 1:18.3-1:18.3 | fluesternde Hand | Teppichfasern (Anzahl) | 1
BESTANDEN: kein Punkt im Bild tiefer als 1 mm
```
## Schrecktöne (`film/schreckton.py pruefe`)
```
  33.43 s  Schlag   -5.2  lautestes davor  -10.4  (+5.2, Handy +5.1)  Stille davor 0.7 s   gut
  61.48 s  Schlag   -3.6  lautestes davor  -11.3  (+7.7, Handy +8.2)  Stille davor 1.0 s   gut
  82.52 s  Schlag   -2.9  lautestes davor  -12.2  (+9.4, Handy +11.0)  Stille davor 1.4 s   gut
gesamt -15.0 LUFS, Spitze -1.4 dB
bestanden
```
Standbilder (freezedetect -60 dB, 0,4 s): keine.
