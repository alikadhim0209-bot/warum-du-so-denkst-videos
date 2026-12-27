# Stimmen vom 25.12.: Hinweise für die Film-Chats

Jede Rolle ist genau einmal mit ElevenLabs aufgenommen. **Nichts neu aufnehmen.** Besetzung: `besetzung.json`.

## tunnel (345 s Sprache)

Alle 96 Zeilen sind da, 7 Aufnahmen, keine wiederholt oder nachgesprochen. Credits laut Kostenangabe je Aufnahme. ElevenLabs-Flow 'tunnel': m6o7YHatID5BEu6BLYyO. Laengen mit den stummen Stellen aus dem Buch: ganzer Film 7:44; Teil 1 2:35, Teil 2 2:26 (je mit 1,6 s 'Teil folgt'), Teil 3 2:47 (mit 3 s Schlusstafel).

BITTE BEACHTEN:
1) DRINGEND: Die Platte ist voll (zuletzt 31 MB frei). Der erste plan.py-Lauf brach deshalb ab. Der zweite lief durch, mit den Tonspuren im Arbeitsspeicher; danach geloescht. Im Testordner stimmtest/tunnel/plan/ liegt nur plan.json. Die WAV-Spuren muessen neu erzeugt werden, das braucht rund 300 MB.
2) Fuer Erzaehler, Du und Vertreter lieferte ElevenLabs keine Wortzeiten. Sie stammen aus faster-whisper, mit dem Buchtext abgeglichen und an den Zeilengrenzen auf die gemessene Stille gerueckt. Einzelne Woerter koennen leicht daneben liegen (Untertitel, Lippen). Oma, Fahrer und Ansage haben die Zeiten von ElevenLabs.
3) Bitte anhoeren: O7 'Nicht streiten, Kinder' versteht whisper jedes Mal als 'streiken'. Im Klangbild ist das t nur schwach, wohl verschluckt; ein Fehler ist nicht bewiesen, deshalb nicht neu aufgenommen. D4 'verzaehlt' wurde teils als 'erzaehlt' erkannt. Sonst nur harmlose Hoerfehler der Erkennung.
4) Der Erzaehler wurde in 2 Stuecken aufgenommen und zu einer Datei tunnel-erz verbunden, weil plan.py zwei Rollen mit gleichem Anfangsbuchstaben verwechselt. Originale: /home/user/Claude-AI/stimmen/tunnel-erz-original1.mp3 und -original2.mp3.
5) Fahrer: F0 bis F6 brauchen noch den Lautsprecherfilter in ton-tunnel.py (noch nicht angelegt), F7 bis F9 bleiben klar. plan.py kann nur einen Filter je Rolle; steht als Hinweis in /home/user/warum-du-so-denkst-videos/horror-figuren/film/tunnel.py.

## gaestebuch (357 s Sprache)

Alle 99 Zeilen sind aufgenommen, keine Aufnahme wurde wiederholt, nichts nachgesprochen (7 Aufnahmen, Flow vYSWrTXALQE0DVBueJ0k; daneben steht ein leerer Flow 237lHP2jsxs5OFrUg7Bm aus einer kostenlosen Preisabfrage).

Bitte einmal anhoeren: Carla Zeile 7, das gefluesterte 'Wem?' (Taste C7 in plan.json). Einzeln versteht die Spracherkennung es nicht ('Fem', 'See him'), im Zusammenhang schon ('Wem? Hallo? Wer ist da?'). Kein sicherer Fehler, deshalb nicht neu aufgenommen. 'Fass den Schnee an' wurde teils als 'Fast' erkannt, in anderen Ausschnitten derselben Aufnahmen richtig. Alle uebrigen Zeilen stimmen mit dem Buch ueberein.

Wortzeiten: ElevenLabs lieferte sie nur fuer Postbote und Stimme im Ofen. Fuer Erzaehler, Carla und Ida stammen sie aus faster-whisper, Zeilengrenzen auf die Pausen gesetzt. Von Hand gesetzt sind Carla 6 und 7 und Erzaehler 13 (dreimal 'Zweiter Januar'). Bei Ida 1 und Carla 22 beginnt das erste Wort schon mit dem Lachen, Untertitel dort also etwas frueh.

Dateien: Der Erzaehler liegt als erz1, erz2, erz3 (Originale) und zusaetzlich zusammengesetzt als gaestebuch-erz; das Geruest nutzt nur erz, weil plan.py die Zeilen nach dem ersten Buchstaben der Rolle benennt und erz1 bis erz3 sich ueberschreiben wuerden. Die Stimme im Ofen ist so zusammengesetzt, dass 'Fass den Schnee an' jedes Mal dieselbe Aufnahme ist, wie im Buch verlangt.

plan.py lief ohne Fehler: 404 s mit 0,45 s Pause je Zeile und 3 s Nachlauf. Laenge der Teile (reine Sprache / mit 0,45 s Pausen / Ziel im Buch): Teil 1 122,1 / 138,8 / 170 s; Teil 2 109,5 / 123,9 / 168 s; Teil 3 124,9 / 138,4 / 174 s. Fuer Bildpausen bleiben also rund 31, 44 und 36 s, alle Teile passen unter 2:55. Die Bildpausen und EXTRA sind im Geruest noch nicht gesetzt.

Geruest: /home/user/warum-du-so-denkst-videos/horror-figuren/film/gaestebuch.py (Schnittstellen in TEILE), Probelauf: stimmtest/gaestebuch/

## nachtwache (348 s Sprache)

Alle 106 Zeilen sind da, per Spracherkennung (small) gegen das Buch geprüft. Ein Flow: ifmHbN2axk8Sncxmca6l. plan.py läuft durch: 398,4 s mit 0,45 s Pausen und 3 s Nachlauf, ohne stumme Bildstellen. Ausgabe in stimmtest/nachtwache.

1) Nachgesprochen: Radke sagte in Szene 18 'die Neue' statt 'der Neue'. Nur diese Zeile wurde einmal neu aufgenommen (37 Credits, in den 3716 enthalten) und eingesetzt.

2) Wortzeiten: ElevenLabs lieferte sie nur für die kurzen Aufnahmen (Hanne, Neuer, Nachsprechzeile), nicht für die langen. Deshalb wurden alle Wortzeiten einheitlich mit dem Lautmessprogramm (MFA) aus Ton und Buchtext gemessen. Bei Hanne passen sie zu den ElevenLabs-Zeiten.

3) Dateien weichen von der Rollenliste ab: Der Erzähler wurde in 3 Stücken aufgenommen und zu nachtwache-erz zusammengefügt, weil plan.py sonst gleiche Zeilenschlüssel überschreibt. Wegen eigener Klangfilter sind außerdem abgetrennt: funk (Radke am Funkgerät, 9 Zeilen), durchsage (Hanne im Lautsprecher, 3 Zeilen), ansage (Tonis Schlussdurchsage, 1 Zeile). Rollen also: erz, toni, ansage, radke, funk, hanne, durchsage, neuer. Die unveränderten Originale liegen in /home/user/Claude-AI/stimmen/nachtwache-original/.

4) Teillängen, gerechnet mit den stummen Stellen aus dem Buch: Teil 1 rund 2:46, Teil 2 rund 2:35, Teil 3 rund 2:45, zusammen rund 8:06 (Plan 8:29). Alle unter 2:55, Kürzen ist nicht nötig. Reine Sprache mit Pausen: 2:22 / 2:03 / 2:10.

5) Einmal anhören: Die Erkennung hört 'knüpft' statt 'knöpft' (Szene 15) und 'ruft Radke' statt 'ruf Radke' (Toni Szene 9, teils auch Hanne). Das halte ich für undeutliche Aussprache oder Hörfehler der Erkennung und habe es nicht nachgesprochen. Betonung und Stimmung habe ich nicht mit dem Ohr geprüft.

6) Das Gerüst /home/user/warum-du-so-denkst-videos/horror-figuren/film/nachtwache.py hat überall 0,45 s Pause und noch keine stummen Bildstellen. Die setzt der Film-Chat.

## stausee (348 s Sprache)

Alle 88 Zeilen sind aufgenommen (erz 39, merle 19, henning 11, funk 11, arne 8), nichts musste nachgesprochen werden. Whisper hat jede Zeile gefunden.

Credits: 3651 laut Startmeldungen. Die Statusabfrage nennt zusammen rund 3610, weil sie Arne mit 191 statt 233 ausweist.

1) LAENGE: Der Film ist kuerzer als im Buch, wenn keine Bildstellen dazukommen. plan.py ergibt mit 0,45 s Pause je Zeile und 3 s Nachlauf 390,4 s (6:30), das Buch plant 8:27. Die drei Teile (Sprache plus Pausen, ohne Schlusstafeln):
- Teil 1: 126,8 s (Buch 2:46), davon Sprache 114,2 s
- Teil 2: 135,0 s (Buch 2:49), davon Sprache 119,7 s
- Teil 3: 125,5 s (Buch 2:52), davon Sprache 113,8 s
Fuer die Buchlaenge muss der Film-Chat je Teil rund 34 bis 47 s stumme Bildstellen und laengere Pausen einsetzen. EXTRA ist noch leer.

2) WORTZEITEN DER ERZAEHLERIN: ElevenLabs hat fuer die drei langen Erzaehlaufnahmen keine Wortzeiten mitgeliefert. Sie stammen aus Whisper, sind an den Buchtext angeglichen und an Satzenden auf die echte Stille gelegt. Gegenprobe an merle: typisch 0,04 bis 0,1 s Abweichung, bei jedem zehnten Wort um 0,2 s und mehr (Ausreisser 1,6 s, wo Whisper dort eine Zeile ausgelassen hatte). Lippen der Erzaehlerin beim Bauen kurz pruefen. Die uebrigen Rollen haben die Originalzeiten.

3) ABWEICHUNG BEI DEN DATEIEN: Die Erzaehlung wurde in drei Stuecken aufgenommen, aber zu einer Datei stausee-erz.mp3/.json zusammengesetzt (neu als mp3 kodiert, 192k). Grund: plan.py bildet Zeilennamen nur aus dem Anfangsbuchstaben der Rolle, erz, erz2 und erz3 haetten sich gegenseitig ueberschrieben. Die Originale liegen als stausee-erz-roh1 bis roh3.mp3 in /home/user/Claude-AI/stimmen/.

4) Zwei Sprechanweisungen stehen nicht im Buch, ich habe sie ergaenzt, damit Fluestern und Weinen nicht in die naechste Zeile ziehen: [nervous] bei 'Steh mal auf, Arne.' und [slowly] bei 'Henning. Wo ist das Wasser?'.

5) Arnes 'Da bist du ja' aus allen Fenstern (arne 7) ist nur einmal aufgenommen, das Vervielfachen muss beim Ton passieren. Whisper hoert bei arne 1 'macht die Tuer zu' statt 'Mach die Tuer zu', klanglich kaum zu unterscheiden, daher nicht nachgesprochen. Gehoert hat die Aufnahmen noch niemand, geprueft ist nur der Text.

Geruest: /home/user/warum-du-so-denkst-videos/horror-figuren/film/stausee.py (mit Szenenmarken und TEILE). Testlauf: stimmtest/stausee/plan.json.

## unterbett (63 s Sprache)

Alle 19 Zeilen vollständig, Zeitplan läuft (74,2 s mit Standardpausen). Rollen: erz, jonas, fluestern. ElevenLabs lieferte für den langen Erzählertext keine Wortzeiten. Sie stammen aus faster-whisper, abgeglichen mit dem Buchtext (wie bei fenster-erz).

## dachluke (79 s Sprache)

Alle 20 Zeilen da, Zeitplan läuft (90,9 s). BITTE ANHÖREN: Du-Zeile 1 'Der Ast hat Finger.' ist geflüstert und verschliffen, die Spracherkennung hört jedes Mal 'Astertfinger'. Die ElevenLabs-Wortzeiten enthalten alle Wörter, ein Fehler ist nicht nachgewiesen, deshalb nicht nachgesprochen (würde rund 20 Credits kosten). Wortzeiten des Erzählers aus faster-whisper, weil ElevenLabs keine geliefert hat. Der Telefonfilter ist noch nicht gesetzt, er hängt vom Bild ab; Hinweis steht oben in dachluke.py.

## familienwort (64 s Sprache)

Keine. Alle 22 Zeilen vollständig, Zeitplan läuft (76,4 s). Rollen: erz, du, vorn, hinten.

## schacht (70 s Sprache)

Alle 18 Zeilen da, Zeitplan läuft (81,2 s). Zwei Stellen kurz anhören: Erzähler-Zeile 0 'dein Chef' (Erkennung hört 'Schiff' oder 'Schäfter') und Jonas-Zeile 2 'nimmt nur' (geflüstert, erkannt als 'nennt nur'). Beides ist vermutlich nur ein Hörfehler der Erkennung, nicht nachgesprochen. Wortzeiten des Erzählers aus faster-whisper, weil ElevenLabs keine geliefert hat. Der Rufer ist nur einmal aufgenommen, für den zweiten Ruf laut Buch dieselbe Aufnahme mit Hall verwenden (im Gerüst nicht als eigene Zeile).

## zeltlampe (67 s Sprache)

Buch kurz-c-zeltlampe, Dateien heißen wie im Buch 'zeltlampe'. Alle 20 Zeilen da, Zeitplan läuft (79,1 s). Kurz anhören: Du-Zeile 5 'Das ist ihr Bein.' (geflüstert, die Erkennung hört 'Was ist ihr Bein'), nicht nachgesprochen. Der Telefonfilter ist noch nicht gesetzt, er hängt vom Bild ab; Hinweis steht oben in zeltlampe.py.

## ebenedrei (70 s Sprache)

Buch kurz-c-ebenedrei, Dateien heißen wie im Buch 'ebenedrei'. Alle 20 Zeilen da, Zeitplan läuft (81,8 s). Zeile 0 der Fremden soll laut Buch dumpf durch die Scheibe klingen, noch nicht gefiltert. Für alle sechs Filme: zusammen 4177 Credits, keine Aufnahme wiederholt, alles Kurzfilme (keine Dreiteilung nötig). WARNUNG: Die Festplatte ist praktisch voll (zuletzt 196 MB frei, zwischendurch 0). Ich habe nur meine eigenen Test-WAVs unter stimmtest gelöscht, plan.py erzeugt sie neu; plan.json liegt noch dort. Vor dem Bauen Platz schaffen. Die Angabe 'noch keine Stimmen' in DREHBUECHER-3.md ist jetzt überholt, ich habe sie nicht geändert.

## sauerteig (71 s Sprache)

Keine fehlende oder nachweislich falsche Zeile, nichts nachgesprochen. Rollen: erz, meister, du, gesicht. Geruest film/sauerteig.py laeuft, 82,8 s mit Standardpausen (Buch 1:35 bis 1:40, der Rest kommt aus den Bildstellen).

## hebebuehne (70 s Sprache)

Rollen: erz, du, fahrer, mann. Kosten unklar: Fuer die Rolle du nannte die Startantwort 234 Credits, die fertige Aufnahme nur 95. Gezaehlt ist der hoehere Wert, tatsaechlich eventuell nur rund 766. Bitte kurz anhoeren: gefluestert 'Ich liege im Kofferraum' (mann, Zeile 0) versteht die Erkennung als 'lege'. Nicht eindeutig falsch, deshalb nicht nachgesprochen. Daempfung der Kofferraum-Stimme (mann, Zeilen 0 und 1) ist nicht im Geruest, muss der Film-Chat setzen. Plan 82,4 s mit Standardpausen (Buch rund 1:40).

## menge (68 s Sprache)

Keine fehlende oder nachweislich falsche Zeile. Rollen: erz, stimme, du, marek. stimme und marek haben im Geruest den Telefonfilter. Mareks Gaehnen liegt in der mp3 vor dem ersten Wort (0,0 bis 0,8 s), plan.py schneidet es weg; bei Bedarf als Einzelgeraeusch herausschneiden. Plan 80,7 s mit Standardpausen (Buch rund 1:30).

## tuerfoto (67 s Sprache)

Rollen: erz, du, bruder (bruder mit Telefonfilter). Bitte kurz anhoeren: 'unterm Dach' (erz, Zeile 2) versteht die Erkennung als 'und am Dach'. Nicht eindeutig falsch, nicht nachgesprochen. Plan 78,2 s mit Standardpausen.

## standort (65 s Sprache)

Rollen: erz, du, kommissarin, holger. Bitte kurz anhoeren: 'deinen Mann' (erz, Zeile 6) versteht die Erkennung als 'einen Mann', gefluestert 'Drehen Sie sich' (kommissarin, Zeile 4) als 'Dreien'. Beides nicht eindeutig falsch, nicht nachgesprochen. Holgers Gurgeln liegt in der mp3 vor den Worten (0,0 bis 0,7 s), plan.py schneidet es weg; bei Bedarf einzeln verwenden. Plan 76,7 s mit Standardpausen.

## rauchmelder (63 s Sprache)

Keine fehlende oder nachweislich falsche Zeile, nichts nachgesprochen. Rollen: erz, du, hausmeister, lorenz. Plan 73,9 s mit Standardpausen.

## hochsitz (66 s Sprache)

Rollen: erz, du, frauke (frauke mit Telefonfilter). Bitte kurz anhoeren: 'Es ist dein Handy' (erz, Zeile 8) versteht die Erkennung als 'ein Handy'. Nicht eindeutig falsch, nicht nachgesprochen. Plan 78,3 s mit Standardpausen (Buch rund 1:35). Summe aller sieben Filme: hoechstens 4926 Credits, jede Rolle genau einmal aufgenommen.

# Bestellung 26.12.: acht Filme im neuen Stil
Alle Rollen einmal mit eleven_v4 aufgenommen, Text per Erkennung geprüft, keine Zeile fehlt, nichts nachgesprochen. Besetzung in `besetzung.json`. Zeitpläne laufen mit Standardpausen: kopfueber 83 s, elfnaechte 88 s, nachtbus 91 s, clown 76 s, lacht 88 s, entweder 80 s, halbpapa 311 s, holmichab 288 s; der Rest der Länge kommt aus den Bildstellen.
- **Absichtlich gleiche Stimme:** nachtbus `jan` und `neben`, halbpapa `papa` und `kopie`, holmichab `papa` und `kopie`.
- **Telefon und Radio:** ganze Rolle über `FILTER`, einzelne Zeilen über die neue Angabe `TELEFON = ['K0', …]` im Gerüst (plan.py filtert nur diese Zeilen).
- **lacht `du` Zeile 1** ist nur Lachen und Weinen ohne Worte (Platzhalter „…“, kein Untertitel). `lene` lacht nach „der muss …“ weiter.
- **halbpapa:** Die Wiederholungen („Na, Großer? …“ in Szene 8, „Alles gut. Papa ist da.“ in Szene 11) sind dieselben Aufnahmen wie vorher (Kopie 0 und 2), nicht neu aufnehmen.
- Wortzeiten von `erz` bei elfnaechte, lacht, halbpapa und holmichab (Stück 1 und 2) stammen aus der Erkennung, nicht von ElevenLabs. Für Untertitel genau genug, Lippen braucht der Erzähler nicht.
- Bitte anhören: clown `du` „Clown“, entweder `mila` „Mama lassen wir leben“ (geflüstert), lacht `erz` „Fass dir“; die Erkennung versteht sie undeutlich.

## raunacht (87 s mit Standardpausen, 30 Bilder/s)
Rollen: erz, du (Resi), oma, kammer. Text geprüft, keine Zeile fehlt, 1217 Zeichen. **oma und kammer haben absichtlich dieselbe Stimme**, das ist die Wendung. kammer klingt durch eine Holztür: dumpfer Filter im Film-Chat setzen (etwa lowpass 1800), aber verständlich lassen. Neue Geräusche: kuhglocken_zug_1, kuhglocke_einzeln_1, schritte_schnee_1, holz_frost_1.
