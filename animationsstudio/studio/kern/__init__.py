"""studio.kern – Fundament des Produktionssystems (Master-Auftrag 13, Arbeitspaket 1). ENTWICKLUNGSBEREICH, kein Produktionsstandard.

Laeuft ohne Blender. Aendert nichts an den bestehenden Modulen: die alte Kette (skripte/13_geschichte_zu_video.py), ihre Formate
"drehbuch/1" und "plan/1", die Regie-Standards und alle Bibliotheken bleiben, wie sie sind. Der Kern legt eine gemeinsame Schicht
darueber:

    modell        EIN Datenmodell fuer den ganzen Film ("film/2"): Quelle, Verstaendnis, Figuren, Szenen, Beats, Bewegungen,
                  Einstellungen, Umgebung, Ton – und ein ENTSCHEIDUNGSREGISTER: jede Entscheidung traegt Modul, Grund und HERKUNFT
                  (aus dem Text / Annahme / Stil / Regel / Vorgabe / Korrektur). Was aus dem Text stammt, darf kein spaeteres
                  Modul still aendern.
    befund        EIN Format fuer alles, was eine Pruefung meldet, samt Regelverzeichnis und Urteil. Das Urteil wird aus den
                  Befunden BERECHNET, nie behauptet.
    protokoll     Schrittprotokoll mit festen Zustaenden (bestanden / nicht bestanden / nicht vorhanden / gesperrt ...),
                  Pruefsummen der Dateien, Gesamturteil.
    altformat     Adapter: drehbuch/1 + plan/1  <->  film/2, verlustfrei in beide Richtungen (damit die vorhandene Regie baut).
    abdeckung     Pruefung "Ist die Geschichte vollstaendig verstanden?": welche Woerter des Textes haben KEINE Entscheidung
                  ausgeloest – Verneinungen, Richtungen, raeumliche und zeitliche Angaben zuerst.
    planpruefung  Pruefungen am Plan, bevor gebaut wird (Plaetze, Kamera zum Inhalt, Auftritte ...).
    sollist       Uebergabepruefung nach dem Bau: Hat das naechste Modul getan, was entschieden war (Richtung, Weg, Kamera, Ton,
                  Platz)? Stille Abweichungen werden gemeldet.
    steuerung     Die 20 Schritte der Pipeline als Liste mit Abhaengigkeiten, Zustand je Schritt und Toren zwischen den Schritten.
"""
VERSION = "0.1 (Auftrag 13, Arbeitspaket 1)"
