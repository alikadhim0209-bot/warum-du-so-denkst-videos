# Aufnahme vorbereitet: fünf Kurzgeschichten (noch nichts aufgenommen)

Stimmen nur aus `audio/elevenlabs/stimmen.json`, ohne Dana. Je Film hat jede Rolle eine eigene Stimme. Regiehinweise: `<folge>/regie.txt`. Aufruftexte baut `python3 engine/regie_prompts.py <folge> prompts`.

„Text“ sind nur die gesprochenen Zeichen. „Aufruf“ ist der ganze Text mit Regiehinweisen und Pausen, danach wird abgerechnet. Den Preis vorher mit `estimate_only` abfragen.

## Opas Wecker klingelt JEDE NACHT um 3:12 Uhr

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 14 | 983 | 1458 |
| OPA | Cornelius | 1 | 34 | 65 |
| LOK | Hobbs | 2 | 84 | 167 |
| **zusammen** | | 17 | **1101** | **1690** |

## Er sucht nur den AUSGANG. Um 12 Uhr ist er VERHEIRATET.

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 14 | 866 | 1312 |
| KRUSE | Christian | 3 | 43 | 162 |
| RAETIN | Irene | 1 | 19 | 58 |
| BEAMTER | Willy Lübke | 1 | 27 | 67 |
| FRAU | Maria | 1 | 52 | 107 |
| KIND | Quirky | 1 | 23 | 72 |
| **zusammen** | | 21 | **1030** | **1778** |

## Dieser Bäcker VERBRENNT jeden Morgen ein Brot

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 13 | 887 | 1381 |
| BAECKER | Dieter | 2 | 33 | 120 |
| NELE | Merle | 2 | 33 | 129 |
| FRAU | Irene | 1 | 28 | 64 |
| FISCHER | Hobbs | 1 | 39 | 90 |
| **zusammen** | | 19 | **1020** | **1784** |

## Er muss IMMER nachsitzen. Der Grund steht im Klassenbuch.

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 13 | 799 | 1283 |
| MILO | Ben | 2 | 49 | 138 |
| VOSS | Volker | 5 | 95 | 294 |
| DIREKTORIN | Irene | 2 | 40 | 120 |
| JONAS | Quirky | 1 | 21 | 62 |
| **zusammen** | | 23 | **1004** | **1897** |

## 214 Beschwerden über EINEN Bus

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 12 | 828 | 1241 |
| CHEF | Volker | 1 | 26 | 62 |
| ALMA | Irene | 2 | 143 | 266 |
| **zusammen** | | 15 | **997** | **1569** |

## Je Stimme, alle fünf Filme

| Stimme | Text | Aufruf |
|---|---|---|
| Enno | 4363 | 6675 |
| Irene | 230 | 508 |
| Volker | 121 | 356 |
| Hobbs | 123 | 257 |
| Christian | 43 | 162 |
| Ben | 49 | 138 |
| Quirky | 44 | 134 |
| Merle | 33 | 129 |
| Dieter | 33 | 120 |
| Maria | 52 | 107 |
| Willy Lübke | 27 | 67 |
| Cornelius | 34 | 65 |
| **zusammen** | **5152** | **8718** |

**Vor der Aufnahme beachten:** Kurze Rollen (Kind, Jonas, Frau, Fischer) haben nur eine Zeile, das klingt oft zufällig. Lieber je zwei Versionen in einem Aufruf als später neu. Ben ist sonst die Hauptfigur DU der langen Folgen, hier spricht er Milo.
