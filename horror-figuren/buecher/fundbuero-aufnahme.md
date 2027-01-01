# Aufnahmeliste `fundbuero`

## ZUERST LESEN: Film geht NUR GANZ raus (Ali, 1.1.2027, alle Kanäle)
„Mach mal die langen Videos nicht mehr in kleinen Teilen und Shorts, die bekommen immer wenig Klicks“. Also keine drei Teile, keine Ausschnitte, keine Teil-Texte. Was in Buch und Texten zu Teilen steht, gilt nicht mehr.

## ZUERST LESEN: Neue erste Sätze (31.12.2026, vom Büro bestätigt)
Vor der Aufnahme eintragen in: Buch, diese Liste samt JSON, Untertitel. Zeichenzahl neu zählen. Sonst wird der alte Satz aufgenommen. Grund: Watchtime-Regel 29.
- Bild 2, Erzählstimme. Alt: „Ein Mann beschreibt einen Ring. Nele trägt ihn noch am Finger.“
- **Neu: „Ein Mann will einen Ring abholen. Nele trägt ihn noch am Finger.“**

**Noch nichts aufgenommen, nichts erzeugt. Erst nach der Freigabe.** Alles steht genauso maschinenlesbar in `fundbuero-aufnahme.json`.

## Stimmen (Vorschlag, nur nach der Beschreibung ausgesucht, nicht angehört)
| Rolle | Stimme | voice_id | Warum | Ersatz |
|---|---|---|---|---|
| Nele, Erzählstimme, der Fremde mit Neles Stimme, Schrei | **Louisa v2** | `1iF3vHdwHKuVKSPDK23Z` | erwachsen, warm, gefühlvoll, Standarddeutsch. Eine Stimme für alles, das ist der letzte Kniff des Films | Leonie `uvysWDLbKpA4XvpD3GI6` |
| Der Fremde | **Thomas Schendel** | `Fghah4fztZORbiKfIGAs` | tief, von streng bis beruhigend, wirkt höflich und gefährlich | Alexander `kkJxCnlRCckmfFvzDW5Q` |
| Ruth (nur am Telefon) | **Ramona - Calm & Soothing Voice** | `yUy9CCX9brt8aPVvIWy3` | erfahrene Schauspielerin, ruhig, hörbar älter als Nele | Leonie `uvysWDLbKpA4XvpD3GI6`, falls sie nicht schon Nele spricht |

Vor der Aufnahme die drei kostenlosen Hörproben anhören. Passt Louisa nicht für Angst und Schrei, zuerst dort tauschen.

## Reihenfolge, alles in einem Zug
Modell `eleven_v4`, ein neuer Flow `fundbuero`, jedes Stück **einmal** (`generations_count: 1`). Regieangaben in eckigen Klammern bleiben stehen, eine je Satz. Zusammen rund **4400 Zeichen** Sprache.
1. Schrei zuerst: Klingt er nicht echt oder nicht nach Nele, **anhalten und melden**, bevor der Rest aufgenommen wird.
2. Die 11 Sprechstücke unten, in dieser Reihenfolge. Leerzeile zwischen den Zeilen lassen, dort wird später geschnitten.
3. Die 5 Geräusche.
4. Alles sofort herunterladen und sichern, dann mit eigener Spracherkennung Wort für Wort gegen das Buch prüfen, Lautzeiten messen und `film/stimme/fundbuero.json` schreiben. Der Film richtet sich danach von selbst.

## 1. Schrei
**`fundbuero-schrei`** · Louisa v2 · Bild 106, 3 bis 4 s · `[screams in terror] Aaaaaaah! Neeeeein!`
Beginnt ohne Anlauf, reißt am Ende ab. Er darf nicht nach Film klingen, sondern nach Nele.

## 2. Sprache

### `fundbuero-erz` · Louisa v2 · 10 Zeilen, 659 Zeichen
Ruhig, freundlich, fast heiter. Spricht über Nele wie über eine Fremde.

| Zeile | Bild | Text |
|---|---|---|
| Z1 | 2 | Ein Mann beschreibt einen Ring. Nele trägt ihn noch am Finger. |
| Z6 | 7 | Nachtschalter im Fundbüro, tief unter dem Hauptbahnhof. In drei Minuten ist morgen. |
| Z21 | 25 | Nele ist ein höflicher Mensch. Das ist ihr Problem. |
| Z30 | 32 | Einer von beiden lügt, denkt Nele. |
| Z32 | 38 | Vorn wartet ein Fremder auf einen Ring, den Nele noch trägt. Hinten klopft ihre Kollegin. |
| Z35 | 42 | Vierzigtausend Dinge liegen hier unten. Jedes hat jemand verloren. |
| Z64 | 72 | Seit elf Jahren sitzt dieser Ring fest. Jetzt rutscht er. |
| Z68 | 77 | Vor dem Tresen muss er höflich bitten. Dahinter nicht. Diesmal hat Nele zuerst gebeten. |
| Z84 | 91 | Nele stempelt alles ab. Die Hände, den Hut, den Mantel, die Schuhe. |
| Z86 | 94 | Null Uhr einundzwanzig. Der Ring ist noch da. |

### `fundbuero-nele-1` · Louisa v2 · 10 Zeilen, 457 Zeichen
Natürlich, erst freundlich, dann ängstlich, in Teil 3 fest.

| Zeile | Bild | Text |
|---|---|---|
| Z3 | 5 | [hesitant] Und wann haben Sie ihn verloren? |
| Z7 | 8 | [nervous laugh] Das ist ein Scherz, oder? |
| Z9 | 9 | Der Ring geht seit elf Jahren nicht ab. Den Kratzer kenne nur ich. |
| Z12 | 13 | [quietly] Ihre Hände. Die passen nicht zusammen. |
| Z14 | 15 | [firmly] Ich habe nichts verloren. Und ich unterschreibe nichts. |
| Z17 | 19 | [calling] Hallo! Ihr Schirm! |
| Z19 | 23 | Ich rufe jetzt den Wachdienst. |
| Z23 | 28 | [whispers] Ruth? Ich dachte, du bist krank. |
| Z25 | 29 | [whispers] Er kennt meinen Ring. Sogar den Kratzer. |
| Z29 | 32 | Wo? Hier ist doch keiner. |

### `fundbuero-nele-2` · Louisa v2 · 11 Zeilen, 389 Zeichen
Natürlich, erst freundlich, dann ängstlich, in Teil 3 fest.

| Zeile | Bild | Text |
|---|---|---|
| Z36 | 45 | [whispers] Ruth? Hier ist ja niemand. |
| Z41 | 50 | [whispers] Seine linke Hand. Das ist deine. |
| Z42 | 51 | Und was will er mit meinem Ring? |
| Z44 | 52 | [horrified] Da steht mein Name. |
| Z47 | 55 | Wo komm ich hier raus? |
| Z52 | 60 | [quietly] Was wollen Sie noch von mir? |
| Z54 | 63 | [whispers] Meine Stimme? |
| Z56 | 64 | Und was wird dann aus mir? |
| Z61 | 69 | [automatic, friendly] Bitte … |
| Z65 | 73 | [calmly] Gelten Ihre Regeln auch für Sie? |
| Z67 | 74 | [politely] Dann geben Sie mir bitte Ihre Hand. |

### `fundbuero-nele-3` · Louisa v2 · 11 Zeilen, 384 Zeichen
Natürlich, erst freundlich, dann ängstlich, in Teil 3 fest.

| Zeile | Bild | Text |
|---|---|---|
| Z69 | 78 | [shaky] Gehört die Ihnen? |
| Z71 | 79 | [firmly] Dann ist sie eine Fundsache. |
| Z72 | 80 | Und die andere? |
| Z74 | 82 | Das braune Auge? |
| Z76 | 82 | Das blaue? |
| Z79 | 83 | [coldly] Das ist mein Beruf. |
| Z80 | 84 | [quietly] Was an Ihnen gehört eigentlich Ihnen? |
| Z82 | 86 | Dann sind Sie eine Fundsache. Geben Sie sich bitte ab. |
| Z85 | 93 | [softly] Die kriegst du zurück, Ruth. |
| Z87 | 94 | [exhales, relieved] So. Abgegeben. |
| Z89 | 95 | [relieved] Besser. Er hängt hier im Regal. Alles beschriftet. |

### `fundbuero-fremder-1` · Thomas Schendel · 13 Zeilen, 666 Zeichen
Immer höflich, nie laut, nie eilig. Die Stimme ist schon ein wenig abgenutzt.

| Zeile | Bild | Text |
|---|---|---|
| Z2 | 3 | [politely] Silber, mit einem blauen Stein. Innen ein Kratzer, klein wie ein Reiskorn. |
| Z4 | 6 | [politely] Ich? Gar nicht. |
| Z5 | 6 | Sie. Morgen früh, um null Uhr zweiundzwanzig. |
| Z8 | 8 | Ich scherze nie. Ich hole nur ab. |
| Z10 | 10 | [softly] Noch sitzt er fest. |
| Z11 | 11 | Ich habe alles schon ausgefüllt. Es fehlt nur Ihre Unterschrift. |
| Z13 | 14 | [pleased] Nein. Die linke ist noch fast neu. |
| Z15 | 16 | [politely] Was verloren ist, darf ich nehmen. Den Rest muss man mir geben. |
| Z16 | 17 | [calmly] Sie glauben mir nicht. Dort drüben verliert gleich jemand einen Schirm. |
| Z18 | 22 | [politely] Auf die Sekunde. |
| Z20 | 24 | [politely] Nur zu. Aber man sagt sich doch erst Guten Abend. |
| Z28 | 31 | Da hinten steht niemand. Frau Adler ist hier vorn. |
| Z31 | 36 | [softly] Jetzt ist morgen. |

### `fundbuero-fremder-2` · Thomas Schendel · 11 Zeilen, 603 Zeichen
Immer höflich, nie laut, nie eilig. Die Stimme ist schon ein wenig abgenutzt.

| Zeile | Bild | Text |
|---|---|---|
| Z34 | 40 | [politely] Gehen Sie ruhig. Ich darf ja nicht hinter den Tresen. |
| Z50 | 57 | [calling politely] Frau Winter? Ich hätte noch eine Bitte. |
| Z51 | 59 | [hoarse] Verzeihung. Diese Stimme ist fast aufgebraucht. Sie hat einem Schaffner gehört. |
| Z53 | 61 | [softly] Ihre Stimme. |
| Z55 | 63 | Einen Ring kann man verlieren. Eine Stimme muss man mir geben. |
| Z57 | 64 | [gently] Sie werden ruhiger. |
| Z58 | 65 | [admiring] Ihre ist so freundlich. Damit macht mir jeder die Tür auf. |
| Z59 | 66 | [friendly] Sagen Sie einfach: Bitte schön. Das sagen Sie doch hundertmal am Tag. |
| Z60 | 68 | [warmly] Nun gut. Dann danke für Ihre Geduld. |
| Z63 | 71 | [hoarse, delighted] Fast. |
| Z66 | 73 | Selbstverständlich. Regeln gelten für alle. |

### `fundbuero-fremder-3` · Thomas Schendel · 8 Zeilen, 242 Zeichen
Immer höflich, nie laut, nie eilig. Die Stimme ist schon ein wenig abgenutzt.

| Zeile | Bild | Text |
|---|---|---|
| Z70 | 78 | Nein. Die gehört Frau Adler. |
| Z73 | 80 | Die gehörte einem Uhrmacher. |
| Z75 | 82 | Einem Lokführer. |
| Z77 | 82 | Auch Frau Adler. |
| Z78 | 83 | [politely] Sie sind sehr gründlich. |
| Z81 | 85 | [very quietly] Nichts. |
| Z83 | 87 | [warmly] Sehr gern. |
| Z92 | 102 | [politely] Null Uhr zweiundzwanzig. Sie haben da etwas verloren. |

### `fundbuero-ruth-1` · Ramona - Calm & Soothing Voice · 4 Zeilen, 192 Zeichen
Müde und nah. Der Telefonklang kommt erst in der Mischung dazu, sauber aufnehmen.

| Zeile | Bild | Text |
|---|---|---|
| Z22 | 27 | [whispers] Nele. Gib ihm nicht die Hand. |
| Z24 | 28 | [urgent] Ich bin nicht krank. Ich bin hinten im Lager. |
| Z26 | 29 | Er weiß immer vorher, was wir verlieren. |
| Z27 | 30 | Er bittet nur. Aber was du ihm gibst, das behält er. |

### `fundbuero-ruth-2` · Ramona - Calm & Soothing Voice · 10 Zeilen, 541 Zeichen
Müde und nah. Der Telefonklang kommt erst in der Mischung dazu, sauber aufnehmen.

| Zeile | Bild | Text |
|---|---|---|
| Z33 | 39 | [urgent] Das bin ich! Komm nach hinten, Nele! |
| Z37 | 46 | [softly] Doch. Mehr ist von mir nicht übrig. |
| Z38 | 47 | Erst wollte er nur meine Brille. Ich war höflich. |
| Z39 | 48 | Am nächsten Abend sah er mich mit meinem eigenen Auge an. |
| Z40 | 49 | Dann gab ich ihm die Handschuhe. Er behält nur, was dazugehört. |
| Z43 | 51 | Deine Hand. |
| Z45 | 53 | [ashamed] Das Schild hab ich geschrieben. Er hat so nett gefragt. |
| Z46 | 54 | Er holt uns ab, Nele. Stück für Stück. Nur meine Stimme hab ich ihm nicht gegeben. |
| Z48 | 55 | Nur vorn. An ihm vorbei. |
| Z49 | 56 | [slowly] Vor dem Tresen muss er bitten. Dahinter nicht mehr. Lass ihn niemals rein. |

### `fundbuero-ruth-3` · Ramona - Calm & Soothing Voice · 3 Zeilen, 75 Zeichen
Müde und nah. Der Telefonklang kommt erst in der Mischung dazu, sauber aufnehmen.

| Zeile | Bild | Text |
|---|---|---|
| Z88 | 95 | [whispers] Ist er weg? |
| Z90 | 97 | [very quietly] Nele. |
| Z91 | 98 | Auf welcher Seite vom Tresen? |

### `fundbuero-fremder-nele` · Louisa v2 · 3 Zeilen, 153 Zeichen
Dieselbe Stimme wie Nele, aber zu glatt und zu ruhig. Kein Atem davor.

| Zeile | Bild | Text |
|---|---|---|
| Z62 | 70 | [friendly] … schön. |
| Z93 | 104 | [calm, friendly] Meine neue Stimme kennen Sie schon. Sie hat Ihnen alles erzählt. |
| Z94 | 105 | [softly] Nur geschrien habe ich damit noch nicht. |

## 3. Geräusche (`eleven_text_to_sound_v3`, je einmal)
| Datei | Wo | s | Eingabe |
|---|---|---|---|
| `uhr_einzeln` | Bild 7, 34, 73, 102 | 0.8 | `Single split-flap station clock digit flipping over once, dry plastic flap clack with a tiny metal hinge click, very close, dry room, no music, no voices` |
| `uhr_ratternd` | Bild 34 | 2 | `Old railway split-flap display changing four digits one after the other, fast rattling plastic flaps, last flap lands with a clear clack, close, slight tiled hall echo, no music, no voices` |
| `ring_rollt` | Bild 101 | 3.5 | `Small thin silver ring dropped on a stone tile floor from waist height, one bright ping, three quick smaller bounces, then rolls away on its edge with a fine thin ringing and tips over against leather with a soft tick, extremely quiet room, very close, no music, no voices` |
| `zettel_laut` | Bild 88, 96, 105, 106 | 4 | `Hundreds of small dry stiff paper tags rustling at once like a swarm of insects, starting suddenly, moving around the listener, brittle and sharp, no wind, no music, no voices` |
| `zettel_atem` | ganzer Film, leise | 6 | `Very quiet slow breathing made only of dry paper tags rustling, in and out, inside a heavy coat, very close, no voice, no wind, no music` |
