# Aufnahme vorbereitet: fünf Kurzgeschichten (noch nichts aufgenommen)

Stimmen nur aus `audio/elevenlabs/stimmen.json`, ohne Dana. Regiehinweise: `<folge>/regie.txt`, je Zeile höchstens einer, ruhige Erzählzeilen haben keinen. Aufruftexte je Film: `python3 engine/regie_prompts.py <folge> prompts ohne-pausen` → `build/<folge>/prompts.json`. Pausen kommen im Schnitt aus `script.txt`.

„Text“ sind nur die gesprochenen Zeichen. „Aufruf“ ist der Text mit Hinweisen und Zeilenumbrüchen, danach wird abgerechnet. Jede Zeile wird genau einmal aufgenommen.

## Opas Wecker klingelt JEDE NACHT um 3:12 Uhr

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 14 | 983 | 1052 |
| OPA | Cornelius | 1 | 34 | 44 |
| LOK | Hobbs | 2 | 84 | 109 |
| **zusammen** | | 17 | **1101** | **1205** |

## Er sucht nur den AUSGANG. Um 12 Uhr ist er VERHEIRATET.

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 14 | 866 | 921 |
| KRUSE | Christian | 3 | 43 | 71 |
| RAETIN | Irene | 1 | 19 | 27 |
| BEAMTER | Willy Lübke | 1 | 27 | 37 |
| FRAU | Maria | 1 | 52 | 63 |
| KIND | Quirky | 1 | 23 | 33 |
| **zusammen** | | 21 | **1030** | **1152** |

## Dieser Bäcker VERBRENNT jeden Morgen ein Brot

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 13 | 887 | 959 |
| BAECKER | Dieter | 2 | 33 | 51 |
| NELE | Merle | 2 | 33 | 51 |
| FRAU | Irene | 1 | 28 | 38 |
| FISCHER | Hobbs | 1 | 39 | 51 |
| **zusammen** | | 19 | **1020** | **1150** |

## Er muss IMMER nachsitzen. Der Grund steht im Klassenbuch.

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 13 | 799 | 855 |
| MILO | Ben | 2 | 49 | 70 |
| VOSS | Volker | 5 | 95 | 142 |
| DIREKTORIN | Irene | 2 | 40 | 57 |
| JONAS | Quirky | 1 | 21 | 30 |
| **zusammen** | | 23 | **1004** | **1154** |

## 214 Beschwerden über EINEN Bus

| Rolle | Stimme | Zeilen | Text | Aufruf |
|---|---|---|---|---|
| N | Enno | 12 | 828 | 890 |
| CHEF | Volker | 1 | 26 | 37 |
| ALMA | Irene | 2 | 143 | 168 |
| **zusammen** | | 15 | **997** | **1095** |

## Je Stimme, alle fünf Filme

| Stimme | Text | Aufruf |
|---|---|---|
| Enno | 4363 | 4677 |
| Irene | 230 | 290 |
| Volker | 121 | 179 |
| Hobbs | 123 | 160 |
| Christian | 43 | 71 |
| Ben | 49 | 70 |
| Maria | 52 | 63 |
| Quirky | 44 | 63 |
| Dieter | 33 | 51 |
| Merle | 33 | 51 |
| Cornelius | 34 | 44 |
| Willy Lübke | 27 | 37 |
| **zusammen** | **5152** | **5756** |

## Vorschlag: 16 Aufrufe

Enno je Film ein Aufruf (5). Alle anderen Stimmen je ein Aufruf über alle Filme, damit auch kurze Rollen Anlauf haben (11). Reihenfolge der Zeilen im Aufruf:

**Cornelius**: wecker.4

```
[deadpan] Schön. Weiß die Schranke das auch?
```

**Hobbs**: wecker.11 · wecker.15 · brot.16

```
[alarmed] Wo ist der Alte? Da stimmt was nicht!
[embarrassed] Sie waren nicht da. Ich hab mir Sorgen gemacht.
[exhausted] Puh. Heute habt ihr's aber übertrieben.
```

**Christian**: ausgang.7 · ausgang.13 · ausgang.21

```
[timid] Geht's hier raus?
[shouting] Ja! Raus!
[flat] Tür zu. Es zieht.
```

**Irene**: ausgang.3 · brot.7 · milo.15 · milo.17 · bus.9 · bus.10

```
[stern] Wer ist noch dafür?
[worried] Warum riecht es heute nicht?
[stern] Herr Voss. Das hat Folgen.
[stern] Da fehlt Salz.
[old, friendly] Ihr Bus fährt jetzt so schnell vorbei. Ich bin fünfundneunzig. Ich brauche zwei Minuten bis zum Fenster.
[quiet] Ich stehe sonst für niemanden mehr auf.
```

**Willy Lübke**: ausgang.12

```
[beaming] Da sind Sie ja! Wollen Sie?
```

**Maria**: ausgang.17

```
[whispers] Entschuldigung. Wissen Sie, wo hier der Ausgang ist?
```

**Quirky**: ausgang.20 · milo.20

```
[excited] Papa! Hier geht's raus!
[solemn] Ich hab auch gelacht.
```

**Dieter**: brot.3 · brot.18

```
[calm] Noch nicht genug.
[worried] Nele. Es raucht.
```

**Merle**: brot.2 · brot.19

```
[alarmed] Chef! Es raucht!
[calm] Noch nicht genug.
```

**Ben**: milo.11 · milo.18

```
[deadpan] Doch. Es ist angebrannt.
[deadpan] Sag ich ihm seit Oktober.
```

**Volker**: milo.3 · milo.5 · milo.7 · milo.10 · milo.21 · bus.6

```
[stern] Nachsitzen.
[stern] Nachsitzen.
[formal] Alles Gute, Milo. Nachsitzen.
[caught] Es ist nicht, wonach es aussieht.
[softer] Nachsitzen.
[outraged] Zwei Minuten! Fürs Winken!
```
